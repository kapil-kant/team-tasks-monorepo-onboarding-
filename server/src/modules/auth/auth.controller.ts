import { Response } from 'express';
import { sendOk } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { loginSchema, registerSchema } from './auth.schema';
import * as authService from './auth.service';

export async function register(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = registerSchema.parse(req.body);
  sendOk(res, await authService.register(input), 201);
}

export async function login(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = loginSchema.parse(req.body);
  sendOk(res, await authService.login(input));
}

export async function me(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await authService.getCurrentUser(req.user!.userId));
}
