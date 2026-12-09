import { ApiResponse, Department, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchDepartments(page = 1): Promise<PagedResponse<Department>> {
  const response = await apiClient.get<PagedResponse<Department>>('/departments', { params: { page } });
  return response.data;
}

export async function createDepartment(name: string): Promise<Department> {
  const response = await apiClient.post<ApiResponse<Department>>('/departments', { name });
  return response.data.data;
}

export async function renameDepartment(id: string, name: string): Promise<Department> {
  const response = await apiClient.patch<ApiResponse<Department>>(`/departments/${id}`, { name });
  return response.data.data;
}

export async function deleteDepartment(id: string): Promise<void> {
  await apiClient.delete(`/departments/${id}`);
}
