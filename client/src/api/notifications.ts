import { ApiResponse, Notification, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchNotifications(page = 1, unreadOnly = false): Promise<PagedResponse<Notification>> {
  const response = await apiClient.get<PagedResponse<Notification>>('/notifications', { params: { page, unreadOnly } });
  return response.data;
}

export async function fetchUnreadCount(): Promise<number> {
  const response = await apiClient.get<ApiResponse<{ unread: number }>>('/notifications/unread-count');
  return response.data.data.unread;
}

export async function markNotificationRead(id: string): Promise<Notification> {
  const response = await apiClient.patch<ApiResponse<Notification>>(`/notifications/${id}/read`);
  return response.data.data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post('/notifications/read-all');
}
