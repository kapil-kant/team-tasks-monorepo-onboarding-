import { Sprint, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { SPRINT_ENTITY } from './sprints.constants';
import { CreateSprintInput, ListSprintsQuery, UpdateSprintInput } from './sprints.schema';

export async function listSprints(projectId: string, query: ListSprintsQuery): Promise<PaginatedResult<Sprint>> {
  await getProject(projectId);
  const where: Prisma.SprintWhereInput = {
    projectId,
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Sprint>(prisma.sprint, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getSprint(id: string): Promise<Sprint> {
  const item = await prisma.sprint.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(SPRINT_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Sprint, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createSprint(projectId: string, actor: AuthUser, input: CreateSprintInput): Promise<Sprint> {
  await getProject(projectId);
  return prisma.sprint.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateSprint(id: string, actor: AuthUser, input: UpdateSprintInput): Promise<Sprint> {
  assertCanModify(await getSprint(id), actor);
  return prisma.sprint.update({ where: { id }, data: input });
}

export async function deleteSprint(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getSprint(id), actor);
  await prisma.sprint.delete({ where: { id } });
}
