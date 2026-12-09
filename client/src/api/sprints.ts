import { ApiResponse, Sprint, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchSprints(projectId: string, page: number, filter?: string): Promise<PagedResponse<Sprint>> {
  const response = await apiClient.get<PagedResponse<Sprint>>(`/projects/${projectId}/sprints`, { params: { page, status: filter } });
  return response.data;
}

export async function createSprint(projectId: string, payload: Record<string, unknown>): Promise<Sprint> {
  const response = await apiClient.post<ApiResponse<Sprint>>(`/projects/${projectId}/sprints`, payload);
  return response.data.data;
}

export async function updateSprint(id: string, payload: Record<string, unknown>): Promise<Sprint> {
  const response = await apiClient.patch<ApiResponse<Sprint>>(`/sprints/${id}`, payload);
  return response.data.data;
}

export async function deleteSprint(id: string): Promise<void> {
  await apiClient.delete(`/sprints/${id}`);
}
