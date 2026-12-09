import { Risk, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { RISK_ENTITY } from './risks.constants';
import { CreateRiskInput, ListRisksQuery, UpdateRiskInput } from './risks.schema';

export async function listRisks(projectId: string, query: ListRisksQuery): Promise<PaginatedResult<Risk>> {
  await getProject(projectId);
  const where: Prisma.RiskWhereInput = {
    projectId,
    ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.severity ? { severity: query.severity } : {}),
  };
  return paginate<Risk>(prisma.risk, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getRisk(id: string): Promise<Risk> {
  const item = await prisma.risk.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(RISK_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Risk, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createRisk(projectId: string, actor: AuthUser, input: CreateRiskInput): Promise<Risk> {
  await getProject(projectId);
  return prisma.risk.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateRisk(id: string, actor: AuthUser, input: UpdateRiskInput): Promise<Risk> {
  assertCanModify(await getRisk(id), actor);
  return prisma.risk.update({ where: { id }, data: input });
}

export async function deleteRisk(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getRisk(id), actor);
  await prisma.risk.delete({ where: { id } });
}
