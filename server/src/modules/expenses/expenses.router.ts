import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as expensesController from './expenses.controller';

export const expensesRouter = Router();

expensesRouter.use(authenticate);
expensesRouter.get('/projects/:projectId/expenses', asyncHandler(expensesController.list));
expensesRouter.post('/projects/:projectId/expenses', asyncHandler(expensesController.create));
expensesRouter.get('/expenses/pending', requireRole(Role.ADMIN), asyncHandler(expensesController.listPending));
expensesRouter.get('/expenses/:id', asyncHandler(expensesController.getOne));
expensesRouter.patch('/expenses/:id', asyncHandler(expensesController.update));
expensesRouter.delete('/expenses/:id', asyncHandler(expensesController.remove));
expensesRouter.patch('/expenses/:id/decision', requireRole(Role.ADMIN), asyncHandler(expensesController.decide));
expensesRouter.get('/expenses/:id/decisions', asyncHandler(expensesController.listDecisions));
