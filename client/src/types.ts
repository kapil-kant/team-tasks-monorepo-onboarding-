export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Project {
  id: string;
  name: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  dueDate: string | null;
  projectId: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
}
