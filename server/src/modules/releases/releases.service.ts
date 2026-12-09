import { Release, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { RELEASE_ENTITY } from './releases.constants';
import { CreateReleaseInput, ListReleasesQuery, UpdateReleaseInput } from './releases.schema';

export async function listReleases(projectId: string, query: ListReleasesQuery): Promise<PaginatedResult<Release>> {
  await getProject(projectId);
  const where: Prisma.ReleaseWhereInput = {
    projectId,
    ...(query.search ? { version: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Release>(prisma.release, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getRelease(id: string): Promise<Release> {
  const item = await prisma.release.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(RELEASE_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Release, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createRelease(projectId: string, actor: AuthUser, input: CreateReleaseInput): Promise<Release> {
  await getProject(projectId);
  return prisma.release.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateRelease(id: string, actor: AuthUser, input: UpdateReleaseInput): Promise<Release> {
  assertCanModify(await getRelease(id), actor);
  return prisma.release.update({ where: { id }, data: input });
}

export async function deleteRelease(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getRelease(id), actor);
  await prisma.release.delete({ where: { id } });
}
