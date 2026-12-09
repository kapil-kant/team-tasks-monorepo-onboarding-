import { Meeting, MeetingInvitation, NotificationType, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { createNotification } from '../notifications/notifications.service';
import { getProject } from '../projects/projects.service';
import { MEETING_ENTITY, MEETING_INVITATION_ENTITY, MEETING_MAX_INVITEES } from './meetings.constants';
import {
  CreateMeetingInput,
  InviteAttendeeInput,
  ListMeetingsQuery,
  ListMyMeetingsQuery,
  RsvpInput,
  UpdateMeetingInput,
} from './meetings.schema';

const MS_PER_MINUTE = 60_000;

export async function listMeetings(projectId: string, query: ListMeetingsQuery): Promise<PaginatedResult<Meeting>> {
  await getProject(projectId);
  const where: Prisma.MeetingWhereInput = {
    projectId,
    ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<Meeting>(prisma.meeting, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getMeeting(id: string): Promise<Meeting> {
  const item = await prisma.meeting.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(MEETING_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Meeting, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createMeeting(projectId: string, actor: AuthUser, input: CreateMeetingInput): Promise<Meeting> {
  await getProject(projectId);
  return prisma.meeting.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateMeeting(id: string, actor: AuthUser, input: UpdateMeetingInput): Promise<Meeting> {
  assertCanModify(await getMeeting(id), actor);
  return prisma.meeting.update({ where: { id }, data: input });
}

export async function deleteMeeting(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getMeeting(id), actor);
  await prisma.meeting.delete({ where: { id } });
}
