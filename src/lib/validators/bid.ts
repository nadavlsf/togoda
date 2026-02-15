import { z } from 'zod';

export const bidSchema = z.object({
  property_id: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.string().default('ILS'),
  message: z.string().max(1000).optional(),
});

export const bidResponseSchema = z.object({
  bid_id: z.string().uuid(),
  status: z.enum(['accepted', 'rejected']),
  response_message: z.string().max(1000).optional(),
});

export type BidInput = z.input<typeof bidSchema>;
export type BidResponseInput = z.infer<typeof bidResponseSchema>;
