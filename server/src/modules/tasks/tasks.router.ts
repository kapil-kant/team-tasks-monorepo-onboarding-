import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as tasksController from './tasks.controller';

export const tasksRouter = Router();

tasksRouter.use(authenticate);
tasksRouter.get('/projects/:projectId/tasks', asyncHandler(tasksController.list));
tasksRouter.post('/projects/:projectId/tasks', asyncHandler(tasksController.create));
tasksRouter.patch('/tasks/:taskId/status', asyncHandler(tasksController.updateStatus));
tasksRouter.patch('/tasks/:taskId/assignee', requireRole(Role.ADMIN), asyncHandler(tasksController.assign));
tasksRouter.patch('/tasks/:taskId/sprint', asyncHandler(tasksController.moveToSprint));
