import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { addTaskLabelSchema, createLabelSchema, listLabelsQuerySchema } from './labels.schema';
import * as labelsService from './labels.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listLabelsQuerySchema.parse(req.query);
  sendPage(res, await labelsService.listLabels(query));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createLabelSchema.parse(req.body);
  sendOk(res, await labelsService.createLabel(input), 201);
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await labelsService.deleteLabel(req.params.labelId));
}

export async function addToTask(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = addTaskLabelSchema.parse(req.body);
  sendOk(res, await labelsService.addLabelToTask(req.params.taskId, input.labelId));
}

export async function removeFromTask(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await labelsService.removeLabelFromTask(req.params.taskId, req.params.labelId));
}
