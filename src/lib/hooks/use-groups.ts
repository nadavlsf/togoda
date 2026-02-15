'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  orderBy,
  getDocs,
  doc,
  getDoc,
  addDoc,
  setDoc,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import type { InvestmentGroup, GroupMember, Property, GroupWithMembers } from '@/lib/types';

export function useGroups() {
  return useQuery({
    queryKey: ['groups'],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      // Get all groups, then filter by membership client-side
      const groupsSnap = await getDocs(
        query(collection(db, 'investment_groups'), orderBy('created_at', 'desc'))
      );
      const groups: GroupWithMembers[] = [];

      for (const groupDoc of groupsSnap.docs) {
        const group = { id: groupDoc.id, ...groupDoc.data() } as InvestmentGroup;
        const membersSnap = await getDocs(
          collection(db, 'investment_groups', groupDoc.id, 'members')
        );
        const members = membersSnap.docs.map(
          (m) => ({ id: m.id, ...m.data() }) as GroupMember
        );

        // Only include groups where user is a member
        const isMember = members.some((m) => m.user_id === user.uid);
        if (!isMember) continue;

        let target_property: Property | null = null;
        if (group.target_property_id) {
          const propSnap = await getDoc(doc(db, 'properties', group.target_property_id));
          if (propSnap.exists()) {
            target_property = { id: propSnap.id, ...propSnap.data() } as Property;
          }
        }

        groups.push({
          ...group,
          group_members: members.map((m) => ({
            ...m,
            profile: {
              id: m.user_id,
              full_name: m.profile_name,
              display_name: m.profile_name,
              avatar_url: m.profile_avatar,
              email: m.profile_email || '',
            } as never,
          })),
          target_property,
        });
      }

      return groups;
    },
  });
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: ['group', id],
    queryFn: async () => {
      const groupSnap = await getDoc(doc(db, 'investment_groups', id));
      if (!groupSnap.exists()) throw new Error('Group not found');
      const group = { id: groupSnap.id, ...groupSnap.data() } as InvestmentGroup;

      const membersSnap = await getDocs(
        collection(db, 'investment_groups', id, 'members')
      );
      const members = membersSnap.docs.map(
        (m) => ({ id: m.id, ...m.data() }) as GroupMember
      );

      let target_property: Property | null = null;
      if (group.target_property_id) {
        const propSnap = await getDoc(doc(db, 'properties', group.target_property_id));
        if (propSnap.exists()) {
          target_property = { id: propSnap.id, ...propSnap.data() } as Property;
        }
      }

      return {
        ...group,
        group_members: members.map((m) => ({
          ...m,
          profile: {
            id: m.user_id,
            full_name: m.profile_name,
            display_name: m.profile_name,
            avatar_url: m.profile_avatar,
            email: m.profile_email || '',
          } as never,
        })),
        target_property,
      } as GroupWithMembers;
    },
    enabled: !!id,
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      name: string;
      description?: string;
      target_property_id?: string;
      target_amount?: number;
      max_members?: number;
    }) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const now = new Date().toISOString();
      const docRef = await addDoc(collection(db, 'investment_groups'), {
        ...input,
        created_by: user.uid,
        status: 'forming',
        max_members: input.max_members || 10,
        target_amount: input.target_amount || null,
        target_property_id: input.target_property_id || null,
        description: input.description || null,
        created_at: now,
        updated_at: now,
      });

      // Add creator as admin member
      const profileSnap = await getDoc(doc(db, 'profiles', user.uid));
      const profile = profileSnap.data();

      await setDoc(doc(db, 'investment_groups', docRef.id, 'members', user.uid), {
        group_id: docRef.id,
        user_id: user.uid,
        role: 'admin',
        status: 'active',
        contribution_amount: 0,
        contribution_percentage: 0,
        profile_name: profile?.display_name || profile?.full_name || null,
        profile_avatar: profile?.avatar_url || null,
        profile_email: profile?.email || null,
        joined_at: now,
        updated_at: now,
      });

      return { id: docRef.id, ...input } as InvestmentGroup;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}
