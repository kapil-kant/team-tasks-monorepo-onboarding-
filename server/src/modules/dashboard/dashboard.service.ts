import { ExpenseStatus, Role, TaskStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';

export interface DashboardSummary {
  tasksByStatus: Record<TaskStatus, number>;
  overdueTasks: number;
  myOpenTasks: number;
  projects: number;
  pendingExpenses?: number;
}

export async function getSummary(userId: string, role: Role): Promise<DashboardSummary> {
  const [grouped, overdueTasks, myOpenTasks, projects, pendingExpenses] = await Promise.all([
    prisma.task.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.task.count({ where: { dueDate: { lt: new Date() }, status: { not: TaskStatus.DONE } } }),
    prisma.task.count({ where: { assigneeId: userId, status: { not: TaskStatus.DONE } } }),
    prisma.project.count(),
    prisma.expense.count({ where: { status: ExpenseStatus.PENDING } }),
  ]);
  const tasksByStatus: Record<TaskStatus, number> = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
  for (const row of grouped) {
    tasksByStatus[row.status] = row._count._all;
  }
  // The pending-approval count is only exposed to admins, who are the ones who can act on it.
  return role === Role.ADMIN
    ? { tasksByStatus, overdueTasks, myOpenTasks, projects, pendingExpenses }
    : { tasksByStatus, overdueTasks, myOpenTasks, projects };
}
