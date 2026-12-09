import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as departmentsController from './departments.controller';

export const departmentsRouter = Router();

departmentsRouter.use(authenticate);
departmentsRouter.get('/', asyncHandler(departmentsController.list));
departmentsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(departmentsController.create));
departmentsRouter.patch('/:departmentId', requireRole(Role.ADMIN), asyncHandler(departmentsController.rename));
departmentsRouter.delete('/:departmentId', requireRole(Role.ADMIN), asyncHandler(departmentsController.remove));
