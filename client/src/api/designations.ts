import { ApiResponse, Designation, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchDesignations(page = 1): Promise<PagedResponse<Designation>> {
  const response = await apiClient.get<PagedResponse<Designation>>('/designations', { params: { page } });
  return response.data;
}

export async function createDesignation(name: string, level: number): Promise<Designation> {
  const response = await apiClient.post<ApiResponse<Designation>>('/designations', { name, level });
  return response.data.data;
}

export async function deleteDesignation(id: string): Promise<void> {
  await apiClient.delete(`/designations/${id}`);
}
