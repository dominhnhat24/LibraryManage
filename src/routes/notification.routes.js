import { Router } from 'express';
import {
    listNotifications,
    markAllNotificationsRead,
    markNotificationRead
} from '../controllers/notification.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { validateParams, validateQuery } from '../middlewares/validation.middleware.js';
import { modelValidation } from '../validations/model.validation.js';

const router = Router();
router.use(verifyToken);
router.get('/', validateQuery(modelValidation.notification.list), listNotifications);
router.patch('/read-all', markAllNotificationsRead);
router.patch('/:notificationId/read', validateParams(modelValidation.params.notification), markNotificationRead);

export default router;
