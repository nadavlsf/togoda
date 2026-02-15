'use client';

import { useEffect, useRef } from 'react';
import { useMessages } from '@/lib/hooks/use-chat';
import { useAuth } from '@/lib/hooks/use-auth';
import { useRealtime } from '@/lib/hooks/use-realtime';
import { useQueryClient } from '@tanstack/react-query';
import { MessageBubble } from './message-bubble';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { ScrollArea } from '@/components/ui/scroll-area';

interface MessageListProps {
  roomId: string;
}

export function MessageList({ roomId }: MessageListProps) {
  const { user } = useAuth();
  const { data: messages, isLoading } = useMessages(roomId);
  const queryClient = useQueryClient();
  const bottomRef = useRef<HTMLDivElement>(null);

  useRealtime({
    collectionPath: `chat_rooms/${roomId}/messages`,
    onChange: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', roomId] });
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <ScrollArea className="flex-1 px-4">
      <div className="space-y-4 py-4">
        {messages?.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.sender_id === user?.uid}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
