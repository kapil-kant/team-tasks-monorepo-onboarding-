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

function meetingEnd(item: Meeting): Date {
  return new Date(item.scheduledAt.getTime() + item.durationMinutes * MS_PER_MINUTE);
}

// Past meetings are frozen: their invitations, answers and details can no longer change.
function assertNotPast(item: Meeting): void {
  if (meetingEnd(item).getTime() <= Date.now()) {
    throw AppError.badRequest('This meeting has already started');
  }
}

// A user cannot be invited to two meetings that overlap. Touching intervals do not overlap.
async function assertNotOverlapping(userId: string, start: Date, end: Date, excludeMeetingId?: string): Promise<void> {
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT m."id"
    FROM "Meeting" m
    JOIN "MeetingInvitation" i ON i."meetingId" = m."id"
    WHERE i."userId" = ${userId}
      AND (${excludeMeetingId ?? null}::text IS NULL OR m."id" <> ${excludeMeetingId ?? null}::text)
      AND m."scheduledAt" < ${end}
      AND m."scheduledAt" + make_interval(mins => m."durationMinutes") > ${start}
    LIMIT 1
  `;
  if (rows.length > 0) {
    throw AppError.conflict('This user is already invited to an overlapping meeting');
  }
}

// A user can change their answer only until the meeting starts.
function assertNotStarted(item: Meeting): void {
  if (item.scheduledAt.getTime() <= Date.now()) {
    throw AppError.badRequest('This meeting has already started');
  }
}

async function getOwnInvitation(meetingId: string, userId: string): Promise<MeetingInvitation> {
  const invitation = await prisma.meetingInvitation.findUnique({
    where: { meetingId_userId: { meetingId, userId } },
  });
  if (!invitation) {
    throw AppError.notFound(MEETING_INVITATION_ENTITY);
  }
  return invitation;
}

export async function createMeeting(projectId: string, actor: AuthUser, input: CreateMeetingInput): Promise<Meeting> {
  await getProject(projectId);
  return prisma.meeting.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateMeeting(id: string, actor: AuthUser, input: UpdateMeetingInput): Promise<Meeting> {
  const existing = await getMeeting(id);
  assertCanModify(existing, actor);
  assertNotPast(existing);

  const scheduledAt = input.scheduledAt ?? existing.scheduledAt;
  const durationMinutes = input.durationMinutes ?? existing.durationMinutes;
  const timeChanged =
    scheduledAt.getTime() !== existing.scheduledAt.getTime() || durationMinutes !== existing.durationMinutes;
  const placeChanged = input.place !== undefined && input.place !== existing.place;

  if (timeChanged || placeChanged) {
    const invitations = await prisma.meetingInvitation.findMany({ where: { meetingId: id } });
    if (timeChanged) {
      const end = new Date(scheduledAt.getTime() + durationMinutes * MS_PER_MINUTE);
      for (const invitation of invitations) {
        await assertNotOverlapping(invitation.userId, scheduledAt, end, id);
      }
    }
    const updated = await prisma.meeting.update({ where: { id }, data: { ...input, scheduledAt } });
    for (const invitation of invitations) {
      if (invitation.userId !== actor.userId) {
        await createNotification(
          invitation.userId,
          NotificationType.MEETING_UPDATED,
          `The meeting "${updated.title}" changed`,
        );
      }
    }
    return updated;
  }

  return prisma.meeting.update({ where: { id }, data: { ...input, scheduledAt } });
}

export async function deleteMeeting(id: string, actor: AuthUser): Promise<void> {
  const existing = await getMeeting(id);
  assertCanModify(existing, actor);
  assertNotPast(existing);
  await prisma.meeting.delete({ where: { id } });
}

export async function inviteAttendee(
  meetingId: string,
  actor: AuthUser,
  input: InviteAttendeeInput,
): Promise<MeetingInvitation> {
  const meeting = await getMeeting(meetingId);
  assertCanModify(meeting, actor);
  assertNotPast(meeting);

  const invitee = await prisma.user.findUnique({ where: { id: input.userId } });
  if (!invitee) {
    throw AppError.notFound('User');
  }
  const invited = await prisma.meetingInvitation.count({ where: { meetingId } });
  if (invited >= MEETING_MAX_INVITEES) {
    throw AppError.badRequest(`A meeting can have at most ${MEETING_MAX_INVITEES} invited users`);
  }
  const existing = await prisma.meetingInvitation.findUnique({
    where: { meetingId_userId: { meetingId, userId: input.userId } },
  });
  if (existing) {
    throw AppError.conflict('This user is already invited');
  }
  await assertNotOverlapping(input.userId, meeting.scheduledAt, meetingEnd(meeting), meetingId);

  let invitation: MeetingInvitation;
  try {
    invitation = await prisma.meetingInvitation.create({ data: { meetingId, userId: input.userId } });
  } catch (error) {
    // The unique index is the backstop when two invites race.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw AppError.conflict('This user is already invited');
    }
    throw error;
  }
  await createNotification(
    input.userId,
    NotificationType.MEETING_INVITED,
    `You were invited to "${meeting.title}"`,
  );
  return invitation;
}

export async function removeAttendee(meetingId: string, actor: AuthUser, userId: string): Promise<void> {
  const meeting = await getMeeting(meetingId);
  assertCanModify(meeting, actor);
  assertNotPast(meeting);
  const removed = await prisma.meetingInvitation.deleteMany({ where: { meetingId, userId } });
  if (removed.count === 0) {
    throw AppError.notFound(MEETING_INVITATION_ENTITY);
  }
}

export async function rsvp(meetingId: string, actor: AuthUser, input: RsvpInput): Promise<MeetingInvitation> {
  const meeting = await getMeeting(meetingId);
  assertNotStarted(meeting);
  const invitation = await getOwnInvitation(meetingId, actor.userId);
  return prisma.meetingInvitation.update({
    where: { id: invitation.id },
    data: { answer: input.answer, answeredAt: new Date() },
  });
}

export interface MeetingDetail extends Meeting {
  invitations: (MeetingInvitation & { user: { id: string; name: string; email: string } })[];
  counts: { yes: number; no: number; maybe: number; noAnswer: number };
}

export async function getMeetingDetail(id: string): Promise<MeetingDetail> {
  const meeting = await getMeeting(id);
  const invitations = await prisma.meetingInvitation.findMany({
    where: { meetingId: id },
    orderBy: { createdAt: 'asc' },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  const counts = { yes: 0, no: 0, maybe: 0, noAnswer: 0 };
  for (const invitation of invitations) {
    if (invitation.answer === 'YES') {
      counts.yes += 1;
    } else if (invitation.answer === 'NO') {
      counts.no += 1;
    } else if (invitation.answer === 'MAYBE') {
      counts.maybe += 1;
    } else {
      counts.noAnswer += 1;
    }
  }
  return { ...meeting, invitations, counts };
}

export interface MyMeetingInvitation extends MeetingInvitation {
  meeting: Meeting;
}

export async function listMyMeetings(
  userId: string,
  query: ListMyMeetingsQuery,
): Promise<PaginatedResult<MyMeetingInvitation>> {
  return paginate<MyMeetingInvitation>(
    prisma.meetingInvitation,
    { where: { userId }, include: { meeting: true }, orderBy: { meeting: { scheduledAt: 'desc' } } },
    query.page,
    query.pageSize,
  );
}
