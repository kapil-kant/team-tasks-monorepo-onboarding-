import { ApiResponse, ProjectDocument, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchProjectDocuments(projectId: string, page: number): Promise<PagedResponse<ProjectDocument>> {
  const response = await apiClient.get<PagedResponse<ProjectDocument>>(`/projects/${projectId}/documents`, { params: { page } });
  return response.data;
}

export async function createProjectDocument(projectId: string, payload: Record<string, unknown>): Promise<ProjectDocument> {
  const response = await apiClient.post<ApiResponse<ProjectDocument>>(`/projects/${projectId}/documents`, payload);
  return response.data.data;
}

export async function updateProjectDocument(id: string, payload: Record<string, unknown>): Promise<ProjectDocument> {
  const response = await apiClient.patch<ApiResponse<ProjectDocument>>(`/documents/${id}`, payload);
  return response.data.data;
}

export async function deleteProjectDocument(id: string): Promise<void> {
  await apiClient.delete(`/documents/${id}`);
}
