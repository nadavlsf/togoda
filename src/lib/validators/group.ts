import { z } from 'zod';

export const groupSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(1000).optional(),
  target_property_id: z.string().uuid().optional(),
  target_amount: z.number().positive().optional(),
  max_members: z.number().int().min(2).max(50).default(10),
});

export const contributionSchema = z.object({
  group_id: z.string().uuid(),
  amount: z.number().positive(),
});

export const groupOfferSchema = z.object({
  group_id: z.string().uuid(),
  property_id: z.string().uuid(),
  total_amount: z.number().positive(),
});

export type GroupInput = z.input<typeof groupSchema>;
export type ContributionInput = z.infer<typeof contributionSchema>;
export type GroupOfferInput = z.infer<typeof groupOfferSchema>;
