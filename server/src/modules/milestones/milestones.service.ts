import { Milestone, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { MILESTONE_ENTITY } from './milestones.constants';
import { CreateMilestoneInput, ListMilestonesQuery, UpdateMilestoneInput } from './milestones.schema';

export async function listMilestones(projectId: string, query: ListMilestonesQuery): Promise<PaginatedResult<Milestone>> {
  await getProject(projectId);
  const where: Prisma.MilestoneWhereInput = {
    projectId,
    ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Milestone>(prisma.milestone, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getMilestone(id: string): Promise<Milestone> {
  const item = await prisma.milestone.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(MILESTONE_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Milestone, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createMilestone(projectId: string, actor: AuthUser, input: CreateMilestoneInput): Promise<Milestone> {
  await getProject(projectId);
  return prisma.milestone.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateMilestone(id: string, actor: AuthUser, input: UpdateMilestoneInput): Promise<Milestone> {
  assertCanModify(await getMilestone(id), actor);
  return prisma.milestone.update({ where: { id }, data: input });
}

export async function deleteMilestone(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getMilestone(id), actor);
  await prisma.milestone.delete({ where: { id } });
}
