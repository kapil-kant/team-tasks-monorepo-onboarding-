import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as teamsController from './teams.controller';

export const teamsRouter = Router();

teamsRouter.use(authenticate);
teamsRouter.get('/', asyncHandler(teamsController.list));
teamsRouter.get('/:id', asyncHandler(teamsController.getOne));
teamsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(teamsController.create));
teamsRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(teamsController.update));
teamsRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(teamsController.remove));
