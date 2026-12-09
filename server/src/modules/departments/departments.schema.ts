import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const departmentNameSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
});

export const listDepartmentsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type DepartmentNameInput = z.infer<typeof departmentNameSchema>;
export type ListDepartmentsQuery = z.infer<typeof listDepartmentsQuerySchema>;
