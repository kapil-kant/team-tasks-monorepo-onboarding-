import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createProjectDocumentSchema, listProjectDocumentsQuerySchema, updateProjectDocumentSchema } from './documents.schema';
import * as documentsService from './documents.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listProjectDocumentsQuerySchema.parse(req.query);
  sendPage(res, await documentsService.listProjectDocuments(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await documentsService.getProjectDocument(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createProjectDocumentSchema.parse(req.body);
  sendOk(res, await documentsService.createProjectDocument(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateProjectDocumentSchema.parse(req.body);
  sendOk(res, await documentsService.updateProjectDocument(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await documentsService.deleteProjectDocument(req.params.id, req.user!));
}
