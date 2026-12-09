import { TimeEntry, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { TIMEENTRY_ENTITY } from './time-entries.constants';
import { CreateTimeEntryInput, ListTimeEntriesQuery, UpdateTimeEntryInput } from './time-entries.schema';

export async function listTimeEntries(projectId: string, query: ListTimeEntriesQuery): Promise<PaginatedResult<TimeEntry>> {
  await getProject(projectId);
  const where: Prisma.TimeEntryWhereInput = {
    projectId,
    ...(query.search ? { note: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<TimeEntry>(prisma.timeEntry, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getTimeEntry(id: string): Promise<TimeEntry> {
  const item = await prisma.timeEntry.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(TIMEENTRY_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: TimeEntry, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createTimeEntry(projectId: string, actor: AuthUser, input: CreateTimeEntryInput): Promise<TimeEntry> {
  await getProject(projectId);
  return prisma.timeEntry.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateTimeEntry(id: string, actor: AuthUser, input: UpdateTimeEntryInput): Promise<TimeEntry> {
  assertCanModify(await getTimeEntry(id), actor);
  return prisma.timeEntry.update({ where: { id }, data: input });
}

export async function deleteTimeEntry(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getTimeEntry(id), actor);
  await prisma.timeEntry.delete({ where: { id } });
}
