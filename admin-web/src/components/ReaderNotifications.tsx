import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { useAuth } from '../auth/AuthContext';
import {
  errorMessage,
  fetchReaderNotifications,
  markAllReaderNotificationsRead,
  markReaderNotificationRead,
} from '../api/client';
import type { ReaderNotification } from '../types';

export function ReaderNotifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<ReaderNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [moreLoading, setMoreLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLElement>(null);
  const loadedUserIdRef = useRef<string | null | undefined>(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 52, right: 12, width: 370, maxHeight: 520 });

  useEffect(() => {
    if (!user) {
      loadedUserIdRef.current = null;
      setNotifications([]);
      setUnreadCount(0);
      setPage(1);
      setHasMore(false);
      setError('');
      return;
    }
    if (!open && loadedUserIdRef.current === user._id) return;

    let active = true;
    setLoading(true);
    setPage(1);
    fetchReaderNotifications()
      .then((result) => {
        if (!active) return;
        setNotifications(result.notifications);
        setUnreadCount(result.unreadCount);
        setHasMore(result.pagination.page < result.pagination.totalPages);
        loadedUserIdRef.current = user._id;
        setError('');
      })
      .catch((loadError: unknown) => {
        if (active) setError(errorMessage(loadError));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?._id, open]);

  useLayoutEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const trigger = buttonRef.current?.getBoundingClientRect();
      if (!trigger) return;
      const width = Math.max(0, Math.min(370, window.innerWidth - 24));
      const maxHeight = Math.max(160, Math.min(520, window.innerHeight * 0.72));
      const right = Math.max(12, Math.min(window.innerWidth - trigger.right, window.innerWidth - width - 12));
      const top = Math.min(trigger.bottom + 12, Math.max(12, window.innerHeight - maxHeight - 12));
      setPopoverPosition({ top, right, width, maxHeight });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node
        && !wrapRef.current?.contains(event.target)
        && !popoverRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  async function markAllRead() {
    setMarkingAll(true);
    setError('');
    try {
      await markAllReaderNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, read_at: item.read_at || readAt })));
      setUnreadCount(0);
    } catch (markError: unknown) {
      setError(errorMessage(markError));
    } finally {
      setMarkingAll(false);
    }
  }

  async function loadMore() {
    const nextPage = page + 1;
    setMoreLoading(true);
    setError('');
    try {
      const result = await fetchReaderNotifications(nextPage);
      setNotifications((current) => [...current, ...result.notifications]);
      setPage(nextPage);
      setHasMore(nextPage < result.pagination.totalPages);
    } catch (loadError: unknown) {
      setError(errorMessage(loadError));
    } finally {
      setMoreLoading(false);
    }
  }

  async function openNotification(notification: ReaderNotification) {
    if (!notification.read_at) {
      try {
        const updated = await markReaderNotificationRead(notification._id);
        setNotifications((current) => current.map((item) => item._id === updated._id ? updated : item));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (markError: unknown) {
        setError(errorMessage(markError));
      }
    }

    setOpen(false);
    if (notification.link.startsWith('/') && !notification.link.startsWith('//')) {
      navigate(notification.link);
    }
  }

  return <div className="booknest-notification-wrap reader-shared-notification" ref={wrapRef}>
    <button
      ref={buttonRef}
      className="booknest-notification"
      type="button"
      aria-label={unreadCount ? `Thông báo, ${unreadCount} chưa đọc` : 'Thông báo'}
      aria-expanded={open}
      aria-controls="reader-notifications"
      onClick={() => setOpen((value) => !value)}
    >
      <Bell size={22} />
      {unreadCount > 0 && <span className="reader-notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
    </button>
    {open && createPortal(<section className="booknest-notification-popover" id="reader-notifications" ref={popoverRef} role="dialog" aria-label="Thông báo" style={{ position: 'fixed', top: popoverPosition.top, right: popoverPosition.right, width: `min(${popoverPosition.width}px, calc(100vw - 24px))`, maxHeight: popoverPosition.maxHeight, zIndex: 3000 }}>
      <header className="reader-notification-heading">
        <h2>Thông báo</h2>
        {user && unreadCount > 0 && <button disabled={markingAll} onClick={() => void markAllRead()} type="button">Đọc tất cả</button>}
      </header>
      {error && <p className="reader-notification-error" role="alert">{error}</p>}
      {!user ? <div className="booknest-notification-empty"><Bell size={22} /><strong>Đăng nhập để xem thông báo</strong><Link to="/login" onClick={() => setOpen(false)}>Đăng nhập</Link></div>
        : loading && notifications.length === 0 ? <p className="reader-notification-status" role="status">Đang tải…</p>
          : notifications.length === 0 ? <div className="booknest-notification-empty"><Bell size={22} /><strong>Chưa có thông báo</strong><p>Thông tin về gói thành viên sẽ xuất hiện tại đây.</p></div>
            : <ul className="reader-notification-list" aria-live="polite">
              {notifications.map((notification) => <li key={notification._id}>
                <button className={notification.read_at ? 'reader-notification-item' : 'reader-notification-item is-unread'} onClick={() => void openNotification(notification)} type="button">
                  <strong>{notification.title}</strong>
                  <span>{notification.message}</span>
                  <time dateTime={notification.createdAt}>{new Date(notification.createdAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</time>
                </button>
              </li>)}
              {hasMore && <li><button className="reader-notification-load-more" disabled={moreLoading} onClick={() => void loadMore()} type="button">{moreLoading ? 'Đang tải…' : 'Xem thông báo cũ hơn'}</button></li>}
              {unreadCount === 0 && <li className="reader-notification-read-all"><CheckCheck size={14} /> Bạn đã xem hết thông báo mới.</li>}
            </ul>}
    </section>, document.body)}
  </div>;
}
