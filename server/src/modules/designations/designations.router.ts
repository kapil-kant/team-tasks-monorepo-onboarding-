import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as designationsController from './designations.controller';

export const designationsRouter = Router();

designationsRouter.use(authenticate);
designationsRouter.get('/', asyncHandler(designationsController.list));
designationsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(designationsController.create));
designationsRouter.patch('/:designationId', requireRole(Role.ADMIN), asyncHandler(designationsController.update));
designationsRouter.delete('/:designationId', requireRole(Role.ADMIN), asyncHandler(designationsController.remove));
