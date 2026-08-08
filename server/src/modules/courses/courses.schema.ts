import { z } from 'zod';

export const courseQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().max(100).optional(),
  status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
});

export const courseIdSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid course ID'),
});

export type CourseQuery = z.infer<typeof courseQuerySchema>;
