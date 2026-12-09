import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as categoriesController from './categories.controller';

export const categoriesRouter = Router();

categoriesRouter.use(authenticate);
categoriesRouter.get('/', asyncHandler(categoriesController.list));
categoriesRouter.get('/:id', asyncHandler(categoriesController.getOne));
categoriesRouter.post('/', requireRole(Role.ADMIN), asyncHandler(categoriesController.create));
categoriesRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(categoriesController.update));
categoriesRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(categoriesController.remove));
