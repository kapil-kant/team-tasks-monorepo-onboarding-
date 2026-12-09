import { Announcement, AnnouncementStatus, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { ANNOUNCEMENT_ENTITY, MAX_PINNED_ANNOUNCEMENTS } from './announcements.constants';
import {
  CreateAnnouncementInput,
  ListAnnouncementsQuery,
  SetPinnedAnnouncementInput,
  UpdateAnnouncementInput,
} from './announcements.schema';

export async function listAnnouncements(
  query: ListAnnouncementsQuery,
  actor: AuthUser,
): Promise<PaginatedResult<Announcement>> {
  const where: Prisma.AnnouncementWhereInput = {
    ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
    // Members never see expired announcements; admins see everything.
    ...(actor.role !== Role.ADMIN ? { OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] } : {}),
  };
  return paginate<Announcement>(
    prisma.announcement,
    { where, orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }] },
    query.page,
    query.pageSize,
  );
}

function isExpired(item: Announcement): boolean {
  return item.expiresAt !== null && item.expiresAt <= new Date();
}

export async function getAnnouncement(id: string, actor?: AuthUser): Promise<Announcement> {
  const item = await prisma.announcement.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(ANNOUNCEMENT_ENTITY);
  }
  if (actor && actor.role !== Role.ADMIN && isExpired(item)) {
    throw AppError.notFound(ANNOUNCEMENT_ENTITY);
  }
  return item;
}

// The expiry date must be after the publish date, falling back to the creation date when there is none.
function assertExpiryValid(expiresAt: Date | null | undefined, publishAt: Date | null | undefined, createdAt: Date): void {
  if (!expiresAt) {
    return;
  }
  if (expiresAt <= (publishAt ?? createdAt)) {
    throw AppError.badRequest('Expiry date must be after the publish date');
  }
}

export async function createAnnouncement(input: CreateAnnouncementInput): Promise<Announcement> {
  assertExpiryValid(input.expiresAt, input.publishAt, new Date());
  return prisma.announcement.create({ data: input });
}

export async function updateAnnouncement(id: string, input: UpdateAnnouncementInput): Promise<Announcement> {
  const existing = await getAnnouncement(id);
  const expiresAt = input.expiresAt !== undefined ? input.expiresAt : existing.expiresAt;
  const publishAt = input.publishAt !== undefined ? input.publishAt : existing.publishAt;
  assertExpiryValid(expiresAt, publishAt, existing.createdAt);
  return prisma.announcement.update({ where: { id }, data: input });
}

export async function setAnnouncementPinned(id: string, input: SetPinnedAnnouncementInput): Promise<Announcement> {
  // Serializable isolation makes the cap check and the write atomic, so two concurrent pins cannot both pass it.
  return prisma.$transaction(async (tx) => {
    const item = await tx.announcement.findUnique({ where: { id } });
    if (!item) {
      throw AppError.notFound(ANNOUNCEMENT_ENTITY);
    }
    if (input.pinned && item.status !== AnnouncementStatus.PUBLISHED) {
      throw AppError.badRequest('Only published announcements can be pinned');
    }
    if (input.pinned) {
      const pinnedCount = await tx.announcement.count({ where: { pinned: true, id: { not: id } } });
      if (pinnedCount >= MAX_PINNED_ANNOUNCEMENTS) {
        throw AppError.conflict(`At most ${MAX_PINNED_ANNOUNCEMENTS} announcements can be pinned`);
      }
    }
    return tx.announcement.update({ where: { id }, data: { pinned: input.pinned } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await getAnnouncement(id);
  await prisma.announcement.delete({ where: { id } });
}
