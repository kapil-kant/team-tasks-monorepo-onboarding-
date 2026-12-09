import { VendorStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createVendorSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  contactEmail: z.string().trim().max(200).optional(),
  website: z.string().trim().max(200).optional(),
  status: z.nativeEnum(VendorStatus).optional(),
});

export const updateVendorSchema = createVendorSchema.partial();

export const listVendorsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(VendorStatus).optional(),
});

export type CreateVendorInput = z.infer<typeof createVendorSchema>;
export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;
export type ListVendorsQuery = z.infer<typeof listVendorsQuerySchema>;
