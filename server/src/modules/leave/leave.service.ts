import { LeaveRequest, LeaveStatus, LeaveType, NotificationType, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { createNotification } from '../notifications/notifications.service';
import { DAY_MS, LEAVE_ENTITY, MAX_LEAVE_RANGE_DAYS, VACATION_DAYS_PER_YEAR } from './leave.constants';
import { CreateLeaveRequestInput, LeaveDecisionInput, ListLeaveRequestsQuery } from './leave.schema';

export interface LeaveBalance {
  year: number;
  allowance: number;
  used: number;
  remaining: number;
}

export interface OnLeaveToday {
  userId: string;
  name: string;
  type: LeaveType;
}

export interface LeaveRequestWithUser extends LeaveRequest {
  user: { id: string; name: string };
}

// Calendar days are stored without a time and compared in UTC.
export function toUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function isWeekend(day: Date): boolean {
  const weekday = day.getUTCDay();
  return weekday === 0 || weekday === 6;
}

export function addDays(day: Date, days: number): Date {
  return new Date(day.getTime() + days * DAY_MS);
}

export async function listHolidayDates(start: Date, end: Date): Promise<Set<number>> {
  const holidays = await prisma.holiday.findMany({
    where: { date: { gte: start, lte: end } },
    select: { date: true },
  });
  return new Set(holidays.map((holiday) => toUtcDay(holiday.date).getTime()));
}

// Only working days count: weekends and company holidays are skipped, both ends included.
export function countWorkingDays(start: Date, end: Date, holidays: Set<number>): number {
  let days = 0;
  for (let day = start; day.getTime() <= end.getTime(); day = addDays(day, 1)) {
    if (isWeekend(day) || holidays.has(day.getTime())) {
      continue;
    }
    days += 1;
  }
  return days;
}

// The balance is computed from the stored dates and the current holidays on every read,
// so adding a holiday or cancelling a request needs no stored counter to update.
export async function getLeaveBalance(userId: string, year: number, excludeLeaveId?: string): Promise<LeaveBalance> {
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year, 11, 31));
  const nextYearStart = new Date(Date.UTC(year + 1, 0, 1));
  const where: Prisma.LeaveRequestWhereInput = {
    userId,
    type: LeaveType.VACATION,
    status: { in: [LeaveStatus.PENDING, LeaveStatus.APPROVED] },
    ...(excludeLeaveId ? { id: { not: excludeLeaveId } } : {}),
    startDate: { lt: nextYearStart },
    endDate: { gte: yearStart },
  };
  const requests = await prisma.leaveRequest.findMany({ where });
  const holidays = await listHolidayDates(yearStart, yearEnd);
  let used = 0;
  for (const request of requests) {
    const start = request.startDate < yearStart ? yearStart : request.startDate;
    const end = request.endDate > yearEnd ? yearEnd : request.endDate;
    used += countWorkingDays(start, end, holidays);
  }
  return { year, allowance: VACATION_DAYS_PER_YEAR, used, remaining: VACATION_DAYS_PER_YEAR - used };
}

export async function createLeaveRequest(userId: string, input: CreateLeaveRequestInput): Promise<LeaveRequest> {
  const start = toUtcDay(input.startDate);
  const end = toUtcDay(input.endDate);
  if (end.getTime() < start.getTime()) {
    throw AppError.badRequest('End date cannot be before the start date');
  }
  if (start.getTime() < toUtcDay(new Date()).getTime()) {
    throw AppError.badRequest('A request cannot start in the past');
  }
  if (start.getUTCFullYear() !== end.getUTCFullYear()) {
    throw AppError.badRequest('A leave request must start and end in the same calendar year');
  }
  const rangeDays = Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1;
  if (rangeDays > MAX_LEAVE_RANGE_DAYS) {
    throw AppError.badRequest(`A leave request cannot span more than ${MAX_LEAVE_RANGE_DAYS} days`);
  }
  const overlapping = await prisma.leaveRequest.findFirst({
    where: {
      userId,
      status: { in: [LeaveStatus.PENDING, LeaveStatus.APPROVED] },
      startDate: { lte: end },
      endDate: { gte: start },
    },
  });
  if (overlapping) {
    throw AppError.conflict('This request overlaps your existing leave');
  }
  if (input.type === LeaveType.VACATION) {
    const holidays = await listHolidayDates(start, end);
    const days = countWorkingDays(start, end, holidays);
    if (days === 0) {
      throw AppError.badRequest('This range has no working days');
    }
    const balance = await getLeaveBalance(userId, start.getUTCFullYear());
    if (days > balance.remaining) {
      throw AppError.badRequest(`You only have ${balance.remaining} vacation days left`);
    }
  }
  return prisma.leaveRequest.create({
    data: { userId, type: input.type, startDate: start, endDate: end, reason: input.reason },
  });
}

