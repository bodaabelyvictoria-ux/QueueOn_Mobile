import { z } from 'zod';

export const ratingSchema = z.object({
  request_id: z.string().uuid(),
  provider_id: z.string().uuid(),
  stars: z.coerce.number().int().min(1).max(5),
  comment: z.string().optional(),
});

export type RatingInput = z.infer<typeof ratingSchema>;
