import { Announcement, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { ANNOUNCEMENT_ENTITY } from './announcements.constants';
import { CreateAnnouncementInput, ListAnnouncementsQuery, UpdateAnnouncementInput } from './announcements.schema';

export async function listAnnouncements(query: ListAnnouncementsQuery): Promise<PaginatedResult<Announcement>> {
  const where: Prisma.AnnouncementWhereInput = {
    ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Announcement>(prisma.announcement, { where, orderBy: { title: 'asc' } }, query.page, query.pageSize);
}

export async function getAnnouncement(id: string): Promise<Announcement> {
  const item = await prisma.announcement.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(ANNOUNCEMENT_ENTITY);
  }
  return item;
}

export async function createAnnouncement(input: CreateAnnouncementInput): Promise<Announcement> {
  return prisma.announcement.create({ data: input });
}

export async function updateAnnouncement(id: string, input: UpdateAnnouncementInput): Promise<Announcement> {
  await getAnnouncement(id);
  return prisma.announcement.update({ where: { id }, data: input });
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await getAnnouncement(id);
  await prisma.announcement.delete({ where: { id } });
}
