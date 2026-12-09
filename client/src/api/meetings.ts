import { ApiResponse, Meeting, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchMeetings(projectId: string, page: number): Promise<PagedResponse<Meeting>> {
  const response = await apiClient.get<PagedResponse<Meeting>>(`/projects/${projectId}/meetings`, { params: { page } });
  return response.data;
}

export async function createMeeting(projectId: string, payload: Record<string, unknown>): Promise<Meeting> {
  const response = await apiClient.post<ApiResponse<Meeting>>(`/projects/${projectId}/meetings`, payload);
  return response.data.data;
}

export async function updateMeeting(id: string, payload: Record<string, unknown>): Promise<Meeting> {
  const response = await apiClient.patch<ApiResponse<Meeting>>(`/meetings/${id}`, payload);
  return response.data.data;
}

export async function deleteMeeting(id: string): Promise<void> {
  await apiClient.delete(`/meetings/${id}`);
}
