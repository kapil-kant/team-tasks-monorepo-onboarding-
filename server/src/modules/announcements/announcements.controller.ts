import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import {
  createAnnouncementSchema,
  listAnnouncementsQuerySchema,
  setPinnedAnnouncementSchema,
  updateAnnouncementSchema,
} from './announcements.schema';
import * as announcementsService from './announcements.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listAnnouncementsQuerySchema.parse(req.query);
  sendPage(res, await announcementsService.listAnnouncements(query, req.user!));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await announcementsService.getAnnouncement(req.params.id, req.user!));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createAnnouncementSchema.parse(req.body);
  sendOk(res, await announcementsService.createAnnouncement(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateAnnouncementSchema.parse(req.body);
  sendOk(res, await announcementsService.updateAnnouncement(req.params.id, input));
}

export async function setPinned(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = setPinnedAnnouncementSchema.parse(req.body);
  sendOk(res, await announcementsService.setAnnouncementPinned(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await announcementsService.deleteAnnouncement(req.params.id));
}
