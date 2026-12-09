import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as notificationsController from './notifications.controller';

export const notificationsRouter = Router();

notificationsRouter.use(authenticate);
notificationsRouter.get('/', asyncHandler(notificationsController.list));
notificationsRouter.get('/unread-count', asyncHandler(notificationsController.unreadCount));
notificationsRouter.post('/read-all', asyncHandler(notificationsController.markAllRead));
notificationsRouter.patch('/:notificationId/read', asyncHandler(notificationsController.markRead));
