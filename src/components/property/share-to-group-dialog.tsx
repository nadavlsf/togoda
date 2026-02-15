'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useGroups } from '@/lib/hooks/use-groups';
import { useChatRooms, useSendMessage } from '@/lib/hooks/use-chat';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Users, Check } from 'lucide-react';

interface ShareToGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string | null;
}

export function ShareToGroupDialog({
  open,
  onOpenChange,
  propertyId,
  propertyTitle,
  propertyImage,
}: ShareToGroupDialogProps) {
  const t = useTranslations('property');
  const tg = useTranslations('group');
  const locale = useLocale();
  const router = useRouter();
  const { data: groups, isLoading: groupsLoading } = useGroups();
  const { data: rooms } = useChatRooms();
  const sendMessage = useSendMessage();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sharedIds, setSharedIds] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);

  function toggleGroup(groupId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }

  async function handleShare() {
    if (selectedIds.size === 0) return;
    setSending(true);

    let lastGroupId: string | null = null;

    for (const groupId of selectedIds) {
      const room = rooms?.find((r) => r.group_id === groupId);
      if (!room) continue;

      await sendMessage.mutateAsync({
        room_id: room.id,
        content: propertyTitle,
        message_type: 'property_share',
        metadata: {
          property_id: propertyId,
          property_title: propertyTitle,
          property_image: propertyImage,
        },
      });

      lastGroupId = groupId;
      setSharedIds((prev) => new Set(prev).add(groupId));
    }

    setSending(false);
    onOpenChange(false);
    setSelectedIds(new Set());
    setSharedIds(new Set());

    if (lastGroupId) {
      router.push(`/${locale}/groups/${lastGroupId}`);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('shareToGroup')}</DialogTitle>
        </DialogHeader>
        <div className="max-h-72 overflow-y-auto space-y-1">
          {groupsLoading ? (
            <LoadingSpinner />
          ) : !groups || groups.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {tg('noGroups')}
            </p>
          ) : (
            groups.map((group) => {
              const isSelected = selectedIds.has(group.id);
              const isShared = sharedIds.has(group.id);
              const hasRoom = rooms?.some((r) => r.group_id === group.id);
              return (
                <Button
                  key={group.id}
                  variant={isSelected ? 'secondary' : 'ghost'}
                  className="w-full justify-start gap-2"
                  disabled={!hasRoom || isShared}
                  onClick={() => toggleGroup(group.id)}
                >
                  {isShared ? (
                    <Check className="h-4 w-4 shrink-0 text-green-500" />
                  ) : (
                    <Users className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">{group.name}</span>
                </Button>
              );
            })
          )}
        </div>
        {groups && groups.length > 0 && (
          <Button
            onClick={handleShare}
            disabled={selectedIds.size === 0 || sending}
            className="w-full"
          >
            {t('shareToGroup')} ({selectedIds.size})
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
