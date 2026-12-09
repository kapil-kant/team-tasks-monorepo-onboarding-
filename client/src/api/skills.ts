import { ApiResponse, Skill, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchSkills(page: number): Promise<PagedResponse<Skill>> {
  const response = await apiClient.get<PagedResponse<Skill>>('/skills', { params: { page } });
  return response.data;
}

export async function createSkill(payload: Record<string, unknown>): Promise<Skill> {
  const response = await apiClient.post<ApiResponse<Skill>>('/skills', payload);
  return response.data.data;
}

export async function updateSkill(id: string, payload: Record<string, unknown>): Promise<Skill> {
  const response = await apiClient.patch<ApiResponse<Skill>>(`/skills/${id}`, payload);
  return response.data.data;
}

export async function deleteSkill(id: string): Promise<void> {
  await apiClient.delete(`/skills/${id}`);
}
