import { NotificationType, Prisma, Sprint, SprintStatus, Task } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { createNotification } from '../notifications/notifications.service';
import { getProject } from '../projects/projects.service';
import { SPRINT_ENTITY } from '../sprints/sprints.constants';
import {
  AssignTaskInput,
  CreateTaskInput,
  ListTasksQuery,
  MoveTaskToSprintInput,
  UpdateTaskStatusInput,
} from './tasks.schema';

export async function listTasks(projectId: string, query: ListTasksQuery): Promise<PaginatedResult<Task>> {
  await getProject(projectId);
  const where: Prisma.TaskWhereInput = {
    projectId,
    ...(query.status && { status: query.status }),
    ...(query.assigneeId && { assigneeId: query.assigneeId }),
    ...(query.backlog ? { sprintId: null } : query.sprintId ? { sprintId: query.sprintId } : {}),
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
  if (input.sprintId) {
    await resolveSprintForTask(input.sprintId, projectId);
  }
  return prisma.task.create({
    data: { projectId, title: input.title, dueDate: input.dueDate, sprintId: input.sprintId },
  });
}

// A task may only join a sprint of its own project, and a completed sprint is frozen.
async function resolveSprintForTask(sprintId: string, projectId: string): Promise<Sprint> {
  const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
  if (!sprint) {
    throw AppError.notFound(SPRINT_ENTITY);
  }
  if (sprint.projectId !== projectId) {
    throw AppError.badRequest('A task can only be added to a sprint of the same project');
  }
  if (sprint.status === SprintStatus.CLOSED) {
    throw AppError.conflict('Tasks in a completed sprint cannot be added, removed or moved');
  }
  return sprint;
}

export async function moveTaskToSprint(taskId: string, input: MoveTaskToSprintInput): Promise<Task> {
  const existing = await getTask(taskId);
  if (existing.sprintId === input.sprintId) {
    return existing;
  }
  if (existing.sprintId) {
    // Leaving a sprint is a change to that sprint, so a completed one is frozen.
    const current = await prisma.sprint.findUnique({ where: { id: existing.sprintId } });
    if (current?.status === SprintStatus.CLOSED) {
      throw AppError.conflict('Tasks in a completed sprint cannot be added, removed or moved');
    }
  }
  let target: Sprint | null = null;
  if (input.sprintId) {
    target = await resolveSprintForTask(input.sprintId, existing.projectId);
  }
  const task = await prisma.task.update({ where: { id: taskId }, data: { sprintId: input.sprintId } });
  if (target?.status === SprintStatus.ACTIVE && task.assigneeId) {
    await createNotification(
      task.assigneeId,
      NotificationType.TASK_ADDED_TO_SPRINT,
      `Task "${task.title}" was added to sprint "${target.name}"`,
    );
  }
  return task;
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
  }
  const task = await prisma.task.update({ where: { id: taskId }, data: { assigneeId: input.assigneeId } });
  if (input.assigneeId && input.assigneeId !== existing.assigneeId) {
    await createNotification(input.assigneeId, NotificationType.TASK_ASSIGNED, `You were assigned to "${existing.title}"`);
  }
  return task;
}
