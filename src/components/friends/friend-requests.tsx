'use client';

import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePendingRequests, useRespondToRequest } from '@/lib/hooks/use-friendships';
import { getInitials } from '@/lib/utils';
import { Check, X, Loader2, UserCheck } from 'lucide-react';

export function FriendRequests() {
  const t = useTranslations('friends');
  const { data: requests, isLoading } = usePendingRequests();
  const respondMutation = useRespondToRequest();

  if (isLoading || !requests || requests.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCheck className="h-5 w-5" />
          {t('friendRequests')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {requests.map((request) => (
          <div key={request.id} className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={request.sender_avatar || undefined} />
              <AvatarFallback>
                {getInitials(request.sender_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{request.sender_name}</p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={respondMutation.isPending}
                onClick={() => respondMutation.mutate({ id: request.id, status: 'accepted' })}
              >
                {respondMutation.isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={respondMutation.isPending}
                onClick={() => respondMutation.mutate({ id: request.id, status: 'rejected' })}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
