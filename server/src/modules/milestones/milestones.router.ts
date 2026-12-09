import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as milestonesController from './milestones.controller';

export const milestonesRouter = Router();

milestonesRouter.use(authenticate);
milestonesRouter.get('/projects/:projectId/milestones', asyncHandler(milestonesController.list));
milestonesRouter.post('/projects/:projectId/milestones', asyncHandler(milestonesController.create));
milestonesRouter.get('/milestones/:id', asyncHandler(milestonesController.getOne));
milestonesRouter.patch('/milestones/:id', asyncHandler(milestonesController.update));
milestonesRouter.delete('/milestones/:id', asyncHandler(milestonesController.remove));
