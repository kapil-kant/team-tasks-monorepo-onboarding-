import { ExpenseDecisionOutcome, ExpenseStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';
import { EXPENSE_DECISION_REASON_MAX } from './expenses.constants';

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

export const decideExpenseSchema = z.object({
  decision: z.nativeEnum(ExpenseDecisionOutcome),
  reason: z.string().trim().max(EXPENSE_DECISION_REASON_MAX).optional(),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
export type DecideExpenseInput = z.infer<typeof decideExpenseSchema>;
