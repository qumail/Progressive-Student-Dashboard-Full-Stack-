import { z } from 'zod';

export const createActivitySchema = z.object({
  lessonId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid lesson ID'),
  timeSpent: z.number().min(1, 'Time spent must be at least 1 minute'),
});

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
