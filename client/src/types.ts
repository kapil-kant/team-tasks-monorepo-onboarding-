export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type Role = 'ADMIN' | 'MEMBER';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  departmentId: string | null;
  designationId: string | null;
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

export interface Department {
  id: string;
  name: string;
  createdAt: string;
}

export interface Designation {
  id: string;
  name: string;
  level: number;
  createdAt: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  createdAt: string;
}

export type NotificationType = 'TASK_ASSIGNED' | 'COMMENT_ADDED';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  readAt: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  tasksByStatus: Record<TaskStatus, number>;
  overdueTasks: number;
  myOpenTasks: number;
  projects: number;
}
