import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as projectsController from './projects.controller';

export const projectsRouter = Router();

projectsRouter.use(authenticate);
projectsRouter.get('/', asyncHandler(projectsController.list));
projectsRouter.get('/:id', asyncHandler(projectsController.getOne));
projectsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(projectsController.create));
