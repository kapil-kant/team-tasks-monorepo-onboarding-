import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createChecklistItemSchema, listChecklistItemsQuerySchema, updateChecklistItemSchema } from './checklist-items.schema';
import * as checklistItemsService from './checklist-items.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listChecklistItemsQuerySchema.parse(req.query);
  sendPage(res, await checklistItemsService.listChecklistItems(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await checklistItemsService.getChecklistItem(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createChecklistItemSchema.parse(req.body);
  sendOk(res, await checklistItemsService.createChecklistItem(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateChecklistItemSchema.parse(req.body);
  sendOk(res, await checklistItemsService.updateChecklistItem(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await checklistItemsService.deleteChecklistItem(req.params.id, req.user!));
}
