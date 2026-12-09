import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as decisionsController from './decisions.controller';

export const decisionsRouter = Router();

decisionsRouter.use(authenticate);
decisionsRouter.get('/projects/:projectId/decisions', asyncHandler(decisionsController.list));
decisionsRouter.post('/projects/:projectId/decisions', asyncHandler(decisionsController.create));
decisionsRouter.get('/decisions/:id', asyncHandler(decisionsController.getOne));
decisionsRouter.patch('/decisions/:id', asyncHandler(decisionsController.update));
decisionsRouter.delete('/decisions/:id', asyncHandler(decisionsController.remove));
