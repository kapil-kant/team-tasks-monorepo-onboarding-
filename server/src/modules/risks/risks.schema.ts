import { RiskSeverity, RiskState } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createRiskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  severity: z.nativeEnum(RiskSeverity).optional(),
  state: z.nativeEnum(RiskState).optional(),
  mitigation: z.string().trim().max(1000).optional(),
});

export const updateRiskSchema = createRiskSchema.partial();

export const listRisksQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  severity: z.nativeEnum(RiskSeverity).optional(),
});

export type CreateRiskInput = z.infer<typeof createRiskSchema>;
export type UpdateRiskInput = z.infer<typeof updateRiskSchema>;
export type ListRisksQuery = z.infer<typeof listRisksQuerySchema>;
