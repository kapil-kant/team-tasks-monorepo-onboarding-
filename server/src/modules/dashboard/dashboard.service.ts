import { Role, TaskStatus } from '@prisma/client';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { countPendingLeaveRequests, listOnLeaveToday, OnLeaveToday } from '../leave/leave.service';

export interface DashboardSummary {
  tasksByStatus: Record<TaskStatus, number>;
  overdueTasks: number;
  myOpenTasks: number;
  projects: number;
  pendingLeaveRequests: number;
  onLeaveToday: OnLeaveToday[];
}

export async function getSummary(actor: AuthUser): Promise<DashboardSummary> {
  const [grouped, overdueTasks, myOpenTasks, projects, pendingLeaveRequests, onLeaveToday] = await Promise.all([
    prisma.task.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.task.count({ where: { dueDate: { lt: new Date() }, status: { not: TaskStatus.DONE } } }),
    prisma.task.count({ where: { assigneeId: actor.userId, status: { not: TaskStatus.DONE } } }),
    prisma.project.count(),
    actor.role === Role.ADMIN ? countPendingLeaveRequests() : Promise.resolve(0),
    listOnLeaveToday(new Date()),
  ]);
  const tasksByStatus: Record<TaskStatus, number> = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
  for (const row of grouped) {
    tasksByStatus[row.status] = row._count._all;
  }
  return { tasksByStatus, overdueTasks, myOpenTasks, projects, pendingLeaveRequests, onLeaveToday };
}
