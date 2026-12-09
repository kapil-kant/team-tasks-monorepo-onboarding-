import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createCategorySchema, listCategoriesQuerySchema, updateCategorySchema } from './categories.schema';
import * as categoriesService from './categories.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listCategoriesQuerySchema.parse(req.query);
  sendPage(res, await categoriesService.listCategories(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await categoriesService.getCategory(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createCategorySchema.parse(req.body);
  sendOk(res, await categoriesService.createCategory(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateCategorySchema.parse(req.body);
  sendOk(res, await categoriesService.updateCategory(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await categoriesService.deleteCategory(req.params.id));
}
