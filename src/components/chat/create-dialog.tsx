'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  addDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/lib/hooks/use-auth';
import { useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Loader2, Search } from 'lucide-react';
import { useDirection } from '@/lib/hooks/use-direction';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import type { Profile } from '@/lib/types';

export function CreateChatDialog() {
  const t = useTranslations('chat');
  const { user } = useAuth();
  const { locale } = useDirection();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const searchUsers = async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);

    // Firestore prefix search on display_name
    const q = query(
      collection(db, 'profiles'),
      where('display_name', '>=', searchQuery),
      where('display_name', '<=', searchQuery + '\uf8ff'),
      limit(10)
    );
    const snap = await getDocs(q);
    const profiles = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as Profile)
      .filter((p) => p.id !== user?.uid);

    setResults(profiles);
    setLoading(false);
  };

  const createRoom = async (otherUserId: string) => {
    if (!user) return;
    setCreating(true);

    const memberIds = [user.uid, otherUserId];
    const roomRef = await addDoc(collection(db, 'chat_rooms'), {
      room_type: 'direct',
      created_by: user.uid,
      member_ids: memberIds,
      property_id: null,
      group_id: null,
      name: null,
      last_message_at: null,
      created_at: new Date().toISOString(),
    });

    queryClient.invalidateQueries({ queryKey: ['chat-rooms'] });
    setOpen(false);
    setCreating(false);
    router.push(`/${locale}/chat/${roomRef.id}`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 me-2" />
          {t('newChat')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('createRoom')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                searchUsers(e.target.value);
              }}
              placeholder={t('searchUsers')}
              className="ps-9"
            />
          </div>
          {loading && (
            <div className="flex justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          )}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {results.map((profile) => (
              <button
                key={profile.id}
                onClick={() => createRoom(profile.id)}
                disabled={creating}
                className="flex items-center gap-3 w-full p-2 rounded-md hover:bg-accent transition-colors text-start"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={profile.avatar_url || undefined} />
                  <AvatarFallback>
                    {getInitials(profile.display_name || profile.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">
                    {profile.display_name || profile.full_name}
                  </p>
                  <p className="text-xs text-muted-foreground">{profile.email}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
