import { RsvpAnswer, TaskStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';

export interface DashboardSummary {
  tasksByStatus: Record<TaskStatus, number>;
  overdueTasks: number;
  myOpenTasks: number;
  projects: number;
  myUpcomingMeetings: number;
}

const MEETING_WINDOW_DAYS = 7;

export async function getSummary(userId: string): Promise<DashboardSummary> {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + MEETING_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const [grouped, overdueTasks, myOpenTasks, projects, myUpcomingMeetings] = await Promise.all([
    prisma.task.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.task.count({ where: { dueDate: { lt: new Date() }, status: { not: TaskStatus.DONE } } }),
    prisma.task.count({ where: { assigneeId: userId, status: { not: TaskStatus.DONE } } }),
    prisma.project.count(),
    prisma.meetingInvitation.count({
      where: {
        userId,
        answer: { in: [RsvpAnswer.YES, RsvpAnswer.MAYBE] },
        meeting: { scheduledAt: { gte: now, lt: windowEnd } },
      },
    }),
  ]);
  const tasksByStatus: Record<TaskStatus, number> = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
  for (const row of grouped) {
    tasksByStatus[row.status] = row._count._all;
  }
  return { tasksByStatus, overdueTasks, myOpenTasks, projects, myUpcomingMeetings };
}
