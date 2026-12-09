import { Vendor, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { VENDOR_ENTITY } from './vendors.constants';
import { CreateVendorInput, ListVendorsQuery, UpdateVendorInput } from './vendors.schema';

export async function listVendors(query: ListVendorsQuery): Promise<PaginatedResult<Vendor>> {
  const where: Prisma.VendorWhereInput = {
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Vendor>(prisma.vendor, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getVendor(id: string): Promise<Vendor> {
  const item = await prisma.vendor.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(VENDOR_ENTITY);
  }
  return item;
}

async function assertNameFree(value: string | undefined, exceptId?: string): Promise<void> {
  if (!value) {
    return;
  }
  const existing = await prisma.vendor.findUnique({ where: { name: value } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A vendor with this name already exists');
  }
}

export async function createVendor(input: CreateVendorInput): Promise<Vendor> {
  await assertNameFree(input.name);
  return prisma.vendor.create({ data: input });
}

export async function updateVendor(id: string, input: UpdateVendorInput): Promise<Vendor> {
  await getVendor(id);
  await assertNameFree(input.name, id);
  return prisma.vendor.update({ where: { id }, data: input });
}

export async function deleteVendor(id: string): Promise<void> {
  await getVendor(id);
  await prisma.vendor.delete({ where: { id } });
}
