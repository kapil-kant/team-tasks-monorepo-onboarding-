import { Skill, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { SKILL_ENTITY } from './skills.constants';
import { CreateSkillInput, ListSkillsQuery, UpdateSkillInput } from './skills.schema';

export async function listSkills(query: ListSkillsQuery): Promise<PaginatedResult<Skill>> {
  const where: Prisma.SkillWhereInput = {
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<Skill>(prisma.skill, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getSkill(id: string): Promise<Skill> {
  const item = await prisma.skill.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(SKILL_ENTITY);
  }
  return item;
}

async function assertNameFree(value: string | undefined, exceptId?: string): Promise<void> {
  if (!value) {
    return;
  }
  const existing = await prisma.skill.findUnique({ where: { name: value } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A skill with this name already exists');
  }
}

export async function createSkill(input: CreateSkillInput): Promise<Skill> {
  await assertNameFree(input.name);
  return prisma.skill.create({ data: input });
}

export async function updateSkill(id: string, input: UpdateSkillInput): Promise<Skill> {
  await getSkill(id);
  await assertNameFree(input.name, id);
  return prisma.skill.update({ where: { id }, data: input });
}

export async function deleteSkill(id: string): Promise<void> {
  await getSkill(id);
  await prisma.skill.delete({ where: { id } });
}
