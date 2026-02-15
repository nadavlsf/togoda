'use client';

import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFriends, useRemoveFriend } from '@/lib/hooks/use-friendships';
import { getInitials } from '@/lib/utils';
import { Users, UserMinus, Loader2 } from 'lucide-react';

export function FriendsList() {
  const t = useTranslations('friends');
  const { data: friends, isLoading } = useFriends();
  const removeMutation = useRemoveFriend();

  if (isLoading) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="h-5 w-5" />
          {t('friends')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!friends || friends.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('noFriends')}</p>
        ) : (
          friends.map((friend) => (
            <div key={friend.id} className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={friend.avatar_url || undefined} />
                <AvatarFallback>
                  {getInitials(friend.display_name || friend.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {friend.display_name || friend.full_name}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                disabled={removeMutation.isPending}
                onClick={() => removeMutation.mutate(friend.id)}
              >
                {removeMutation.isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <UserMinus className="h-4 w-4" />
                )}
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
