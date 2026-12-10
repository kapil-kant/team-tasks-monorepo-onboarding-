import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as leaveController from './leave.controller';

export const leaveRouter = Router();

leaveRouter.use(authenticate);
leaveRouter.get('/requests', asyncHandler(leaveController.list));
leaveRouter.get('/balance', asyncHandler(leaveController.balance));
leaveRouter.post('/requests', asyncHandler(leaveController.create));
leaveRouter.get('/requests/pending', requireRole(Role.ADMIN), asyncHandler(leaveController.listPending));
leaveRouter.post('/requests/:leaveId/cancel', asyncHandler(leaveController.cancel));
leaveRouter.patch('/requests/:leaveId/decision', requireRole(Role.ADMIN), asyncHandler(leaveController.decide));
