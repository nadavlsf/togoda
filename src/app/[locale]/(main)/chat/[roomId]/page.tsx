'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { RoomList } from '@/components/chat/room-list';
import { MessageList } from '@/components/chat/message-list';
import { ChatInput } from '@/components/chat/chat-input';
import { CreateChatDialog } from '@/components/chat/create-dialog';

export default function ChatRoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = use(params);
  const t = useTranslations('chat');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('conversations')}</h1>
        <CreateChatDialog />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 border rounded-lg hidden md:block">
          <RoomList activeRoomId={roomId} />
        </div>
        <div className="md:col-span-2 border rounded-lg flex flex-col h-[calc(100vh-220px)]">
          <MessageList roomId={roomId} />
          <ChatInput roomId={roomId} />
        </div>
      </div>
    </div>
  );
}
