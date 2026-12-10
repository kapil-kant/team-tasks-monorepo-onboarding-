import { ApiResponse, LeaveBalance, LeaveRequest, LeaveRequestWithUser, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchMyLeaveRequests(page = 1): Promise<PagedResponse<LeaveRequest>> {
  const response = await apiClient.get<PagedResponse<LeaveRequest>>('/leave/requests', { params: { page } });
  return response.data;
}

export async function fetchLeaveBalance(year: number): Promise<LeaveBalance> {
  const response = await apiClient.get<ApiResponse<LeaveBalance>>('/leave/balance', { params: { year } });
  return response.data.data;
}

export async function createLeaveRequest(payload: Record<string, unknown>): Promise<LeaveRequest> {
  const response = await apiClient.post<ApiResponse<LeaveRequest>>('/leave/requests', payload);
  return response.data.data;
}

export async function cancelLeaveRequest(id: string): Promise<LeaveRequest> {
  const response = await apiClient.post<ApiResponse<LeaveRequest>>(`/leave/requests/${id}/cancel`);
  return response.data.data;
}

export async function fetchPendingLeaveRequests(page = 1): Promise<PagedResponse<LeaveRequestWithUser>> {
  const response = await apiClient.get<PagedResponse<LeaveRequestWithUser>>('/leave/requests/pending', { params: { page } });
  return response.data;
}

export async function decideLeaveRequest(
  id: string,
  status: 'APPROVED' | 'REJECTED',
  note?: string,
): Promise<LeaveRequest> {
  const response = await apiClient.patch<ApiResponse<LeaveRequest>>(`/leave/requests/${id}/decision`, { status, note });
  return response.data.data;
}
