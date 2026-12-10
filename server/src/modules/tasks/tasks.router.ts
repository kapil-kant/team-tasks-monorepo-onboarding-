import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as tasksController from './tasks.controller';

export const tasksRouter = Router();

tasksRouter.use(authenticate);
// Literal path registered before the '/projects/:projectId/tasks' style routes to avoid shadowing.
tasksRouter.get('/tasks/followed', asyncHandler(tasksController.listFollowed));
tasksRouter.get('/projects/:projectId/tasks', asyncHandler(tasksController.list));
tasksRouter.post('/projects/:projectId/tasks', asyncHandler(tasksController.create));
tasksRouter.patch('/tasks/:taskId/status', asyncHandler(tasksController.updateStatus));
tasksRouter.post('/tasks/:taskId/follow', asyncHandler(tasksController.follow));
tasksRouter.delete('/tasks/:taskId/follow', asyncHandler(tasksController.unfollow));
tasksRouter.patch('/tasks/:taskId/assignee', requireRole(Role.ADMIN), asyncHandler(tasksController.assign));
