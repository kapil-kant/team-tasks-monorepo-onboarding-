import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createProjectDocumentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  url: z.string().trim().min(1, 'Url is required').max(500),
  kind: z.string().trim().max(50).optional(),
});

export const updateProjectDocumentSchema = createProjectDocumentSchema.partial();

export const listProjectDocumentsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type CreateProjectDocumentInput = z.infer<typeof createProjectDocumentSchema>;
export type UpdateProjectDocumentInput = z.infer<typeof updateProjectDocumentSchema>;
export type ListProjectDocumentsQuery = z.infer<typeof listProjectDocumentsQuerySchema>;
