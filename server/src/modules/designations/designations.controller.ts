import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { designationSchema, listDesignationsQuerySchema } from './designations.schema';
import * as designationsService from './designations.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listDesignationsQuerySchema.parse(req.query);
  sendPage(res, await designationsService.listDesignations(query));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = designationSchema.parse(req.body);
  sendOk(res, await designationsService.createDesignation(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = designationSchema.parse(req.body);
  sendOk(res, await designationsService.updateDesignation(req.params.designationId, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await designationsService.deleteDesignation(req.params.designationId));
}
