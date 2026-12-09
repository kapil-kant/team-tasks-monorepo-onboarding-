import { Designation, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { DesignationInput, ListDesignationsQuery } from './designations.schema';

export async function listDesignations(query: ListDesignationsQuery): Promise<PaginatedResult<Designation>> {
  const where: Prisma.DesignationWhereInput = query.search ? { name: { contains: query.search, mode: 'insensitive' } } : {};
  return paginate<Designation>(prisma.designation, { where, orderBy: [{ level: 'asc' }, { name: 'asc' }] }, query.page, query.pageSize);
}

export async function getDesignation(id: string): Promise<Designation> {
  const designation = await prisma.designation.findUnique({ where: { id } });
  if (!designation) {
    throw AppError.notFound('Designation');
  }
  return designation;
}

async function assertNameFree(name: string, exceptId?: string): Promise<void> {
  const existing = await prisma.designation.findUnique({ where: { name } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A designation with this name already exists');
  }
}

export async function createDesignation(input: DesignationInput): Promise<Designation> {
  await assertNameFree(input.name);
  return prisma.designation.create({ data: input });
}

export async function updateDesignation(id: string, input: DesignationInput): Promise<Designation> {
  await getDesignation(id);
  await assertNameFree(input.name, id);
  return prisma.designation.update({ where: { id }, data: input });
}

export async function deleteDesignation(id: string): Promise<void> {
  await getDesignation(id);
  await prisma.designation.delete({ where: { id } });
}