export async function listMyLeaveRequests(
  userId: string,
  query: ListLeaveRequestsQuery,
): Promise<PaginatedResult<LeaveRequest>> {
  const where: Prisma.LeaveRequestWhereInput = { userId, ...(query.status ? { status: query.status } : {}) };
  return paginate<LeaveRequest>(prisma.leaveRequest, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function listPendingLeaveRequests(
  query: ListLeaveRequestsQuery,
): Promise<PaginatedResult<LeaveRequestWithUser>> {
  return paginate<LeaveRequestWithUser>(
    prisma.leaveRequest,
    {
      where: { status: LeaveStatus.PENDING },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' },
    },
    query.page,
    query.pageSize,
  );
}

export async function getLeaveRequest(leaveId: string): Promise<LeaveRequest> {
  const request = await prisma.leaveRequest.findUnique({ where: { id: leaveId } });
  if (!request) {
    throw AppError.notFound(LEAVE_ENTITY);
  }
  return request;
}

function formatDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function decideLeaveRequest(
  leaveId: string,
  actor: AuthUser,
  input: LeaveDecisionInput,
): Promise<LeaveRequest> {
  const existing = await getLeaveRequest(leaveId);
  if (existing.status !== LeaveStatus.PENDING) {
    throw AppError.conflict('This request was already decided');
  }
  if (input.status === LeaveStatus.APPROVED && existing.type === LeaveType.VACATION) {
    const balance = await getLeaveBalance(existing.userId, existing.startDate.getUTCFullYear(), leaveId);
    const holidays = await listHolidayDates(existing.startDate, existing.endDate);
    const days = countWorkingDays(existing.startDate, existing.endDate, holidays);
    if (days > balance.remaining) {
      throw AppError.badRequest(`This member only has ${balance.remaining} vacation days left`);
    }
  }
  // Once-only: the pending status in the where clause stops two admins deciding at the same time.
  const result = await prisma.leaveRequest.updateMany({
    where: { id: leaveId, status: LeaveStatus.PENDING },
    data: { status: input.status, decisionNote: input.note ?? null, decidedAt: new Date() },
  });
  if (result.count === 0) {
    throw AppError.conflict('This request was already decided');
  }
  const request = await getLeaveRequest(leaveId);
  if (request.userId !== actor.userId) {
    const note = input.note ? ` Note: ${input.note}` : '';
    const outcome = input.status === LeaveStatus.APPROVED ? 'approved' : 'rejected';
    await createNotification(
      request.userId,
      input.status === LeaveStatus.APPROVED ? NotificationType.LEAVE_APPROVED : NotificationType.LEAVE_REJECTED,
      `Your leave from ${formatDay(request.startDate)} to ${formatDay(request.endDate)} was ${outcome}.${note}`,
    );
  }
  return request;
}

export async function cancelLeaveRequest(leaveId: string, actor: AuthUser): Promise<LeaveRequest> {
  const existing = await getLeaveRequest(leaveId);
  // Someone else's request looks like a missing one.
  if (existing.userId !== actor.userId && actor.role !== Role.ADMIN) {
    throw AppError.notFound(LEAVE_ENTITY);
  }
  if (existing.status === LeaveStatus.REJECTED || existing.status === LeaveStatus.CANCELLED) {
    throw AppError.conflict('This request cannot be cancelled');
  }
  if (existing.status === LeaveStatus.APPROVED && existing.startDate.getTime() <= toUtcDay(new Date()).getTime()) {
    throw AppError.badRequest('Approved leave that has already started cannot be cancelled');
  }
  const result = await prisma.leaveRequest.updateMany({
    where: { id: leaveId, status: { in: [LeaveStatus.PENDING, LeaveStatus.APPROVED] } },
    data: { status: LeaveStatus.CANCELLED },
  });
  if (result.count === 0) {
    throw AppError.conflict('This request cannot be cancelled');
  }
  return getLeaveRequest(leaveId);
}

export async function findApprovedLeaveCovering(userId: string, day: Date): Promise<LeaveRequest | null> {
  const target = toUtcDay(day);
  return prisma.leaveRequest.findFirst({
    where: { userId, status: LeaveStatus.APPROVED, startDate: { lte: target }, endDate: { gte: target } },
  });
}

export async function listOnLeaveToday(day: Date): Promise<OnLeaveToday[]> {
  const target = toUtcDay(day);
  const rows = await prisma.leaveRequest.findMany({
    where: { status: LeaveStatus.APPROVED, startDate: { lte: target }, endDate: { gte: target } },
    select: { userId: true, type: true, user: { select: { name: true } } },
  });
  return rows.map((row) => ({ userId: row.userId, name: row.user.name, type: row.type }));
}

export async function countPendingLeaveRequests(): Promise<number> {
  return prisma.leaveRequest.count({ where: { status: LeaveStatus.PENDING } });
}
