import { ExpenseStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createExpenseSchema = z.object({
  description: z.string().trim().min(1, 'Description is required').max(300),
  amountCents: z.number().int().min(1).max(1000000000),
  currency: z.string().trim().max(3).optional(),
  status: z.nativeEnum(ExpenseStatus).optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const listExpensesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(ExpenseStatus).optional(),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
