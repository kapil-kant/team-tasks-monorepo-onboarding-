import { TaskStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  dueDate: z.coerce.date().optional(),
  sprintId: z.string().uuid().optional(),
});

export const updateTaskStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
});

export const assignTaskSchema = z.object({
  assigneeId: z.string().uuid().nullable(),
});

export const moveTaskToSprintSchema = z.object({
  sprintId: z.string().uuid().nullable(),
});

export const listTasksQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(TaskStatus).optional(),
  assigneeId: z.string().uuid().optional(),
  sprintId: z.string().uuid().optional(),
  backlog: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;
export type AssignTaskInput = z.infer<typeof assignTaskSchema>;
export type MoveTaskToSprintInput = z.infer<typeof moveTaskToSprintSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
