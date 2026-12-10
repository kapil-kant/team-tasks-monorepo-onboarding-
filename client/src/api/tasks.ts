import { ApiResponse, PagedResponse, Task, TaskStatus } from '../types';
import { apiClient } from './client';

export interface TaskFilters {
  page: number;
  status?: TaskStatus;
  assigneeId?: string;
}

export async function fetchTasks(projectId: string, filters: TaskFilters): Promise<PagedResponse<Task>> {
  const response = await apiClient.get<PagedResponse<Task>>(`/projects/${projectId}/tasks`, { params: filters });
  return response.data;
}

export async function createTask(projectId: string, title: string, dueDate?: string): Promise<Task> {
  const response = await apiClient.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, { title, dueDate });
  return response.data.data;
}

export async function updateTaskStatus(taskId: string, status: TaskStatus): Promise<Task> {
  const response = await apiClient.patch<ApiResponse<Task>>(`/tasks/${taskId}/status`, { status });
  return response.data.data;
}

export async function assignTask(taskId: string, assigneeId: string | null): Promise<Task> {
  const response = await apiClient.patch<ApiResponse<Task>>(`/tasks/${taskId}/assignee`, { assigneeId });
  return response.data.data;
}

export interface FollowState {
  followerCount: number;
  isFollowing: boolean;
}

export async function followTask(taskId: string): Promise<FollowState> {
  const response = await apiClient.post<ApiResponse<FollowState>>(`/tasks/${taskId}/follow`);
  return response.data.data;
}

export async function unfollowTask(taskId: string): Promise<FollowState> {
  const response = await apiClient.delete<ApiResponse<FollowState>>(`/tasks/${taskId}/follow`);
  return response.data.data;
}

export async function fetchFollowedTasks(page = 1): Promise<PagedResponse<Task>> {
  const response = await apiClient.get<PagedResponse<Task>>('/tasks/followed', { params: { page } });
  return response.data;
}
