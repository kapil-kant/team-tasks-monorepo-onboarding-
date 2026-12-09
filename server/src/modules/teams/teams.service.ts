import { Team, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { TEAM_ENTITY } from './teams.constants';
import { CreateTeamInput, ListTeamsQuery, UpdateTeamInput } from './teams.schema';

export async function listTeams(query: ListTeamsQuery): Promise<PaginatedResult<Team>> {
  const where: Prisma.TeamWhereInput = {
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<Team>(prisma.team, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getTeam(id: string): Promise<Team> {
  const item = await prisma.team.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(TEAM_ENTITY);
  }
  return item;
}

async function assertNameFree(value: string | undefined, exceptId?: string): Promise<void> {
  if (!value) {
    return;
  }
  const existing = await prisma.team.findUnique({ where: { name: value } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A team with this name already exists');
  }
}

export async function createTeam(input: CreateTeamInput): Promise<Team> {
  await assertNameFree(input.name);
  return prisma.team.create({ data: input });
}

export async function updateTeam(id: string, input: UpdateTeamInput): Promise<Team> {
  await getTeam(id);
  await assertNameFree(input.name, id);
  return prisma.team.update({ where: { id }, data: input });
}

export async function deleteTeam(id: string): Promise<void> {
  await getTeam(id);
  await prisma.team.delete({ where: { id } });
}
