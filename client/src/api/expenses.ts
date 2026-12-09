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

export async function decideExpense(id: string, payload: { decision: ExpenseDecisionOutcome; reason?: string }): Promise<Expense> {
  const response = await apiClient.patch<ApiResponse<Expense>>(`/expenses/${id}/decision`, payload);
  return response.data.data;
}

export async function fetchExpenseDecisions(id: string): Promise<ExpenseDecision[]> {
  const response = await apiClient.get<ApiResponse<ExpenseDecision[]>>(`/expenses/${id}/decisions`);
  return response.data.data;
}

export async function fetchPendingExpenses(page: number, pageSize?: number): Promise<PagedResponse<Expense>> {
  const response = await apiClient.get<PagedResponse<Expense>>('/expenses/pending', { params: { page, pageSize } });
  return response.data;
}
