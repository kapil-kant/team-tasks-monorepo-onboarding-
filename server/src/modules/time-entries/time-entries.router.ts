import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as timeEntriesController from './time-entries.controller';

export const timeEntriesRouter = Router();

timeEntriesRouter.use(authenticate);
timeEntriesRouter.get('/projects/:projectId/time-entries', asyncHandler(timeEntriesController.list));
timeEntriesRouter.post('/projects/:projectId/time-entries', asyncHandler(timeEntriesController.create));
timeEntriesRouter.get('/time-entries/:id', asyncHandler(timeEntriesController.getOne));
timeEntriesRouter.patch('/time-entries/:id', asyncHandler(timeEntriesController.update));
timeEntriesRouter.delete('/time-entries/:id', asyncHandler(timeEntriesController.remove));
