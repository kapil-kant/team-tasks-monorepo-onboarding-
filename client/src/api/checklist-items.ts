import { ApiResponse, ChecklistItem, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchChecklistItems(projectId: string, page: number): Promise<PagedResponse<ChecklistItem>> {
  const response = await apiClient.get<PagedResponse<ChecklistItem>>(`/projects/${projectId}/checklist-items`, { params: { page } });
  return response.data;
}

export async function createChecklistItem(projectId: string, payload: Record<string, unknown>): Promise<ChecklistItem> {
  const response = await apiClient.post<ApiResponse<ChecklistItem>>(`/projects/${projectId}/checklist-items`, payload);
  return response.data.data;
}

export async function updateChecklistItem(id: string, payload: Record<string, unknown>): Promise<ChecklistItem> {
  const response = await apiClient.patch<ApiResponse<ChecklistItem>>(`/checklist-items/${id}`, payload);
  return response.data.data;
}

export async function deleteChecklistItem(id: string): Promise<void> {
  await apiClient.delete(`/checklist-items/${id}`);
}
