import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createSkillSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  area: z.string().trim().max(100).optional(),
  level: z.number().int().min(1).max(5).optional(),
});

export const updateSkillSchema = createSkillSchema.partial();

export const listSkillsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateSkillInput = z.infer<typeof createSkillSchema>;
export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
export type ListSkillsQuery = z.infer<typeof listSkillsQuerySchema>;
