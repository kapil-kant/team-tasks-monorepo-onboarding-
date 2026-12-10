import { NotificationType, Prisma, Task } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { findApprovedLeaveCovering } from '../leave/leave.service';
import { createNotification } from '../notifications/notifications.service';
import { getProject } from '../projects/projects.service';
import { AssignTaskInput, CreateTaskInput, ListTasksQuery, UpdateTaskStatusInput } from './tasks.schema';

export async function listTasks(projectId: string, query: ListTasksQuery): Promise<PaginatedResult<Task>> {
  await getProject(projectId);
  const where: Prisma.TaskWhereInput = {
    projectId,
    ...(query.status && { status: query.status }),
    ...(query.assigneeId && { assigneeId: query.assigneeId }),
  };
  return paginate<Task>(prisma.task, { where, orderBy: { createdAt: 'asc' } }, query.page, query.pageSize);
}

export async function getTask(taskId: string): Promise<Task> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw AppError.notFound('Task');
  }
  return task;
}

export async function createTask(projectId: string, input: CreateTaskInput): Promise<Task> {
  await getProject(projectId);
  return prisma.task.create({ data: { projectId, title: input.title, dueDate: input.dueDate } });
}

export async function updateTaskStatus(taskId: string, input: UpdateTaskStatusInput): Promise<Task> {
  await getTask(taskId);
  return prisma.task.update({ where: { id: taskId }, data: { status: input.status } });
}

export async function assignTask(taskId: string, input: AssignTaskInput): Promise<Task> {
  const existing = await getTask(taskId);
  if (input.assigneeId) {
    const assignee = await prisma.user.findUnique({ where: { id: input.assigneeId } });
    if (!assignee) {
      throw AppError.notFound('User');
    }
    if (existing.dueDate && input.assigneeId !== existing.assigneeId) {
      const leave = await findApprovedLeaveCovering(input.assigneeId, existing.dueDate);
      if (leave) {
        throw AppError.conflict(`${assignee.name} is on approved leave on ${existing.dueDate.toISOString().slice(0, 10)}`);
      }
    }
  }
  const task = await prisma.task.update({ where: { id: taskId }, data: { assigneeId: input.assigneeId } });
  if (input.assigneeId && input.assigneeId !== existing.assigneeId) {
    await createNotification(input.assigneeId, NotificationType.TASK_ASSIGNED, `You were assigned to "${existing.title}"`);
  }
  return task;
}
