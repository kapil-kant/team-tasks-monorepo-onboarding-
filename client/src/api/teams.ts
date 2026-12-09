import { ApiResponse, Team, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchTeams(page: number): Promise<PagedResponse<Team>> {
  const response = await apiClient.get<PagedResponse<Team>>('/teams', { params: { page } });
  return response.data;
}

export async function createTeam(payload: Record<string, unknown>): Promise<Team> {
  const response = await apiClient.post<ApiResponse<Team>>('/teams', payload);
  return response.data.data;
}

export async function updateTeam(id: string, payload: Record<string, unknown>): Promise<Team> {
  const response = await apiClient.patch<ApiResponse<Team>>(`/teams/${id}`, payload);
  return response.data.data;
}

export async function deleteTeam(id: string): Promise<void> {
  await apiClient.delete(`/teams/${id}`);
}
