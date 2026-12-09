import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createFaqSchema, listFaqsQuerySchema, updateFaqSchema } from './faqs.schema';
import * as faqsService from './faqs.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listFaqsQuerySchema.parse(req.query);
  sendPage(res, await faqsService.listFaqs(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await faqsService.getFaq(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createFaqSchema.parse(req.body);
  sendOk(res, await faqsService.createFaq(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateFaqSchema.parse(req.body);
  sendOk(res, await faqsService.updateFaq(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await faqsService.deleteFaq(req.params.id));
}
