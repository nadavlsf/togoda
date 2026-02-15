'use client';

import { useTranslations } from 'next-intl';
import { useChatRooms } from '@/lib/hooks/use-chat';
import { useAuth } from '@/lib/hooks/use-auth';
import { Link } from '@/i18n/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { MessageCircle, Users, Building2 } from 'lucide-react';
import { formatRelativeTime, getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { ChatRoom } from '@/lib/types';
import { useDirection } from '@/lib/hooks/use-direction';

interface RoomListProps {
  activeRoomId?: string;
}

export function RoomList({ activeRoomId }: RoomListProps) {
  const t = useTranslations('chat');
  const { user } = useAuth();
  const { locale } = useDirection();
  const { data: rooms, isLoading } = useChatRooms();

  const getRoomDisplayInfo = (room: ChatRoom) => {
    if (room.name) return { name: room.name };
    return { name: room.name || t('groupChat') };
  };

  if (isLoading) return <LoadingSpinner />;

  if (!rooms || rooms.length === 0) {
    return (
      <EmptyState
        icon={MessageCircle}
        title={t('noConversations')}
        description={t('startChat')}
      />
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-200px)]">
      <div className="space-y-1 p-2">
        {rooms.map((room) => {
          const info = getRoomDisplayInfo(room);
          const isActive = room.id === activeRoomId;

          return (
            <Link key={room.id} href={`/chat/${room.id}`}>
              <div
                className={cn(
                  'flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors',
                  'hover:bg-accent',
                  isActive && 'bg-accent'
                )}
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {room.room_type === 'group' ? (
                      <Users className="h-4 w-4" />
                    ) : room.room_type === 'property_owner' || room.room_type === 'group_owner' ? (
                      <Building2 className="h-4 w-4" />
                    ) : (
                      getInitials(info.name)
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{info.name}</p>
                  {room.last_message_at && (
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeTime(room.last_message_at, locale === 'he' ? 'he-IL' : 'en-IL')}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </ScrollArea>
  );
}
