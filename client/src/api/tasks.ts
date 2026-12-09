import { ApiResponse, PagedResponse, Task, TaskStatus } from '../types';
import { apiClient } from './client';

export interface TaskFilters {
  page: number;
  status?: TaskStatus;
  assigneeId?: string;
  sprintId?: string;
  backlog?: boolean;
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

export async function moveTaskToSprint(taskId: string, sprintId: string | null): Promise<Task> {
  const response = await apiClient.patch<ApiResponse<Task>>(`/tasks/${taskId}/sprint`, { sprintId });
  return response.data.data;
}
