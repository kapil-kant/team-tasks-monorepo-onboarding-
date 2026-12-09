import { ProductLifecycle } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  sku: z.string().trim().max(50).optional(),
  priceCents: z.number().int().min(0).max(100000000).optional(),
  lifecycle: z.nativeEnum(ProductLifecycle).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const listProductsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  lifecycle: z.nativeEnum(ProductLifecycle).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
