import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createTimeEntrySchema, listTimeEntriesQuerySchema, updateTimeEntrySchema } from './time-entries.schema';
import * as timeEntriesService from './time-entries.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listTimeEntriesQuerySchema.parse(req.query);
  sendPage(res, await timeEntriesService.listTimeEntries(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await timeEntriesService.getTimeEntry(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createTimeEntrySchema.parse(req.body);
  sendOk(res, await timeEntriesService.createTimeEntry(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateTimeEntrySchema.parse(req.body);
  sendOk(res, await timeEntriesService.updateTimeEntry(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await timeEntriesService.deleteTimeEntry(req.params.id, req.user!));
}
