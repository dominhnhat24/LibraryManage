import Notification from '../models/notification.model.js';
import ApiError from '../utils/api-error.js';
import { PAGINATION } from '../constants/pagination.constant.js';

export const getUserNotifications = async (userId, filters = {}) => {
    const page = Math.max(PAGINATION.DEFAULT_PAGE, Number.parseInt(filters.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(filters.limit, 10) || 10));
    const filter = { user: userId };
    const [notifications, total, unreadCount] = await Promise.all([
        Notification.find(filter).sort({ createdAt: -1, _id: -1 })
            .skip((page - 1) * limit).limit(limit).lean(),
        Notification.countDocuments(filter),
        Notification.countDocuments({ user: userId, read_at: null })
    ]);
    return {
        notifications,
        unreadCount,
        pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    };
};

export const markNotificationRead = async (userId, notificationId) => {
    const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, user: userId },
        { $set: { read_at: new Date() } },
        { new: true }
    );
    if (notification) return notification;
    throw new ApiError(404, 'Notification not found');
};

export const markAllNotificationsRead = async (userId) => {
    const result = await Notification.updateMany(
        { user: userId, read_at: null },
        { $set: { read_at: new Date() } }
    );
    return result.modifiedCount || 0;
};
