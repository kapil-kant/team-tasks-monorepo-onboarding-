import { Decision, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { DECISION_ENTITY } from './decisions.constants';
import { CreateDecisionInput, ListDecisionsQuery, UpdateDecisionInput } from './decisions.schema';

export async function listDecisions(projectId: string, query: ListDecisionsQuery): Promise<PaginatedResult<Decision>> {
  await getProject(projectId);
  const where: Prisma.DecisionWhereInput = {
    projectId,
    ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Decision>(prisma.decision, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getDecision(id: string): Promise<Decision> {
  const item = await prisma.decision.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(DECISION_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Decision, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createDecision(projectId: string, actor: AuthUser, input: CreateDecisionInput): Promise<Decision> {
  await getProject(projectId);
  return prisma.decision.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateDecision(id: string, actor: AuthUser, input: UpdateDecisionInput): Promise<Decision> {
  assertCanModify(await getDecision(id), actor);
  return prisma.decision.update({ where: { id }, data: input });
}

export async function deleteDecision(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getDecision(id), actor);
  await prisma.decision.delete({ where: { id } });
}
