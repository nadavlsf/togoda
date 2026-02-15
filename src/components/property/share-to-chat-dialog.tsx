'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useChatRooms, useSendMessage } from '@/lib/hooks/use-chat';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { MessageSquare } from 'lucide-react';

interface ShareToChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string | null;
}

export function ShareToChatDialog({
  open,
  onOpenChange,
  propertyId,
  propertyTitle,
  propertyImage,
}: ShareToChatDialogProps) {
  const t = useTranslations('property');
  const { data: rooms, isLoading } = useChatRooms();
  const sendMessage = useSendMessage();
  const [sendingTo, setSendingTo] = useState<string | null>(null);

  function handleSelect(roomId: string) {
    setSendingTo(roomId);
    sendMessage.mutate(
      {
        room_id: roomId,
        content: propertyTitle,
        message_type: 'property_share',
        metadata: {
          property_id: propertyId,
          property_title: propertyTitle,
          property_image: propertyImage,
        },
      },
      {
        onSuccess: () => {
          setSendingTo(null);
          onOpenChange(false);
        },
        onError: () => {
          setSendingTo(null);
        },
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('selectChat')}</DialogTitle>
        </DialogHeader>
        <div className="max-h-72 overflow-y-auto space-y-1">
          {isLoading ? (
            <LoadingSpinner />
          ) : !rooms || rooms.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {t('selectChat')}
            </p>
          ) : (
            rooms.map((room) => (
              <Button
                key={room.id}
                variant="ghost"
                className="w-full justify-start gap-2"
                disabled={sendingTo === room.id}
                onClick={() => handleSelect(room.id)}
              >
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span className="truncate">{room.name || room.id}</span>
              </Button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
