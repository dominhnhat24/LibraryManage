import { asyncHandler } from '../utils/async-handler.js';
import { toNotificationDto } from '../utils/api-dto.js';
import * as notificationService from '../services/notification.service.js';

export const listNotifications = asyncHandler(async (req, res) => {
    const result = await notificationService.getUserNotifications(req.authUser._id, req.query);
    return res.json({
        status: 'success',
        data: result.notifications.map(toNotificationDto),
        unread_count: result.unreadCount,
        pagination: result.pagination
    });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
    const notification = await notificationService.markNotificationRead(
        req.authUser._id,
        req.params.notificationId
    );
    return res.json({ status: 'success', data: toNotificationDto(notification) });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
    const updatedCount = await notificationService.markAllNotificationsRead(req.authUser._id);
    return res.json({ status: 'success', data: { updated_count: updatedCount } });
});
