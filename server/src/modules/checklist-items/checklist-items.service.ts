import { ChecklistItem, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { CHECKLISTITEM_ENTITY } from './checklist-items.constants';
import { CreateChecklistItemInput, ListChecklistItemsQuery, UpdateChecklistItemInput } from './checklist-items.schema';

export async function listChecklistItems(projectId: string, query: ListChecklistItemsQuery): Promise<PaginatedResult<ChecklistItem>> {
  await getProject(projectId);
  const where: Prisma.ChecklistItemWhereInput = {
    projectId,
    ...(query.search ? { text: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<ChecklistItem>(prisma.checklistItem, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getChecklistItem(id: string): Promise<ChecklistItem> {
  const item = await prisma.checklistItem.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(CHECKLISTITEM_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: ChecklistItem, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createChecklistItem(projectId: string, actor: AuthUser, input: CreateChecklistItemInput): Promise<ChecklistItem> {
  await getProject(projectId);
  return prisma.checklistItem.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateChecklistItem(id: string, actor: AuthUser, input: UpdateChecklistItemInput): Promise<ChecklistItem> {
  assertCanModify(await getChecklistItem(id), actor);
  return prisma.checklistItem.update({ where: { id }, data: input });
}

export async function deleteChecklistItem(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getChecklistItem(id), actor);
  await prisma.checklistItem.delete({ where: { id } });
}
