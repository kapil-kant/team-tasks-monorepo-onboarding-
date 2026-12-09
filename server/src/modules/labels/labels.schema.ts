import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createLabelSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50),
  colour: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Colour must be a hex value like #ff0000'),
});

export const addTaskLabelSchema = z.object({
  labelId: z.string().uuid(),
});

export const listLabelsQuerySchema = paginationQuerySchema;

export type CreateLabelInput = z.infer<typeof createLabelSchema>;
export type AddTaskLabelInput = z.infer<typeof addTaskLabelSchema>;
export type ListLabelsQuery = z.infer<typeof listLabelsQuerySchema>;
