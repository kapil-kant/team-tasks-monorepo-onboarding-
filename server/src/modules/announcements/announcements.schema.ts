import { AnnouncementStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  body: z.string().trim().min(1, 'Body is required').max(2000),
  status: z.nativeEnum(AnnouncementStatus).optional(),
  publishAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date().optional(),
});

export const updateAnnouncementSchema = createAnnouncementSchema.partial();

export const setPinnedAnnouncementSchema = z.object({
  pinned: z.boolean(),
});

export const listAnnouncementsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(AnnouncementStatus).optional(),
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;
export type ListAnnouncementsQuery = z.infer<typeof listAnnouncementsQuerySchema>;
export type SetPinnedAnnouncementInput = z.infer<typeof setPinnedAnnouncementSchema>;
