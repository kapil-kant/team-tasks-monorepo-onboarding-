import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createTeamSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  mission: z.string().trim().max(500).optional(),
  size: z.number().int().min(1).max(1000).optional(),
  active: z.boolean().optional(),
});

export const updateTeamSchema = createTeamSchema.partial();

export const listTeamsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type ListTeamsQuery = z.infer<typeof listTeamsQuerySchema>;
