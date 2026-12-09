import { ApiResponse, TimeEntry, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchTimeEntries(projectId: string, page: number): Promise<PagedResponse<TimeEntry>> {
  const response = await apiClient.get<PagedResponse<TimeEntry>>(`/projects/${projectId}/time-entries`, { params: { page } });
  return response.data;
}

export async function createTimeEntry(projectId: string, payload: Record<string, unknown>): Promise<TimeEntry> {
  const response = await apiClient.post<ApiResponse<TimeEntry>>(`/projects/${projectId}/time-entries`, payload);
  return response.data.data;
}

export async function updateTimeEntry(id: string, payload: Record<string, unknown>): Promise<TimeEntry> {
  const response = await apiClient.patch<ApiResponse<TimeEntry>>(`/time-entries/${id}`, payload);
  return response.data.data;
}

export async function deleteTimeEntry(id: string): Promise<void> {
  await apiClient.delete(`/time-entries/${id}`);
}
