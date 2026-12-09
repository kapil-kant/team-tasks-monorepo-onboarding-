import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as usersController from './users.controller';

export const usersRouter = Router();

usersRouter.use(authenticate);
usersRouter.get('/directory', asyncHandler(usersController.directory));
usersRouter.get('/', requireRole(Role.ADMIN), asyncHandler(usersController.list));
usersRouter.patch('/:userId/organization', requireRole(Role.ADMIN), asyncHandler(usersController.updateOrganization));
