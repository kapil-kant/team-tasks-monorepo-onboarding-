import { ApiResponse, Announcement, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchAnnouncements(page: number, filter?: string): Promise<PagedResponse<Announcement>> {
  const response = await apiClient.get<PagedResponse<Announcement>>('/announcements', { params: { page, status: filter } });
  return response.data;
}

export async function createAnnouncement(payload: Record<string, unknown>): Promise<Announcement> {
  const response = await apiClient.post<ApiResponse<Announcement>>('/announcements', payload);
  return response.data.data;
}

export async function updateAnnouncement(id: string, payload: Record<string, unknown>): Promise<Announcement> {
  const response = await apiClient.patch<ApiResponse<Announcement>>(`/announcements/${id}`, payload);
  return response.data.data;
}

export async function setAnnouncementPinned(id: string, pinned: boolean): Promise<Announcement> {
  const response = await apiClient.patch<ApiResponse<Announcement>>(`/announcements/${id}/pin`, { pinned });
  return response.data.data;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await apiClient.delete(`/announcements/${id}`);
}
