import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as sprintsController from './sprints.controller';

export const sprintsRouter = Router();

sprintsRouter.use(authenticate);
sprintsRouter.get('/projects/:projectId/sprints', asyncHandler(sprintsController.list));
sprintsRouter.post('/projects/:projectId/sprints', asyncHandler(sprintsController.create));
sprintsRouter.get('/sprints/:id', asyncHandler(sprintsController.getOne));
sprintsRouter.patch('/sprints/:id', asyncHandler(sprintsController.update));
sprintsRouter.delete('/sprints/:id', asyncHandler(sprintsController.remove));
