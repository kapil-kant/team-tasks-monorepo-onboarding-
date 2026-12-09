import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createMeetingSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  scheduledAt: z.coerce.date(),
  notes: z.string().trim().max(2000).optional(),
  place: z.string().trim().max(200).optional(),
});

export const updateMeetingSchema = createMeetingSchema.partial();

export const listMeetingsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>;
export type ListMeetingsQuery = z.infer<typeof listMeetingsQuerySchema>;
