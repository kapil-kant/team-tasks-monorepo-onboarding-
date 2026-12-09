import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as tagsController from './tags.controller';

export const tagsRouter = Router();

tagsRouter.use(authenticate);
tagsRouter.get('/', asyncHandler(tagsController.list));
tagsRouter.get('/:id', asyncHandler(tagsController.getOne));
tagsRouter.post('/', asyncHandler(tagsController.create));
tagsRouter.patch('/:id', asyncHandler(tagsController.update));
tagsRouter.delete('/:id', asyncHandler(tagsController.remove));
