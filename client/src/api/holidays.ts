import { ApiResponse, Holiday, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchHolidays(year: number, page = 1): Promise<PagedResponse<Holiday>> {
  const response = await apiClient.get<PagedResponse<Holiday>>('/holidays', { params: { year, page } });
  return response.data;
}

export async function createHoliday(name: string, date: string): Promise<Holiday> {
  const response = await apiClient.post<ApiResponse<Holiday>>('/holidays', { name, date });
  return response.data.data;
}

export async function deleteHoliday(id: string): Promise<void> {
  await apiClient.delete(`/holidays/${id}`);
}
