'use client';

import { useTranslations } from 'next-intl';
import { RoomList } from '@/components/chat/room-list';
import { CreateChatDialog } from '@/components/chat/create-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { MessageCircle } from 'lucide-react';

export default function ChatPage() {
  const t = useTranslations('chat');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('conversations')}</h1>
        <CreateChatDialog />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 border rounded-lg">
          <RoomList />
        </div>
        <div className="md:col-span-2 border rounded-lg flex items-center justify-center min-h-[400px]">
          <EmptyState
            icon={MessageCircle}
            title={t('noMessages')}
            description={t('startChat')}
          />
        </div>
      </div>
    </div>
  );
}
