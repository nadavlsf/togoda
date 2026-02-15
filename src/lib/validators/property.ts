import { z } from 'zod';

export const propertySchema = z.object({
  title: z.string().min(3).max(200),
  title_he: z.string().max(200).optional(),
  description: z.string().max(5000).optional(),
  description_he: z.string().max(5000).optional(),
  property_type: z.enum(['apartment', 'house', 'penthouse', 'land', 'commercial', 'other']),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default('Israel'),
  asking_price: z.number().positive(),
  currency: z.string().default('ILS'),
  minimum_bid: z.number().positive().optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().int().min(0).optional(),
  area_sqm: z.number().positive().optional(),
  floor: z.number().int().optional(),
  year_built: z.number().int().optional(),
  auction_end_date: z.string().optional(),
  allows_group_bids: z.boolean().default(true),
});

export type PropertyInput = z.input<typeof propertySchema>;
