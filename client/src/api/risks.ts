import { ApiResponse, Risk, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchRisks(projectId: string, page: number, filter?: string): Promise<PagedResponse<Risk>> {
  const response = await apiClient.get<PagedResponse<Risk>>(`/projects/${projectId}/risks`, { params: { page, severity: filter } });
  return response.data;
}

export async function createRisk(projectId: string, payload: Record<string, unknown>): Promise<Risk> {
  const response = await apiClient.post<ApiResponse<Risk>>(`/projects/${projectId}/risks`, payload);
  return response.data.data;
}

export async function updateRisk(id: string, payload: Record<string, unknown>): Promise<Risk> {
  const response = await apiClient.patch<ApiResponse<Risk>>(`/risks/${id}`, payload);
  return response.data.data;
}

export async function deleteRisk(id: string): Promise<void> {
  await apiClient.delete(`/risks/${id}`);
}
