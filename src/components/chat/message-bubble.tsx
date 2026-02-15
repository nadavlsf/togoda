'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { getInitials, formatRelativeTime } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { useDirection } from '@/lib/hooks/use-direction';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const { locale } = useDirection();

  if (message.message_type === 'system') {
    return (
      <div className="flex justify-center py-2">
        <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn('flex gap-2 max-w-[80%]', isOwn ? 'ms-auto flex-row-reverse' : '')}
    >
      {!isOwn && (
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarImage src={message.sender_avatar || undefined} />
          <AvatarFallback className="text-xs">
            {getInitials(message.sender_name)}
          </AvatarFallback>
        </Avatar>
      )}
      <div>
        {!isOwn && (
          <p className="text-xs text-muted-foreground mb-1">
            {message.sender_name}
          </p>
        )}
        <div
          className={cn(
            'rounded-2xl px-4 py-2 text-sm',
            isOwn
              ? 'bg-primary text-primary-foreground rounded-ee-sm'
              : 'bg-muted rounded-es-sm'
          )}
        >
          {message.message_type === 'image' && message.metadata ? (
            <img
              src={(message.metadata as Record<string, string>).url || message.content}
              alt=""
              className="rounded-lg max-w-xs"
            />
          ) : message.message_type === 'property_share' && message.metadata ? (
            <div className="bg-background/10 rounded-lg p-2">
              <p className="font-medium">{(message.metadata as Record<string, string>).title}</p>
              <p className="text-xs opacity-75">{message.content}</p>
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{message.content}</p>
          )}
        </div>
        <p className={cn('text-[10px] text-muted-foreground mt-1', isOwn && 'text-end')}>
          {formatRelativeTime(message.created_at, locale === 'he' ? 'he-IL' : 'en-IL')}
        </p>
      </div>
    </div>
  );
}
