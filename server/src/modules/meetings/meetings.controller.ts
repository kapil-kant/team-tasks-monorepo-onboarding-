import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createMeetingSchema, listMeetingsQuerySchema, updateMeetingSchema } from './meetings.schema';
import * as meetingsService from './meetings.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listMeetingsQuerySchema.parse(req.query);
  sendPage(res, await meetingsService.listMeetings(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await meetingsService.getMeeting(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createMeetingSchema.parse(req.body);
  sendOk(res, await meetingsService.createMeeting(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateMeetingSchema.parse(req.body);
  sendOk(res, await meetingsService.updateMeeting(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await meetingsService.deleteMeeting(req.params.id, req.user!));
}
