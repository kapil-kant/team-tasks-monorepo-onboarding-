export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type Role = 'ADMIN' | 'MEMBER';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface AuthResult {
  token: string;
  user: User;
}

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
  assigneeId: string | null;
  createdAt: string;
  labels: Label[];
}

export interface Label {
  id: string;
  name: string;
  colour: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  body: string;
  taskId: string;
  authorId: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface PagedResponse<T> {
  success: true;
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}
