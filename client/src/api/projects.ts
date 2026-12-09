import { ApiResponse, PagedResponse, Project } from '../types';
import { apiClient } from './client';

export async function fetchProjects(page: number, search?: string): Promise<PagedResponse<Project>> {
  const response = await apiClient.get<PagedResponse<Project>>('/projects', { params: { page, search } });
  return response.data;
}

export async function fetchProject(id: string): Promise<Project> {
  const response = await apiClient.get<ApiResponse<Project>>(`/projects/${id}`);
  return response.data.data;
}

export async function createProject(name: string): Promise<Project> {
  const response = await apiClient.post<ApiResponse<Project>>('/projects', { name });
  return response.data.data;
}
