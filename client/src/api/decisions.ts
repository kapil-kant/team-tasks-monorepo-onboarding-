import { ApiResponse, Decision, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchDecisions(projectId: string, page: number, filter?: string): Promise<PagedResponse<Decision>> {
  const response = await apiClient.get<PagedResponse<Decision>>(`/projects/${projectId}/decisions`, { params: { page, status: filter } });
  return response.data;
}

export async function createDecision(projectId: string, payload: Record<string, unknown>): Promise<Decision> {
  const response = await apiClient.post<ApiResponse<Decision>>(`/projects/${projectId}/decisions`, payload);
  return response.data.data;
}

export async function updateDecision(id: string, payload: Record<string, unknown>): Promise<Decision> {
  const response = await apiClient.patch<ApiResponse<Decision>>(`/decisions/${id}`, payload);
  return response.data.data;
}

export async function deleteDecision(id: string): Promise<void> {
  await apiClient.delete(`/decisions/${id}`);
}
