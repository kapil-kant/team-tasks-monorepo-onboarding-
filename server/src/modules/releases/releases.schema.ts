import { ReleaseStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createReleaseSchema = z.object({
  version: z.string().trim().min(1, 'Version is required').max(50),
  notes: z.string().trim().max(2000).optional(),
  status: z.nativeEnum(ReleaseStatus).optional(),
  releasedOn: z.coerce.date().optional(),
});

export const updateReleaseSchema = createReleaseSchema.partial();

export const listReleasesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(ReleaseStatus).optional(),
});

export type CreateReleaseInput = z.infer<typeof createReleaseSchema>;
export type UpdateReleaseInput = z.infer<typeof updateReleaseSchema>;
export type ListReleasesQuery = z.infer<typeof listReleasesQuerySchema>;
