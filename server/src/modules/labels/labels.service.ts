import { Label, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { getTask } from '../tasks/tasks.service';
import { CreateLabelInput, ListLabelsQuery } from './labels.schema';

export async function listLabels(query: ListLabelsQuery): Promise<PaginatedResult<Label>> {
  return paginate<Label>(prisma.label, { where: {}, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function createLabel(input: CreateLabelInput): Promise<Label> {
  const existing = await prisma.label.findUnique({ where: { name: input.name } });
  if (existing) {
    throw AppError.conflict('A label with this name already exists');
  }
  try {
    return await prisma.label.create({ data: input });
  } catch (error) {
    // The unique index on name is the backstop when two requests create the same label at once.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw AppError.conflict('A label with this name already exists');
    }
    throw error;
  }
}

export async function deleteLabel(labelId: string): Promise<void> {
  const label = await prisma.label.findUnique({ where: { id: labelId } });
  if (!label) {
    throw AppError.notFound('Label');
  }
  // The TaskLabel rows cascade with the label, removing it from every task.
  await prisma.label.delete({ where: { id: labelId } });
}

export async function addLabelToTask(taskId: string, labelId: string): Promise<Label> {
  await getTask(taskId);
  const label = await prisma.label.findUnique({ where: { id: labelId } });
  if (!label) {
    throw AppError.notFound('Label');
  }
  await prisma.taskLabel.upsert({
    where: { taskId_labelId: { taskId, labelId } },
    create: { taskId, labelId },
    update: {},
  });
  return label;
}

export async function removeLabelFromTask(taskId: string, labelId: string): Promise<void> {
  await getTask(taskId);
  await prisma.taskLabel.deleteMany({ where: { taskId, labelId } });
}
