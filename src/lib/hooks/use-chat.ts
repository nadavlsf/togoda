'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import type { ChatRoom, Message } from '@/lib/types';

export function useChatRooms() {
  return useQuery({
    queryKey: ['chat-rooms'],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const q = query(
        collection(db, 'chat_rooms'),
        where('member_ids', 'array-contains', user.uid),
        orderBy('last_message_at', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ChatRoom);
    },
  });
}

export function useMessages(roomId: string) {
  return useQuery({
    queryKey: ['messages', roomId],
    queryFn: async () => {
      const q = query(
        collection(db, 'chat_rooms', roomId, 'messages'),
        orderBy('created_at', 'asc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Message);
    },
    enabled: !!roomId,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      room_id: string;
      content: string;
      message_type?: string;
      metadata?: Record<string, unknown>;
    }) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      // Denormalize sender info from auth
      const now = new Date().toISOString();

      const docRef = await addDoc(
        collection(db, 'chat_rooms', input.room_id, 'messages'),
        {
          room_id: input.room_id,
          sender_id: user.uid,
          message_type: input.message_type || 'text',
          content: input.content,
          metadata: input.metadata || null,
          is_edited: false,
          sender_name: user.displayName || null,
          sender_avatar: user.photoURL || null,
          created_at: now,
          updated_at: now,
        }
      );

      // Update last_message_at on the room
      await updateDoc(doc(db, 'chat_rooms', input.room_id), {
        last_message_at: now,
      });

      return { id: docRef.id, room_id: input.room_id } as Message;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['messages', data.room_id] });
      queryClient.invalidateQueries({ queryKey: ['chat-rooms'] });
    },
  });
}
