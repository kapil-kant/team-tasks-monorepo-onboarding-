import { Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { AssignTaskInput, CreateTaskInput, ListTasksQuery, UpdateTaskStatusInput } from './tasks.schema';

const TASK_LABELS_INCLUDE = { labels: { include: { label: true } } } as const;

export type TaskWithLabels = Prisma.TaskGetPayload<{ include: typeof TASK_LABELS_INCLUDE }>;

export interface PublicTask {
  id: string;
  title: string;
  status: string;
  dueDate: Date | null;
  projectId: string;
  assigneeId: string | null;
  createdAt: Date;
  labels: { id: string; name: string; colour: string; createdAt: Date }[];
}

// The join rows carry taskId/labelId the client does not read, so flatten them to the label itself.
function toTaskWithLabels(task: TaskWithLabels): PublicTask {
  return { ...task, labels: task.labels.map(({ label }) => label) };
}

export async function listTasks(projectId: string, query: ListTasksQuery): Promise<PaginatedResult<PublicTask>> {
  await getProject(projectId);
  const where: Prisma.TaskWhereInput = {
    projectId,
    ...(query.status && { status: query.status }),
    ...(query.assigneeId && { assigneeId: query.assigneeId }),
    ...(query.labelId && { labels: { some: { labelId: query.labelId } } }),
  };
  const result = await paginate<TaskWithLabels>(
    prisma.task,
    { where, orderBy: { createdAt: 'asc' }, include: TASK_LABELS_INCLUDE },
    query.page,
    query.pageSize,
  );
  return { ...result, data: result.data.map(toTaskWithLabels) };
}

export async function getTask(taskId: string): Promise<PublicTask> {
  const task = await prisma.task.findUnique({ where: { id: taskId }, include: TASK_LABELS_INCLUDE });
  if (!task) {
    throw AppError.notFound('Task');
  }
  return toTaskWithLabels(task);
}

export async function createTask(projectId: string, input: CreateTaskInput): Promise<PublicTask> {
  await getProject(projectId);
  const task = await prisma.task.create({
    data: { projectId, title: input.title, dueDate: input.dueDate },
    include: TASK_LABELS_INCLUDE,
  });
  return toTaskWithLabels(task);
}

export async function updateTaskStatus(taskId: string, input: UpdateTaskStatusInput): Promise<PublicTask> {
  await getTask(taskId);
  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status: input.status },
    include: TASK_LABELS_INCLUDE,
  });
  return toTaskWithLabels(task);
}

export async function assignTask(taskId: string, input: AssignTaskInput): Promise<PublicTask> {
  await getTask(taskId);
  if (input.assigneeId) {
    const assignee = await prisma.user.findUnique({ where: { id: input.assigneeId } });
    if (!assignee) {
      throw AppError.notFound('User');
    }
  }
  const task = await prisma.task.update({
    where: { id: taskId },
    data: { assigneeId: input.assigneeId },
    include: TASK_LABELS_INCLUDE,
  });
  return toTaskWithLabels(task);
}
