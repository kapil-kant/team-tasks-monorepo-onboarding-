import { Notification, NotificationType, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { ListNotificationsQuery } from './notifications.schema';

// Other modules call this to notify a user; controllers never create notifications.
export async function createNotification(userId: string, type: NotificationType, message: string): Promise<Notification> {
  return prisma.notification.create({ data: { userId, type, message } });
}

export async function listNotifications(userId: string, query: ListNotificationsQuery): Promise<PaginatedResult<Notification>> {
  const where: Prisma.NotificationWhereInput = { userId, ...(query.unreadOnly && { readAt: null }) };
  return paginate<Notification>(prisma.notification, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function countUnread(userId: string): Promise<{ unread: number }> {
  return { unread: await prisma.notification.count({ where: { userId, readAt: null } }) };
}

export async function markRead(userId: string, notificationId: string): Promise<Notification> {
  // A user can only touch their own notifications: a foreign id looks like a missing one.
  const notification = await prisma.notification.findFirst({ where: { id: notificationId, userId } });
  if (!notification) {
    throw AppError.notFound('Notification');
  }
  return prisma.notification.update({ where: { id: notificationId }, data: { readAt: notification.readAt ?? new Date() } });
}

export async function markAllRead(userId: string): Promise<{ updated: number }> {
  const result = await prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
  return { updated: result.count };
}
