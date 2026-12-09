import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createExpenseSchema, decideExpenseSchema, listExpensesQuerySchema, updateExpenseSchema } from './expenses.schema';
import * as expensesService from './expenses.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listExpensesQuerySchema.parse(req.query);
  sendPage(res, await expensesService.listExpenses(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await expensesService.getExpense(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createExpenseSchema.parse(req.body);
  sendOk(res, await expensesService.createExpense(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateExpenseSchema.parse(req.body);
  sendOk(res, await expensesService.updateExpense(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await expensesService.deleteExpense(req.params.id, req.user!));
}

export async function decide(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = decideExpenseSchema.parse(req.body);
  sendOk(res, await expensesService.decideExpense(req.params.id, req.user!, input));
}

export async function listDecisions(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await expensesService.listExpenseDecisions(req.params.id));
}

export async function listPending(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listExpensesQuerySchema.parse(req.query);
  sendPage(res, await expensesService.listPendingExpenses(query));
}
