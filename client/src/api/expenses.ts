import { ApiResponse, Expense, ExpenseDecision, ExpenseDecisionOutcome, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchExpenses(projectId: string, page: number, filter?: string): Promise<PagedResponse<Expense>> {
  const response = await apiClient.get<PagedResponse<Expense>>(`/projects/${projectId}/expenses`, { params: { page, status: filter } });
  return response.data;
}

export async function createExpense(projectId: string, payload: Record<string, unknown>): Promise<Expense> {
  const response = await apiClient.post<ApiResponse<Expense>>(`/projects/${projectId}/expenses`, payload);
  return response.data.data;
}

export async function updateExpense(id: string, payload: Record<string, unknown>): Promise<Expense> {
  const response = await apiClient.patch<ApiResponse<Expense>>(`/expenses/${id}`, payload);
  return response.data.data;
}

export async function deleteExpense(id: string): Promise<void> {
  await apiClient.delete(`/expenses/${id}`);
}
