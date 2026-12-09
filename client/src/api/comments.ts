import { ApiResponse, Comment, PagedResponse } from '../types';
import { apiClient } from './client';

export async function fetchComments(taskId: string, page = 1): Promise<PagedResponse<Comment>> {
  const response = await apiClient.get<PagedResponse<Comment>>(`/tasks/${taskId}/comments`, { params: { page } });
  return response.data;
}

export async function createComment(taskId: string, body: string): Promise<Comment> {
  const response = await apiClient.post<ApiResponse<Comment>>(`/tasks/${taskId}/comments`, { body });
  return response.data.data;
}
