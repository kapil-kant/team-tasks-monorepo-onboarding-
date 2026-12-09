import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createSprintSchema, listSprintsQuerySchema, updateSprintSchema } from './sprints.schema';
import * as sprintsService from './sprints.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listSprintsQuerySchema.parse(req.query);
  sendPage(res, await sprintsService.listSprints(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await sprintsService.getSprint(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createSprintSchema.parse(req.body);
  sendOk(res, await sprintsService.createSprint(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateSprintSchema.parse(req.body);
  sendOk(res, await sprintsService.updateSprint(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await sprintsService.deleteSprint(req.params.id, req.user!));
}
