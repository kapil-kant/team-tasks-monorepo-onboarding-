import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createTimeEntrySchema = z.object({
  note: z.string().trim().min(1, 'Note is required').max(300),
  minutes: z.number().int().min(1).max(1440),
  workedOn: z.coerce.date(),
  billable: z.boolean().optional(),
});

export const updateTimeEntrySchema = createTimeEntrySchema.partial();

export const listTimeEntriesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateTimeEntryInput = z.infer<typeof createTimeEntrySchema>;
export type UpdateTimeEntryInput = z.infer<typeof updateTimeEntrySchema>;
export type ListTimeEntriesQuery = z.infer<typeof listTimeEntriesQuerySchema>;
