import { z } from 'zod';

export const profileSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  display_name: z.string().min(2).max(50).optional(),
  phone: z.string().max(20).optional(),
  bio: z.string().max(500).optional(),
  preferred_locale: z.enum(['he', 'en']).optional(),
  searchable: z.boolean().optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;
