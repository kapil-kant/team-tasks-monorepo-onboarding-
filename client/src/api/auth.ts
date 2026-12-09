import { ApiResponse, AuthResult, User } from '../types';
import { apiClient } from './client';

export async function login(email: string, password: string): Promise<AuthResult> {
  const response = await apiClient.post<ApiResponse<AuthResult>>('/auth/login', { email, password });
  return response.data.data;
}

export async function register(email: string, name: string, password: string): Promise<AuthResult> {
  const response = await apiClient.post<ApiResponse<AuthResult>>('/auth/register', { email, name, password });
  return response.data.data;
}

export async function fetchMe(): Promise<User> {
  const response = await apiClient.get<ApiResponse<User>>('/auth/me');
  return response.data.data;
}
