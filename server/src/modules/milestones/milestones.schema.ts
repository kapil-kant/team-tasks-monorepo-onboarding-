import { MilestoneStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createMilestoneSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  status: z.nativeEnum(MilestoneStatus).optional(),
  dueDate: z.coerce.date().optional(),
  description: z.string().trim().max(1000).optional(),
});

export const updateMilestoneSchema = createMilestoneSchema.partial();

export const listMilestonesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(MilestoneStatus).optional(),
});

export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;
export type UpdateMilestoneInput = z.infer<typeof updateMilestoneSchema>;
export type ListMilestonesQuery = z.infer<typeof listMilestonesQuerySchema>;
