import { Holiday, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { CreateHolidayInput, ListHolidaysQuery } from './holidays.schema';

export async function listHolidays(query: ListHolidaysQuery): Promise<PaginatedResult<Holiday>> {
  const where: Prisma.HolidayWhereInput = query.year
    ? { date: { gte: new Date(Date.UTC(query.year, 0, 1)), lt: new Date(Date.UTC(query.year + 1, 0, 1)) } }
    : {};
  return paginate<Holiday>(prisma.holiday, { where, orderBy: { date: 'asc' } }, query.page, query.pageSize);
}

export async function createHoliday(input: CreateHolidayInput): Promise<Holiday> {
  const existing = await prisma.holiday.findUnique({ where: { date: input.date } });
  if (existing) {
    throw AppError.conflict('A holiday already exists on this date');
  }
  return prisma.holiday.create({ data: input });
}

export async function deleteHoliday(id: string): Promise<void> {
  const holiday = await prisma.holiday.findUnique({ where: { id } });
  if (!holiday) {
    throw AppError.notFound('Holiday');
  }
  await prisma.holiday.delete({ where: { id } });
}
