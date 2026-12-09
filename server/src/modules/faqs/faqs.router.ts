import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as faqsController from './faqs.controller';

export const faqsRouter = Router();

faqsRouter.use(authenticate);
faqsRouter.get('/', asyncHandler(faqsController.list));
faqsRouter.get('/:id', asyncHandler(faqsController.getOne));
faqsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(faqsController.create));
faqsRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(faqsController.update));
faqsRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(faqsController.remove));
