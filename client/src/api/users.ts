import { PagedResponse, User } from '../types';
import { apiClient } from './client';

export async function fetchUsers(page = 1, search?: string): Promise<PagedResponse<User>> {
  const response = await apiClient.get<PagedResponse<User>>('/users', { params: { page, pageSize: 100, search } });
  return response.data;
}

export async function fetchUserDirectory(page = 1, search?: string): Promise<PagedResponse<User>> {
  const response = await apiClient.get<PagedResponse<User>>('/users/directory', { params: { page, pageSize: 100, search } });
  return response.data;
}
