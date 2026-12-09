import { ApiResponse, Release, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchReleases(projectId: string, page: number, filter?: string): Promise<PagedResponse<Release>> {
  const response = await apiClient.get<PagedResponse<Release>>(`/projects/${projectId}/releases`, { params: { page, status: filter } });
  return response.data;
}

export async function createRelease(projectId: string, payload: Record<string, unknown>): Promise<Release> {
  const response = await apiClient.post<ApiResponse<Release>>(`/projects/${projectId}/releases`, payload);
  return response.data.data;
}

export async function updateRelease(id: string, payload: Record<string, unknown>): Promise<Release> {
  const response = await apiClient.patch<ApiResponse<Release>>(`/releases/${id}`, payload);
  return response.data.data;
}

export async function deleteRelease(id: string): Promise<void> {
  await apiClient.delete(`/releases/${id}`);
}
