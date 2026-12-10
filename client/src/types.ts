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

export type NotificationType = 'TASK_ASSIGNED' | 'COMMENT_ADDED' | 'LEAVE_APPROVED' | 'LEAVE_REJECTED';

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
  pendingLeaveRequests: number;
  onLeaveToday: OnLeaveToday[];
}

export type LeaveType = 'VACATION' | 'SICK' | 'OTHER';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface LeaveRequest {
  id: string;
  userId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string | null;
  status: LeaveStatus;
  decisionNote: string | null;
  decidedAt: string | null;
  createdAt: string;
}

export interface LeaveRequestWithUser extends LeaveRequest {
  user: { id: string; name: string };
}

export interface LeaveBalance {
  year: number;
  allowance: number;
  used: number;
  remaining: number;
}

export interface OnLeaveToday {
  userId: string;
  name: string;
  type: LeaveType;
}

// ---- generated modules ----
export interface Category {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  mission: string | null;
  size: number | null;
  active: boolean;
  createdAt: string;
}

export interface Skill {
  id: string;
  name: string;
  area: string | null;
  level: number | null;
  createdAt: string;
}

export interface Location {
  id: string;
  name: string;
  city: string | null;
  country: string | null;
  capacity: number | null;
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  contactEmail: string | null;
  website: string | null;
  status: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string | null;
  priceCents: number | null;
  lifecycle: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  status: string;
  publishAt: string | null;
  createdAt: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  position: number | null;
  published: boolean;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  status: string;
  dueDate: string | null;
  description: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface Risk {
  id: string;
  title: string;
  severity: string;
  state: string;
  mitigation: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface ProjectDocument {
  id: string;
  title: string;
  url: string;
  kind: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  note: string;
  minutes: number;
  workedOn: string;
  billable: boolean;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string | null;
  status: string;
  startsOn: string | null;
  endsOn: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface Meeting {
  id: string;
  title: string;
  scheduledAt: string;
  notes: string | null;
  place: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  position: number | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  description: string;
  amountCents: number;
  currency: string | null;
  status: string;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface Decision {
  id: string;
  title: string;
  outcome: string | null;
  status: string;
  decidedOn: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}

export interface Release {
  id: string;
  version: string;
  notes: string | null;
  status: string;
  releasedOn: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
}
