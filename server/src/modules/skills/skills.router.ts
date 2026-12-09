import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as skillsController from './skills.controller';

export const skillsRouter = Router();

skillsRouter.use(authenticate);
skillsRouter.get('/', asyncHandler(skillsController.list));
skillsRouter.get('/:id', asyncHandler(skillsController.getOne));
skillsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(skillsController.create));
skillsRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(skillsController.update));
skillsRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(skillsController.remove));
