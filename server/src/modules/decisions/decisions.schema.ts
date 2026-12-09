import { DecisionStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createDecisionSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  outcome: z.string().trim().max(1000).optional(),
  status: z.nativeEnum(DecisionStatus).optional(),
  decidedOn: z.coerce.date().optional(),
});

export const updateDecisionSchema = createDecisionSchema.partial();

export const listDecisionsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(DecisionStatus).optional(),
});

export type CreateDecisionInput = z.infer<typeof createDecisionSchema>;
export type UpdateDecisionInput = z.infer<typeof updateDecisionSchema>;
export type ListDecisionsQuery = z.infer<typeof listDecisionsQuerySchema>;
