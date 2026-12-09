import { Department, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { DepartmentNameInput, ListDepartmentsQuery } from './departments.schema';

export async function listDepartments(query: ListDepartmentsQuery): Promise<PaginatedResult<Department>> {
  const where: Prisma.DepartmentWhereInput = query.search ? { name: { contains: query.search, mode: 'insensitive' } } : {};
  return paginate<Department>(prisma.department, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getDepartment(id: string): Promise<Department> {
  const department = await prisma.department.findUnique({ where: { id } });
  if (!department) {
    throw AppError.notFound('Department');
  }
  return department;
}

async function assertNameFree(name: string, exceptId?: string): Promise<void> {
  const existing = await prisma.department.findUnique({ where: { name } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A department with this name already exists');
  }
}

export async function createDepartment(input: DepartmentNameInput): Promise<Department> {
  await assertNameFree(input.name);
  return prisma.department.create({ data: { name: input.name } });
}

export async function renameDepartment(id: string, input: DepartmentNameInput): Promise<Department> {
  await getDepartment(id);
  await assertNameFree(input.name, id);
  return prisma.department.update({ where: { id }, data: { name: input.name } });
}

export async function deleteDepartment(id: string): Promise<void> {
  await getDepartment(id);
  // Users in the department are kept; their departmentId is cleared by the foreign key.
  await prisma.department.delete({ where: { id } });
}
