import { ApiResponse, Tag, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchTags(page: number): Promise<PagedResponse<Tag>> {
  const response = await apiClient.get<PagedResponse<Tag>>('/tags', { params: { page } });
  return response.data;
}

export async function createTag(payload: Record<string, unknown>): Promise<Tag> {
  const response = await apiClient.post<ApiResponse<Tag>>('/tags', payload);
  return response.data.data;
}

export async function updateTag(id: string, payload: Record<string, unknown>): Promise<Tag> {
  const response = await apiClient.patch<ApiResponse<Tag>>(`/tags/${id}`, payload);
  return response.data.data;
}

export async function deleteTag(id: string): Promise<void> {
  await apiClient.delete(`/tags/${id}`);
}
