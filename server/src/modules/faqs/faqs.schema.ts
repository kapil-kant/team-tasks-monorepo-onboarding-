import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createFaqSchema = z.object({
  question: z.string().trim().min(1, 'Question is required').max(300),
  answer: z.string().trim().min(1, 'Answer is required').max(2000),
  position: z.number().int().min(0).max(10000).optional(),
  published: z.boolean().optional(),
});

export const updateFaqSchema = createFaqSchema.partial();

export const listFaqsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateFaqInput = z.infer<typeof createFaqSchema>;
export type UpdateFaqInput = z.infer<typeof updateFaqSchema>;
export type ListFaqsQuery = z.infer<typeof listFaqsQuerySchema>;
