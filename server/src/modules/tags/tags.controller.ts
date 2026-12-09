import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createTagSchema, listTagsQuerySchema, updateTagSchema } from './tags.schema';
import * as tagsService from './tags.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listTagsQuerySchema.parse(req.query);
  sendPage(res, await tagsService.listTags(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await tagsService.getTag(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createTagSchema.parse(req.body);
  sendOk(res, await tagsService.createTag(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateTagSchema.parse(req.body);
  sendOk(res, await tagsService.updateTag(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await tagsService.deleteTag(req.params.id));
}
