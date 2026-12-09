import { Location, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { LOCATION_ENTITY } from './locations.constants';
import { CreateLocationInput, ListLocationsQuery, UpdateLocationInput } from './locations.schema';

export async function listLocations(query: ListLocationsQuery): Promise<PaginatedResult<Location>> {
  const where: Prisma.LocationWhereInput = {
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<Location>(prisma.location, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getLocation(id: string): Promise<Location> {
  const item = await prisma.location.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(LOCATION_ENTITY);
  }
  return item;
}

async function assertNameFree(value: string | undefined, exceptId?: string): Promise<void> {
  if (!value) {
    return;
  }
  const existing = await prisma.location.findUnique({ where: { name: value } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A location with this name already exists');
  }
}

export async function createLocation(input: CreateLocationInput): Promise<Location> {
  await assertNameFree(input.name);
  return prisma.location.create({ data: input });
}

export async function updateLocation(id: string, input: UpdateLocationInput): Promise<Location> {
  await getLocation(id);
  await assertNameFree(input.name, id);
  return prisma.location.update({ where: { id }, data: input });
}

export async function deleteLocation(id: string): Promise<void> {
  await getLocation(id);
  await prisma.location.delete({ where: { id } });
}
