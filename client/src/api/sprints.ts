import { ApiResponse, Sprint, PagedResponse, Task, SprintProgress } from '../types';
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

export async function startSprint(id: string): Promise<Sprint> {
  const response = await apiClient.post<ApiResponse<Sprint>>(`/sprints/${id}/start`);
  return response.data.data;
}

export async function completeSprint(id: string, moveToSprintId: string | null): Promise<Sprint> {
  const response = await apiClient.post<ApiResponse<Sprint>>(`/sprints/${id}/complete`, { moveToSprintId });
  return response.data.data;
}

export async function fetchSprintTasks(id: string, page: number, status?: string): Promise<PagedResponse<Task>> {
  const response = await apiClient.get<PagedResponse<Task>>(`/sprints/${id}/tasks`, { params: { page, status } });
  return response.data;
}

export async function fetchSprintProgress(id: string): Promise<SprintProgress> {
  const response = await apiClient.get<ApiResponse<SprintProgress>>(`/sprints/${id}/progress`);
  return response.data.data;
}
