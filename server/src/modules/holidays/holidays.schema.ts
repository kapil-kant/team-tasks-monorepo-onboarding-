import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination';

export const createHolidaySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  date: z.coerce.date(),
});

export const listHolidaysQuerySchema = paginationQuerySchema.extend({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});

export type CreateHolidayInput = z.infer<typeof createHolidaySchema>;
export type ListHolidaysQuery = z.infer<typeof listHolidaysQuerySchema>;
