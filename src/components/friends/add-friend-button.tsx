'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useFriendshipStatus, useSendFriendRequest } from '@/lib/hooks/use-friendships';
import { UserPlus, Clock, UserCheck, Loader2 } from 'lucide-react';

interface AddFriendButtonProps {
  userId: string;
}

export function AddFriendButton({ userId }: AddFriendButtonProps) {
  const t = useTranslations('friends');
  const { data: friendship, isLoading } = useFriendshipStatus(userId);
  const sendRequest = useSendFriendRequest();

  if (isLoading) return null;

  if (friendship?.status === 'accepted') {
    return (
      <Button variant="secondary" size="sm" disabled>
        <UserCheck className="h-4 w-4 me-1" />
        {t('friends')}
      </Button>
    );
  }

  if (friendship?.status === 'pending') {
    return (
      <Button variant="outline" size="sm" disabled>
        <Clock className="h-4 w-4 me-1" />
        {t('pending')}
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      disabled={sendRequest.isPending}
      onClick={() => sendRequest.mutate(userId)}
    >
      {sendRequest.isPending ? (
        <Loader2 className="h-3 w-3 animate-spin me-1" />
      ) : (
        <UserPlus className="h-4 w-4 me-1" />
      )}
      {t('addFriend')}
    </Button>
  );
}
