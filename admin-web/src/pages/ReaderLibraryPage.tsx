import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, GraduationCap, Grid2X2, List, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { errorMessage, fetchPublicBooks } from '../api/client';
import type { Book } from '../types';
import { ReaderShell } from '../components/ReaderShell';
import { Book3D } from '../components/Book3D';
import './reader-library.css';

const PAGE_SIZE = 10;
const categories: Array<{ key: NonNullable<Book['genre']>; label: string }> = [
  { key: 'van_hoc_viet_nam', label: 'Văn học Việt Nam' },
  { key: 'truyen_ngan_viet_nam', label: 'Truyện ngắn' },
  { key: 'tho_viet_nam', label: 'Thơ Việt Nam' },
  { key: 'van_hoc_dan_gian', label: 'Văn học dân gian' },
  { key: 'van_hoc_the_gioi', label: 'Văn học thế giới' },
  { key: 'kinh_doanh', label: 'Kinh doanh' },
  { key: 'phat_trien_ban_than', label: 'Phát triển bản thân' },
  { key: 'tam_ly_hoc', label: 'Tâm lý học' },
  { key: 'lich_su', label: 'Lịch sử' },
  { key: 'khoa_hoc', label: 'Khoa học' },
];
const isGenre = (value: string | null): value is NonNullable<Book['genre']> =>
  categories.some((category) => category.key === value);

