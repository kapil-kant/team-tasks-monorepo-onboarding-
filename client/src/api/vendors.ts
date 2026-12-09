import { ApiResponse, Vendor, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchVendors(page: number, filter?: string): Promise<PagedResponse<Vendor>> {
  const response = await apiClient.get<PagedResponse<Vendor>>('/vendors', { params: { page, status: filter } });
  return response.data;
}

export async function createVendor(payload: Record<string, unknown>): Promise<Vendor> {
  const response = await apiClient.post<ApiResponse<Vendor>>('/vendors', payload);
  return response.data.data;
}

export async function updateVendor(id: string, payload: Record<string, unknown>): Promise<Vendor> {
  const response = await apiClient.patch<ApiResponse<Vendor>>(`/vendors/${id}`, payload);
  return response.data.data;
}

export async function deleteVendor(id: string): Promise<void> {
  await apiClient.delete(`/vendors/${id}`);
}
