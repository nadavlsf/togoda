import { z } from 'zod';

export const messageSchema = z.object({
  room_id: z.string().uuid(),
  content: z.string().min(1).max(5000),
  message_type: z.enum(['text', 'image', 'property_share', 'system']).default('text'),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const createRoomSchema = z.object({
  name: z.string().max(100).optional(),
  room_type: z.enum(['direct', 'group', 'property_owner', 'group_owner']),
  property_id: z.string().uuid().optional(),
  group_id: z.string().uuid().optional(),
  member_ids: z.array(z.string().uuid()).min(1),
});

export type MessageInput = z.infer<typeof messageSchema>;
export type CreateRoomInput = z.infer<typeof createRoomSchema>;
