import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as risksController from './risks.controller';

export const risksRouter = Router();

risksRouter.use(authenticate);
risksRouter.get('/projects/:projectId/risks', asyncHandler(risksController.list));
risksRouter.post('/projects/:projectId/risks', asyncHandler(risksController.create));
risksRouter.get('/risks/:id', asyncHandler(risksController.getOne));
risksRouter.patch('/risks/:id', asyncHandler(risksController.update));
risksRouter.delete('/risks/:id', asyncHandler(risksController.remove));
