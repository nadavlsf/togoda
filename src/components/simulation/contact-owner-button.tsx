'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/lib/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useDirection } from '@/lib/hooks/use-direction';

interface ContactOwnerButtonProps {
  propertyId: string;
  ownerId: string;
  groupId?: string;
}

export function ContactOwnerButton({ propertyId, ownerId, groupId }: ContactOwnerButtonProps) {
  const t = useTranslations('simulation');
  const { user } = useAuth();
  const { locale } = useDirection();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleContact = async () => {
    if (!user) return;
    setLoading(true);

    const roomType = groupId ? 'group_owner' : 'property_owner';
    const memberIds = [user.uid];
    if (ownerId !== user.uid) {
      memberIds.push(ownerId);
    }

    const roomRef = await addDoc(collection(db, 'chat_rooms'), {
      room_type: roomType,
      property_id: propertyId,
      group_id: groupId || null,
      created_by: user.uid,
      member_ids: memberIds,
      last_message_at: null,
      name: null,
      created_at: new Date().toISOString(),
    });

    router.push(`/${locale}/chat/${roomRef.id}`);
    setLoading(false);
  };

  return (
    <Button onClick={handleContact} disabled={loading || !user} variant="outline" className="w-full">
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin me-2" />
      ) : (
        <MessageCircle className="h-4 w-4 me-2" />
      )}
      {t('contactOwner')}
    </Button>
  );
}
