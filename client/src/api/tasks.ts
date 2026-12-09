import { ApiResponse, Task, TaskStatus } from '../types';
import { apiClient } from './client';

export async function fetchTasks(projectId: string): Promise<Task[]> {
  const response = await apiClient.get<ApiResponse<Task[]>>(`/projects/${projectId}/tasks`);
  return response.data.data;
}

export async function createTask(projectId: string, title: string, dueDate?: string): Promise<Task> {
  const response = await apiClient.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, { title, dueDate });
  return response.data.data;
}

export async function updateTaskStatus(taskId: string, status: TaskStatus): Promise<Task> {
  const response = await apiClient.patch<ApiResponse<Task>>(`/tasks/${taskId}/status`, { status });
  return response.data.data;
}
