import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as releasesController from './releases.controller';

export const releasesRouter = Router();

releasesRouter.use(authenticate);
releasesRouter.get('/projects/:projectId/releases', asyncHandler(releasesController.list));
releasesRouter.post('/projects/:projectId/releases', asyncHandler(releasesController.create));
releasesRouter.get('/releases/:id', asyncHandler(releasesController.getOne));
releasesRouter.patch('/releases/:id', asyncHandler(releasesController.update));
releasesRouter.delete('/releases/:id', asyncHandler(releasesController.remove));
