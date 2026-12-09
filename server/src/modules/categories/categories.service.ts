import { Category, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { CATEGORY_ENTITY } from './categories.constants';
import { CreateCategoryInput, ListCategoriesQuery, UpdateCategoryInput } from './categories.schema';

export async function listCategories(query: ListCategoriesQuery): Promise<PaginatedResult<Category>> {
  const where: Prisma.CategoryWhereInput = {
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<Category>(prisma.category, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getCategory(id: string): Promise<Category> {
  const item = await prisma.category.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(CATEGORY_ENTITY);
  }
  return item;
}

async function assertNameFree(value: string | undefined, exceptId?: string): Promise<void> {
  if (!value) {
    return;
  }
  const existing = await prisma.category.findUnique({ where: { name: value } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A category with this name already exists');
  }
}

export async function createCategory(input: CreateCategoryInput): Promise<Category> {
  await assertNameFree(input.name);
  return prisma.category.create({ data: input });
}

export async function updateCategory(id: string, input: UpdateCategoryInput): Promise<Category> {
  await getCategory(id);
  await assertNameFree(input.name, id);
  return prisma.category.update({ where: { id }, data: input });
}

export async function deleteCategory(id: string): Promise<void> {
  await getCategory(id);
  await prisma.category.delete({ where: { id } });
}
