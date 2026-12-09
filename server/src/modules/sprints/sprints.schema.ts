import { SprintStatus, TaskStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createSprintSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  goal: z.string().trim().max(500).optional(),
  status: z.nativeEnum(SprintStatus).optional(),
  startsOn: z.coerce.date().optional(),
  endsOn: z.coerce.date().optional(),
});

export const updateSprintSchema = createSprintSchema.partial();

export const listSprintsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(SprintStatus).optional(),
});

export const completeSprintSchema = z.object({
  moveToSprintId: z.string().uuid().nullable().optional(),
});

export const listSprintTasksQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(TaskStatus).optional(),
});

export type CreateSprintInput = z.infer<typeof createSprintSchema>;
export type UpdateSprintInput = z.infer<typeof updateSprintSchema>;
export type ListSprintsQuery = z.infer<typeof listSprintsQuerySchema>;
export type CompleteSprintInput = z.infer<typeof completeSprintSchema>;
export type ListSprintTasksQuery = z.infer<typeof listSprintTasksQuerySchema>;
