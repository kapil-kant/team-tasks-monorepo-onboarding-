import { ApiResponse, Faq, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchFaqs(page: number): Promise<PagedResponse<Faq>> {
  const response = await apiClient.get<PagedResponse<Faq>>('/faqs', { params: { page } });
  return response.data;
}

export async function createFaq(payload: Record<string, unknown>): Promise<Faq> {
  const response = await apiClient.post<ApiResponse<Faq>>('/faqs', payload);
  return response.data.data;
}

export async function updateFaq(id: string, payload: Record<string, unknown>): Promise<Faq> {
  const response = await apiClient.patch<ApiResponse<Faq>>(`/faqs/${id}`, payload);
  return response.data.data;
}

export async function deleteFaq(id: string): Promise<void> {
  await apiClient.delete(`/faqs/${id}`);
}
