import { Expense, ExpenseDecision, ExpenseDecisionOutcome, ExpenseStatus, NotificationType, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { createNotification } from '../notifications/notifications.service';
import { getProject } from '../projects/projects.service';
import { EXPENSE_DECISION_HISTORY_MAX, EXPENSE_ENTITY } from './expenses.constants';
import { CreateExpenseInput, DecideExpenseInput, ListExpensesQuery, UpdateExpenseInput } from './expenses.schema';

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
  if (item.status !== ExpenseStatus.PENDING) {
    throw AppError.conflict('A decided expense can no longer be changed');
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

export async function decideExpense(id: string, actor: AuthUser, input: DecideExpenseInput): Promise<Expense> {
  const expense = await getExpense(id);
  if (actor.role !== Role.ADMIN) {
    throw AppError.forbidden('Only an admin can decide an expense');
  }
  if (expense.createdById === actor.userId) {
    throw AppError.forbidden('You cannot decide your own expense');
  }
  const reason = input.reason?.trim() || undefined;
  if (input.decision === ExpenseDecisionOutcome.REJECTED && !reason) {
    throw AppError.badRequest('A rejection needs a reason');
  }
  if (expense.status !== ExpenseStatus.PENDING) {
    throw AppError.conflict('This expense was already decided');
  }
  const status = input.decision === ExpenseDecisionOutcome.APPROVED ? ExpenseStatus.APPROVED : ExpenseStatus.REJECTED;
  // The conditional where makes concurrent decisions save only one: the loser updates 0 rows.
  await prisma.$transaction(async (tx) => {
    const updated = await tx.expense.updateMany({ where: { id, status: ExpenseStatus.PENDING }, data: { status } });
    if (updated.count === 0) {
      throw AppError.conflict('This expense was already decided');
    }
    await tx.expenseDecision.create({ data: { expenseId: id, decidedById: actor.userId, outcome: input.decision, reason } });
  });
  const suffix = reason ? ` Reason: ${reason}` : '';
  const type = input.decision === ExpenseDecisionOutcome.APPROVED ? NotificationType.EXPENSE_APPROVED : NotificationType.EXPENSE_REJECTED;
  await createNotification(expense.createdById, type, `Your expense "${expense.description}" was ${input.decision.toLowerCase()}.${suffix}`);
  return prisma.expense.findUniqueOrThrow({ where: { id } });
}

export async function listExpenseDecisions(expenseId: string): Promise<ExpenseDecision[]> {
  await getExpense(expenseId);
  return prisma.expenseDecision.findMany({
    where: { expenseId },
    orderBy: { createdAt: 'asc' },
    take: EXPENSE_DECISION_HISTORY_MAX,
    include: { decidedBy: { select: { id: true, name: true } } },
  });
}

export async function listPendingExpenses(query: ListExpensesQuery): Promise<PaginatedResult<Expense>> {
  return paginate<Expense>(
    prisma.expense,
    { where: { status: ExpenseStatus.PENDING }, orderBy: { createdAt: 'asc' }, include: { project: { select: { id: true, name: true } } } },
    query.page,
    query.pageSize,
  );
}
