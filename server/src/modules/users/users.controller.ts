import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { directoryQuerySchema, listUsersQuerySchema, updateUserOrganizationSchema } from './users.schema';
import * as usersService from './users.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listUsersQuerySchema.parse(req.query);
  sendPage(res, await usersService.listUsers(query));
}

export async function directory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = directoryQuerySchema.parse(req.query);
  sendPage(res, await usersService.listUserDirectory(query));
}

export async function updateOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateUserOrganizationSchema.parse(req.body);
  sendOk(res, await usersService.updateUserOrganization(req.params.userId, input));
}
