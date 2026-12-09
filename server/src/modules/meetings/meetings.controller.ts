import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import {
  createMeetingSchema,
  inviteAttendeeSchema,
  listMeetingsQuerySchema,
  listMyMeetingsQuerySchema,
  rsvpSchema,
  updateMeetingSchema,
} from './meetings.schema';
import * as meetingsService from './meetings.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listMeetingsQuerySchema.parse(req.query);
  sendPage(res, await meetingsService.listMeetings(req.params.projectId, query));
}

export async function listMine(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listMyMeetingsQuerySchema.parse(req.query);
  sendPage(res, await meetingsService.listMyMeetings(req.user!.userId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await meetingsService.getMeetingDetail(req.params.id));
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

export async function invite(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = inviteAttendeeSchema.parse(req.body);
  sendOk(res, await meetingsService.inviteAttendee(req.params.id, req.user!, input), 201);
}

export async function removeAttendee(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await meetingsService.removeAttendee(req.params.id, req.user!, req.params.userId));
}

export async function rsvp(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = rsvpSchema.parse(req.body);
  sendOk(res, await meetingsService.rsvp(req.params.id, req.user!, input));
}
