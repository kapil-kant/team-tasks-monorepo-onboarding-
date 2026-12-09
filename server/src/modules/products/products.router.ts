import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as productsController from './products.controller';

export const productsRouter = Router();

productsRouter.use(authenticate);
productsRouter.get('/', asyncHandler(productsController.list));
productsRouter.get('/:id', asyncHandler(productsController.getOne));
productsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(productsController.create));
productsRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(productsController.update));
productsRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(productsController.remove));
