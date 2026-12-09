import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import {
  completeSprintSchema,
  createSprintSchema,
  listSprintsQuerySchema,
  listSprintTasksQuerySchema,
  updateSprintSchema,
} from './sprints.schema';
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

export async function start(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await sprintsService.startSprint(req.params.id, req.user!));
}

export async function complete(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = completeSprintSchema.parse(req.body);
  sendOk(res, await sprintsService.completeSprint(req.params.id, req.user!, input));
}

export async function listTasks(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listSprintTasksQuerySchema.parse(req.query);
  sendPage(res, await sprintsService.listSprintTasks(req.params.id, query));
}

export async function progress(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await sprintsService.getSprintProgress(req.params.id));
}
