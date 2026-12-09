import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as locationsController from './locations.controller';

export const locationsRouter = Router();

locationsRouter.use(authenticate);
locationsRouter.get('/', asyncHandler(locationsController.list));
locationsRouter.get('/:id', asyncHandler(locationsController.getOne));
locationsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(locationsController.create));
locationsRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(locationsController.update));
locationsRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(locationsController.remove));
