import { ApiResponse, Product, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchProducts(page: number, filter?: string): Promise<PagedResponse<Product>> {
  const response = await apiClient.get<PagedResponse<Product>>('/products', { params: { page, lifecycle: filter } });
  return response.data;
}

export async function createProduct(payload: Record<string, unknown>): Promise<Product> {
  const response = await apiClient.post<ApiResponse<Product>>('/products', payload);
  return response.data.data;
}

export async function updateProduct(id: string, payload: Record<string, unknown>): Promise<Product> {
  const response = await apiClient.patch<ApiResponse<Product>>(`/products/${id}`, payload);
  return response.data.data;
}

export async function deleteProduct(id: string): Promise<void> {
  await apiClient.delete(`/products/${id}`);
}
