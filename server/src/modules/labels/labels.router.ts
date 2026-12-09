import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as labelsController from './labels.controller';

export const labelsRouter = Router();

labelsRouter.use(authenticate);
labelsRouter.get('/labels', asyncHandler(labelsController.list));
labelsRouter.post('/labels', requireRole(Role.ADMIN), asyncHandler(labelsController.create));
labelsRouter.delete('/labels/:labelId', requireRole(Role.ADMIN), asyncHandler(labelsController.remove));
labelsRouter.post('/tasks/:taskId/labels', asyncHandler(labelsController.addToTask));
labelsRouter.delete('/tasks/:taskId/labels/:labelId', asyncHandler(labelsController.removeFromTask));
