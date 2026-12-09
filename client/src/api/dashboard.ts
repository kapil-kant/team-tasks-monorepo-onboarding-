import { ApiResponse, DashboardSummary } from '../types';
import { apiClient } from './client';

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const response = await apiClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary');
  return response.data.data;
}
