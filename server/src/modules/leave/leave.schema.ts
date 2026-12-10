import { LeaveStatus, LeaveType } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';
import { LEAVE_DECISION_NOTE_MAX, LEAVE_REASON_MAX } from './leave.constants';

export const createLeaveRequestSchema = z.object({
  type: z.nativeEnum(LeaveType),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  reason: z.string().trim().max(LEAVE_REASON_MAX).optional(),
});

export const leaveDecisionSchema = z.object({
  status: z.enum([LeaveStatus.APPROVED, LeaveStatus.REJECTED]),
  note: z.string().trim().max(LEAVE_DECISION_NOTE_MAX).optional(),
});

export const listLeaveRequestsQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(LeaveStatus).optional(),
});

export const leaveBalanceQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).default(() => new Date().getUTCFullYear()),
});

export type CreateLeaveRequestInput = z.infer<typeof createLeaveRequestSchema>;
export type LeaveDecisionInput = z.infer<typeof leaveDecisionSchema>;
export type ListLeaveRequestsQuery = z.infer<typeof listLeaveRequestsQuerySchema>;
export type LeaveBalanceQuery = z.infer<typeof leaveBalanceQuerySchema>;