export function ReaderLibraryPage() {
  const [searchParams] = useSearchParams();
  const [booksByGenre, setBooksByGenre] = useState<Record<string, Book[]>>({});
  const [totalsByGenre, setTotalsByGenre] = useState<Record<string, number>>({});
  const [query, setQuery] = useState(() => searchParams.get('search') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('search') || '');
  const [genreFilter, setGenreFilter] = useState(() => {
    const genre = searchParams.get('genre');
    return isGenre(genre) ? genre : 'all';
  });
  const [pages, setPages] = useState<Record<string, number>>({});
  const [sort, setSort] = useState<'title' | 'newest'>('title');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const nextQuery = searchParams.get('search') || '';
    setQuery(nextQuery);
    const genre = searchParams.get('genre');
    setGenreFilter(isGenre(genre) ? genre : 'all');
    setPages({});
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    const selectedCategories = genreFilter === 'all'
      ? categories
      : categories.filter((category) => category.key === genreFilter);

    setLoading(true);
    setError('');

    const loadCatalogPages = async () => {
      const results = await Promise.allSettled(selectedCategories.map(async (category) => {
        const page = pages[category.key] || 1;
        const result = await fetchPublicBooks(
          debouncedQuery,
          undefined,
          page,
          PAGE_SIZE,
          category.key,
          sort,
        );
        return { category, page, result };
      }));

      if (!active) return;

      const nextBooks: Record<string, Book[]> = {};
      const nextTotals: Record<string, number> = {};
      const failures: unknown[] = [];

      results.forEach((entry) => {
        if (entry.status === 'rejected') {
          failures.push(entry.reason);
          return;
        }

        const { category, page, result } = entry.value;
        nextBooks[category.key] = result.books;
        nextTotals[category.key] = result.pagination.total;
        const lastPage = Math.max(1, result.pagination.totalPages);
        if (page > lastPage) {
          setPages((current) => ({ ...current, [category.key]: lastPage }));
        }
      });

      setBooksByGenre(nextBooks);
      setTotalsByGenre(nextTotals);
      if (failures.length) {
        setError(results.length === failures.length
          ? errorMessage(failures[0])
          : 'Một số danh mục chưa tải được. Hãy thử tải lại trang.');
      }
      setLoading(false);
    };

    void loadCatalogPages();
    return () => { active = false; };
  }, [debouncedQuery, genreFilter, pages, sort]);

  const sections = useMemo(() => categories
    .filter((category) => genreFilter === 'all' || category.key === genreFilter)
    .map((category) => ({
      ...category,
      books: booksByGenre[category.key] || [],
      total: totalsByGenre[category.key] || 0,
      page: pages[category.key] || 1,
    }))
    .filter((category) => category.total > 0 || category.books.length > 0),
  [booksByGenre, genreFilter, pages, totalsByGenre]);

  const totalCount = sections.reduce((total, section) => total + section.total, 0);

  function changePage(category: string, page: number) {
    setPages((current) => ({ ...current, [category]: page }));
  }

  return <ReaderShell hideSearch>
    <div className="harvey-library">
      <section className="harvey-library-hero">
        <div>
          <p className="harvey-eyebrow">HARVEYBOOK · TỦ SÁCH</p>
          <h1>Tủ sách</h1>
          <p>Khám phá những tác phẩm hay, từ văn học Việt Nam đến các câu chuyện vượt thời gian.</p>
        </div>
        <div className="harvey-library-quote" aria-hidden="true">
          <div className="harvey-book-illustration"><BookOpen size={70} strokeWidth={1} /><span><i /><i /><i /></span></div>
          <blockquote>“Mỗi cuốn sách là một cánh cửa mở ra một thế giới mới.”<small>— HarveyBook</small></blockquote>
        </div>
      </section>

      <div className="harvey-library-toolbar">
        <section className="harvey-category-filter" aria-label="Lọc theo danh mục sách">
          <div className="harvey-genre-pills">
            <button className={genreFilter === 'all' ? 'is-active' : ''} onClick={() => { setGenreFilter('all'); setPages({}); }} type="button">Tất cả</button>
            {categories.map((category) => <button className={genreFilter === category.key ? 'is-active' : ''} key={category.key} onClick={() => { setGenreFilter(category.key); setPages({}); }} type="button">{category.label}</button>)}
          </div>
        </section>
        <div className="harvey-search-area">
          <section className="harvey-search-controls" aria-label="Tìm kiếm và sắp xếp sách">
            <label className="harvey-library-search"><Search size={16} /><input aria-label="Tìm sách hoặc tác giả" onChange={(event) => { setQuery(event.target.value); setPages({}); }} placeholder="Tìm tên sách, tác giả..." value={query} /></label>
            <label className="harvey-sort"><select aria-label="Sắp xếp sách" onChange={(event) => setSort(event.target.value as 'title' | 'newest')} value={sort}><option value="title">Tên sách</option><option value="newest">Mới thêm</option></select></label>
            <div className="harvey-view-toggle"><button aria-label="Xem dạng lưới" className={view === 'grid' ? 'is-active' : ''} onClick={() => setView('grid')} type="button"><Grid2X2 size={16} /></button><button aria-label="Xem dạng danh sách" className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')} type="button"><List size={16} /></button></div>
          </section>
        </div>
      </div>

      <p className="harvey-library-count">{totalCount.toLocaleString('vi-VN')} cuốn sách</p>
      {error && <div className="shelf-message is-error" role="alert">{error}</div>}
      {loading ? <div className="shelf-message" role="status">Đang tải sách…</div> : sections.length ? sections.map((section) => {
        const totalPages = Math.ceil(section.total / PAGE_SIZE);
        const page = Math.min(section.page, Math.max(1, totalPages));
        return <section className={`harvey-shelf-section ${view === 'list' ? 'is-list' : ''}`} key={section.key}>
          <header><div><BookOpen size={18} /><h2>{section.label}</h2><span>{section.total} cuốn</span></div><span className="harvey-shelf-page">{totalPages > 1 ? `${page} / ${totalPages}` : ''}</span></header>
          <div className="harvey-shelf-grid">{section.books.map((book) => <Book3D
            author={book.author_name}
            category={book.genre?.replace(/_/g, ' ')}
            className="harvey-book-card"
            coverUrl={book.cover_url}
            href={`/books/${encodeURIComponent(book._id)}`}
            key={book._id}
            layout={view}
            title={book.title}
          />)}</div>
          {totalPages > 1 && <nav className="harvey-pagination" aria-label={`Phân trang ${section.label}`}>
            <button disabled={page <= 1 || loading} onClick={() => changePage(section.key, page - 1)} type="button"><ChevronLeft size={15} /> Trước</button>
            <span aria-live="polite">Trang {page} / {totalPages}</span>
            <button disabled={page >= totalPages || loading} onClick={() => changePage(section.key, page + 1)} type="button">Tiếp <ChevronRight size={15} /></button>
          </nav>}
        </section>;
      }) : <div className="shelf-message"><GraduationCap size={23} /><span>Chưa có sách trong thể loại này.</span></div>}
    </div>
  </ReaderShell>;
}
