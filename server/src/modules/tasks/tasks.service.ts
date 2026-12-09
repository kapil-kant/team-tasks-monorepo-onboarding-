import { Task } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { CreateTaskInput, UpdateTaskStatusInput } from './tasks.schema';

export async function listTasks(projectId: string): Promise<Task[]> {
  await getProject(projectId);
  return prisma.task.findMany({ where: { projectId }, orderBy: { createdAt: 'asc' } });
}

export async function createTask(projectId: string, input: CreateTaskInput): Promise<Task> {
  await getProject(projectId);
  return prisma.task.create({ data: { projectId, title: input.title, dueDate: input.dueDate } });
}

export async function updateTaskStatus(taskId: string, input: UpdateTaskStatusInput): Promise<Task> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw AppError.notFound('Task');
  }
  return prisma.task.update({ where: { id: taskId }, data: { status: input.status } });
}
