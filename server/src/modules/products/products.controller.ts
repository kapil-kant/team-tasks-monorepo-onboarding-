import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createProductSchema, listProductsQuerySchema, updateProductSchema } from './products.schema';
import * as productsService from './products.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listProductsQuerySchema.parse(req.query);
  sendPage(res, await productsService.listProducts(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await productsService.getProduct(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createProductSchema.parse(req.body);
  sendOk(res, await productsService.createProduct(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateProductSchema.parse(req.body);
  sendOk(res, await productsService.updateProduct(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await productsService.deleteProduct(req.params.id));
}
