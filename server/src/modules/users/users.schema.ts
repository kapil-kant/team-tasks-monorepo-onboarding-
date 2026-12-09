import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const listUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

export const updateUserOrganizationSchema = z.object({
  departmentId: z.string().uuid().nullable(),
  designationId: z.string().uuid().nullable(),
});

export type UpdateUserOrganizationInput = z.infer<typeof updateUserOrganizationSchema>;
