import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const listUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
