import { ApiResponse, Milestone, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchMilestones(projectId: string, page: number, filter?: string): Promise<PagedResponse<Milestone>> {
  const response = await apiClient.get<PagedResponse<Milestone>>(`/projects/${projectId}/milestones`, { params: { page, status: filter } });
  return response.data;
}

export async function createMilestone(projectId: string, payload: Record<string, unknown>): Promise<Milestone> {
  const response = await apiClient.post<ApiResponse<Milestone>>(`/projects/${projectId}/milestones`, payload);
  return response.data.data;
}

export async function updateMilestone(id: string, payload: Record<string, unknown>): Promise<Milestone> {
  const response = await apiClient.patch<ApiResponse<Milestone>>(`/milestones/${id}`, payload);
  return response.data.data;
}

export async function deleteMilestone(id: string): Promise<void> {
  await apiClient.delete(`/milestones/${id}`);
}
