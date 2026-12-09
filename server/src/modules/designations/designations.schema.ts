import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const designationSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  level: z.number().int().min(1).max(10).default(1),
});

export const listDesignationsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type DesignationInput = z.infer<typeof designationSchema>;
export type ListDesignationsQuery = z.infer<typeof listDesignationsQuerySchema>;
