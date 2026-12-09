import { Router } from 'express';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as projectsController from './projects.controller';

export const projectsRouter = Router();

projectsRouter.get('/', asyncHandler(projectsController.list));
projectsRouter.get('/:id', asyncHandler(projectsController.getOne));
projectsRouter.post('/', asyncHandler(projectsController.create));
