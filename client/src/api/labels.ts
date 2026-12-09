import { ApiResponse, Label, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchLabels(page = 1): Promise<PagedResponse<Label>> {
  const response = await apiClient.get<PagedResponse<Label>>('/labels', { params: { page } });
  return response.data;
}

export async function createLabel(name: string, colour: string): Promise<Label> {
  const response = await apiClient.post<ApiResponse<Label>>('/labels', { name, colour });
  return response.data.data;
}

export async function deleteLabel(labelId: string): Promise<void> {
  await apiClient.delete(`/labels/${labelId}`);
}

export async function addLabelToTask(taskId: string, labelId: string): Promise<Label> {
  const response = await apiClient.post<ApiResponse<Label>>(`/tasks/${taskId}/labels`, { labelId });
  return response.data.data;
}

export async function removeLabelFromTask(taskId: string, labelId: string): Promise<void> {
  await apiClient.delete(`/tasks/${taskId}/labels/${labelId}`);
}
