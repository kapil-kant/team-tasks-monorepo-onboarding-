import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { listNotificationsQuerySchema } from './notifications.schema';
import * as notificationsService from './notifications.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listNotificationsQuerySchema.parse(req.query);
  sendPage(res, await notificationsService.listNotifications(req.user!.userId, query));
}

export async function unreadCount(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await notificationsService.countUnread(req.user!.userId));
}

export async function markRead(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await notificationsService.markRead(req.user!.userId, req.params.notificationId));
}

export async function markAllRead(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await notificationsService.markAllRead(req.user!.userId));
}
