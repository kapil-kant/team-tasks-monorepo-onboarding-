import { Router } from 'express';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as tasksController from './tasks.controller';

export const tasksRouter = Router();

tasksRouter.get('/projects/:projectId/tasks', asyncHandler(tasksController.list));
tasksRouter.post('/projects/:projectId/tasks', asyncHandler(tasksController.create));
tasksRouter.patch('/tasks/:taskId/status', asyncHandler(tasksController.updateStatus));
