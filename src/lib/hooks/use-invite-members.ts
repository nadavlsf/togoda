'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  limit,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import type { Profile, InvestmentGroup, GroupMember } from '@/lib/types';

export function useInviteToGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const profileSnap = await getDoc(doc(db, 'profiles', userId));
      const profile = profileSnap.data();

      const now = new Date().toISOString();
      await setDoc(doc(db, 'investment_groups', groupId, 'members', userId), {
        group_id: groupId,
        user_id: userId,
        role: 'member',
        status: 'invited',
        contribution_amount: 0,
        contribution_percentage: 0,
        profile_name: profile?.display_name || profile?.full_name || null,
        profile_avatar: profile?.avatar_url || null,
        profile_email: profile?.email || null,
        joined_at: now,
        updated_at: now,
      });
    },
    onSuccess: (_, { groupId }) => {
      queryClient.invalidateQueries({ queryKey: ['group', groupId] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}

export function usePendingGroupInvites() {
  return useQuery({
    queryKey: ['pendingGroupInvites'],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      // Get all groups, then check membership
      const groupsSnap = await getDocs(collection(db, 'investment_groups'));
      const results: { group: InvestmentGroup; member: GroupMember }[] = [];

      for (const groupDoc of groupsSnap.docs) {
        const memberSnap = await getDoc(
          doc(db, 'investment_groups', groupDoc.id, 'members', user.uid)
        );
        if (memberSnap.exists()) {
          const member = { id: memberSnap.id, ...memberSnap.data() } as GroupMember;
          if (member.status === 'invited') {
            const group = { id: groupDoc.id, ...groupDoc.data() } as InvestmentGroup;
            results.push({ group, member });
          }
        }
      }

      return results;
    },
  });
}

export function useRespondToGroupInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      groupId,
      accept,
    }: {
      groupId: string;
      accept: boolean;
    }) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const memberRef = doc(db, 'investment_groups', groupId, 'members', user.uid);

      if (accept) {
        await updateDoc(memberRef, {
          status: 'active',
          updated_at: new Date().toISOString(),
        });
      } else {
        await deleteDoc(memberRef);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingGroupInvites'] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}

export function useSearchUsers(searchQuery: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return useQuery({
    queryKey: ['searchUsers', debouncedQuery],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user || !debouncedQuery || debouncedQuery.length < 2) return [];

      const profilesRef = collection(db, 'profiles');
      const q = query(
        profilesRef,
        where('searchable', '==', true),
        orderBy('display_name'),
        limit(20)
      );

      const snap = await getDocs(q);
      const profiles = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }) as Profile)
        .filter(
          (p) =>
            p.id !== user.uid &&
            (p.display_name?.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
              p.full_name?.toLowerCase().includes(debouncedQuery.toLowerCase()))
        );

      return profiles;
    },
    enabled: debouncedQuery.length >= 2,
  });
}

export function useSearchByPhone(phones: string[]) {
  return useQuery({
    queryKey: ['searchByPhone', phones],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user || phones.length === 0) return [];

      // Firestore 'in' queries support max 30 items
      const results: Profile[] = [];
      const chunks = [];
      for (let i = 0; i < phones.length; i += 30) {
        chunks.push(phones.slice(i, i + 30));
      }

      for (const chunk of chunks) {
        const q = query(
          collection(db, 'profiles'),
          where('phone', 'in', chunk),
          where('searchable', '==', true)
        );
        const snap = await getDocs(q);
        snap.docs.forEach((d) => {
          const profile = { id: d.id, ...d.data() } as Profile;
          if (profile.id !== user.uid) {
            results.push(profile);
          }
        });
      }

      return results;
    },
    enabled: phones.length > 0,
  });
}
