import { ApiResponse, Location, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchLocations(page: number): Promise<PagedResponse<Location>> {
  const response = await apiClient.get<PagedResponse<Location>>('/locations', { params: { page } });
  return response.data;
}

export async function createLocation(payload: Record<string, unknown>): Promise<Location> {
  const response = await apiClient.post<ApiResponse<Location>>('/locations', payload);
  return response.data.data;
}

export async function updateLocation(id: string, payload: Record<string, unknown>): Promise<Location> {
  const response = await apiClient.patch<ApiResponse<Location>>(`/locations/${id}`, payload);
  return response.data.data;
}

export async function deleteLocation(id: string): Promise<void> {
  await apiClient.delete(`/locations/${id}`);
}
