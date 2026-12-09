import { ApiResponse, Category, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchCategories(page: number): Promise<PagedResponse<Category>> {
  const response = await apiClient.get<PagedResponse<Category>>('/categories', { params: { page } });
  return response.data;
}

export async function createCategory(payload: Record<string, unknown>): Promise<Category> {
  const response = await apiClient.post<ApiResponse<Category>>('/categories', payload);
  return response.data.data;
}

export async function updateCategory(id: string, payload: Record<string, unknown>): Promise<Category> {
  const response = await apiClient.patch<ApiResponse<Category>>(`/categories/${id}`, payload);
  return response.data.data;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiClient.delete(`/categories/${id}`);
}
