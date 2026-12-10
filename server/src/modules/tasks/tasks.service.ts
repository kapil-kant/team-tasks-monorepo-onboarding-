import { NotificationType, Prisma, Task } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { createNotification } from '../notifications/notifications.service';
import { getProject } from '../projects/projects.service';
import {
  AssignTaskInput,
  CreateTaskInput,
  ListFollowedTasksQuery,
  ListTasksQuery,
  UpdateTaskStatusInput,
} from './tasks.schema';

export interface TaskWithFollow extends Task {
  followerCount: number;
  isFollowing: boolean;
}

type TaskWithFollowInfo = Task & { _count: { followers: number }; followers: { userId: string }[] };

// Selecting only the viewer's own follower row keeps `isFollowing` correct for any actor.
const followInclude = (userId: string) => ({
  _count: { select: { followers: true } },
  followers: { where: { userId }, select: { userId: true } },
});

function withFollowInfo(task: TaskWithFollowInfo): TaskWithFollow {
  const { _count, followers, ...rest } = task;
  return { ...rest, followerCount: _count.followers, isFollowing: followers.length > 0 };
}

export async function listTasks(
  projectId: string,
  query: ListTasksQuery,
  userId: string,
): Promise<PaginatedResult<TaskWithFollow>> {
  await getProject(projectId);
  const where: Prisma.TaskWhereInput = {
    projectId,
    ...(query.status && { status: query.status }),
    ...(query.assigneeId && { assigneeId: query.assigneeId }),
  };
  const result = await paginate<TaskWithFollowInfo>(
    prisma.task,
    { where, orderBy: { createdAt: 'asc' }, include: followInclude(userId) },
    query.page,
    query.pageSize,
  );
  return { ...result, data: result.data.map(withFollowInfo) };
}

export async function listFollowedTasks(
  userId: string,
  query: ListFollowedTasksQuery,
): Promise<PaginatedResult<TaskWithFollow>> {
  const result = await paginate<{ task: TaskWithFollowInfo }>(
    prisma.taskFollower,
    {
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { task: { include: followInclude(userId) } },
    },
    query.page,
    query.pageSize,
  );
  return { ...result, data: result.data.map((row) => withFollowInfo(row.task)) };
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

export async function updateTaskStatus(
  taskId: string,
  input: UpdateTaskStatusInput,
  actorId: string,
): Promise<Task> {
  await getTask(taskId);
  const updated = await prisma.task.update({ where: { id: taskId }, data: { status: input.status } });
  const followers = await prisma.taskFollower.findMany({ where: { taskId }, select: { userId: true } });
  for (const follower of followers) {
    if (follower.userId !== actorId) {
      await createNotification(
        follower.userId,
        NotificationType.TASK_STATUS_CHANGED,
        `Task "${updated.title}" is now ${input.status}`,
      );
    }
  }
  return updated;
}

export async function followTask(
  taskId: string,
  userId: string,
): Promise<{ followerCount: number; isFollowing: boolean }> {
  await getTask(taskId);
  // Upsert keeps a second follow idempotent: no error and no extra row.
  await prisma.taskFollower.upsert({
    where: { taskId_userId: { taskId, userId } },
    create: { taskId, userId },
    update: {},
  });
  const followerCount = await prisma.taskFollower.count({ where: { taskId } });
  return { followerCount, isFollowing: true };
}

export async function unfollowTask(
  taskId: string,
  userId: string,
): Promise<{ followerCount: number; isFollowing: boolean }> {
  await getTask(taskId);
  await prisma.taskFollower.deleteMany({ where: { taskId, userId } });
  const followerCount = await prisma.taskFollower.count({ where: { taskId } });
  return { followerCount, isFollowing: false };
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
