import { Router } from 'express';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import { authenticate } from '../../common/middleware/auth';
import * as authController from './auth.controller';

export const authRouter = Router();

authRouter.post('/register', asyncHandler(authController.register));
authRouter.post('/login', asyncHandler(authController.login));
authRouter.get('/me', authenticate, asyncHandler(authController.me));
