'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { usePendingGroupInvites, useRespondToGroupInvite } from '@/lib/hooks/use-invite-members';
import { Check, X, Loader2 } from 'lucide-react';

export function PendingInvites() {
  const t = useTranslations('group');
  const { data: invites, isLoading } = usePendingGroupInvites();
  const respondMutation = useRespondToGroupInvite();

  if (isLoading || !invites || invites.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">{t('pendingInvites')}</h3>
      {invites.map(({ group, member }) => (
        <Card key={group.id}>
          <CardContent className="flex items-center justify-between py-3 px-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{group.name}</p>
              {group.description && (
                <p className="text-xs text-muted-foreground truncate">{group.description}</p>
              )}
            </div>
            <div className="flex gap-2 ms-3 shrink-0">
              <Button
                size="sm"
                disabled={respondMutation.isPending}
                onClick={() => respondMutation.mutate({ groupId: group.id, accept: true })}
              >
                {respondMutation.isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 me-1" />
                )}
                {t('acceptInvite')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={respondMutation.isPending}
                onClick={() => respondMutation.mutate({ groupId: group.id, accept: false })}
              >
                <X className="h-4 w-4 me-1" />
                {t('declineInvite')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
