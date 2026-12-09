import { Expense, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { EXPENSE_ENTITY } from './expenses.constants';
import { CreateExpenseInput, ListExpensesQuery, UpdateExpenseInput } from './expenses.schema';

export async function listExpenses(projectId: string, query: ListExpensesQuery): Promise<PaginatedResult<Expense>> {
  await getProject(projectId);
  const where: Prisma.ExpenseWhereInput = {
    projectId,
    ...(query.search ? { description: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Expense>(prisma.expense, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getExpense(id: string): Promise<Expense> {
  const item = await prisma.expense.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(EXPENSE_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Expense, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createExpense(projectId: string, actor: AuthUser, input: CreateExpenseInput): Promise<Expense> {
  await getProject(projectId);
  return prisma.expense.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateExpense(id: string, actor: AuthUser, input: UpdateExpenseInput): Promise<Expense> {
  assertCanModify(await getExpense(id), actor);
  return prisma.expense.update({ where: { id }, data: input });
}

export async function deleteExpense(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getExpense(id), actor);
  await prisma.expense.delete({ where: { id } });
}
