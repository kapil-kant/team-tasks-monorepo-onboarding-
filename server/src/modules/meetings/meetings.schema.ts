import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';
import {
  MEETING_DURATION_DEFAULT_MINUTES,
  MEETING_DURATION_MAX_MINUTES,
  MEETING_DURATION_MIN_MINUTES,
} from './meetings.constants';

export const createMeetingSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  scheduledAt: z.coerce.date(),
  durationMinutes: z
    .number()
    .int()
    .min(MEETING_DURATION_MIN_MINUTES)
    .max(MEETING_DURATION_MAX_MINUTES)
    .default(MEETING_DURATION_DEFAULT_MINUTES),
  notes: z.string().trim().max(2000).optional(),
  place: z.string().trim().max(200).optional(),
});

export const updateMeetingSchema = createMeetingSchema.partial();

export const listMeetingsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export const inviteAttendeeSchema = z.object({
  userId: z.string().uuid(),
});

export const rsvpSchema = z.object({
  answer: z.enum(['YES', 'NO', 'MAYBE']),
});

export const listMyMeetingsQuerySchema = paginationQuerySchema;

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>;
export type ListMeetingsQuery = z.infer<typeof listMeetingsQuerySchema>;
export type InviteAttendeeInput = z.infer<typeof inviteAttendeeSchema>;
export type RsvpInput = z.infer<typeof rsvpSchema>;
export type ListMyMeetingsQuery = z.infer<typeof listMyMeetingsQuerySchema>;
