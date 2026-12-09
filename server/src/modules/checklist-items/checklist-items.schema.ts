import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createChecklistItemSchema = z.object({
  text: z.string().trim().min(1, 'Text is required').max(300),
  done: z.boolean().optional(),
  position: z.number().int().min(0).max(10000).optional(),
});

export const updateChecklistItemSchema = createChecklistItemSchema.partial();

export const listChecklistItemsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateChecklistItemInput = z.infer<typeof createChecklistItemSchema>;
export type UpdateChecklistItemInput = z.infer<typeof updateChecklistItemSchema>;
export type ListChecklistItemsQuery = z.infer<typeof listChecklistItemsQuerySchema>;
