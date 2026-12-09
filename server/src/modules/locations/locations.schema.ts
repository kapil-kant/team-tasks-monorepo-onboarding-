import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createLocationSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  city: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  capacity: z.number().int().min(0).max(100000).optional(),
});

export const updateLocationSchema = createLocationSchema.partial();

export const listLocationsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateLocationInput = z.infer<typeof createLocationSchema>;
export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;
export type ListLocationsQuery = z.infer<typeof listLocationsQuerySchema>;
