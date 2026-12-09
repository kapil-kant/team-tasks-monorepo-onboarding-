import { Product, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { PRODUCT_ENTITY } from './products.constants';
import { CreateProductInput, ListProductsQuery, UpdateProductInput } from './products.schema';

export async function listProducts(query: ListProductsQuery): Promise<PaginatedResult<Product>> {
  const where: Prisma.ProductWhereInput = {
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.lifecycle ? { lifecycle: query.lifecycle } : {}),
  };
  return paginate<Product>(prisma.product, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getProduct(id: string): Promise<Product> {
  const item = await prisma.product.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(PRODUCT_ENTITY);
  }
  return item;
}

async function assertNameFree(value: string | undefined, exceptId?: string): Promise<void> {
  if (!value) {
    return;
  }
  const existing = await prisma.product.findUnique({ where: { name: value } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A product with this name already exists');
  }
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  await assertNameFree(input.name);
  return prisma.product.create({ data: input });
}

export async function updateProduct(id: string, input: UpdateProductInput): Promise<Product> {
  await getProduct(id);
  await assertNameFree(input.name, id);
  return prisma.product.update({ where: { id }, data: input });
}

export async function deleteProduct(id: string): Promise<void> {
  await getProduct(id);
  await prisma.product.delete({ where: { id } });
}
