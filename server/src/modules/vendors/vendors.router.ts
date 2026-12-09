import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as vendorsController from './vendors.controller';

export const vendorsRouter = Router();

vendorsRouter.use(authenticate);
vendorsRouter.get('/', asyncHandler(vendorsController.list));
vendorsRouter.get('/:id', asyncHandler(vendorsController.getOne));
vendorsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(vendorsController.create));
vendorsRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(vendorsController.update));
vendorsRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(vendorsController.remove));
