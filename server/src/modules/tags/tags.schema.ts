import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createTagSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50),
  description: z.string().trim().max(200).optional(),
});

export const updateTagSchema = createTagSchema.partial();

export const listTagsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;
export type UpdateTagInput = z.infer<typeof updateTagSchema>;
export type ListTagsQuery = z.infer<typeof listTagsQuerySchema>;
