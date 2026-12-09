import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
});

export const listProjectsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type ListProjectsQuery = z.infer<typeof listProjectsQuerySchema>;
