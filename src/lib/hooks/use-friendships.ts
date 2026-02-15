'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  or,
  and,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import type { Friendship, Profile } from '@/lib/types';

export function useFriends() {
  return useQuery({
    queryKey: ['friends'],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const friendshipsRef = collection(db, 'friendships');
      const q = query(
        friendshipsRef,
        or(
          and(where('sender_id', '==', user.uid), where('status', '==', 'accepted')),
          and(where('receiver_id', '==', user.uid), where('status', '==', 'accepted'))
        )
      );

      const snap = await getDocs(q);
      const friendships = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Friendship);

      const friendIds = friendships.map((f) =>
        f.sender_id === user.uid ? f.receiver_id : f.sender_id
      );

      const profiles: Profile[] = [];
      for (const friendId of friendIds) {
        const profileSnap = await getDoc(doc(db, 'profiles', friendId));
        if (profileSnap.exists()) {
          profiles.push({ id: profileSnap.id, ...profileSnap.data() } as Profile);
        }
      }

      return profiles;
    },
  });
}

export function usePendingRequests() {
  return useQuery({
    queryKey: ['friendRequests'],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const q = query(
        collection(db, 'friendships'),
        where('receiver_id', '==', user.uid),
        where('status', '==', 'pending')
      );

      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Friendship);
    },
  });
}

export function useFriendshipStatus(userId: string) {
  return useQuery({
    queryKey: ['friendshipStatus', userId],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user || !userId) return null;

      const friendshipsRef = collection(db, 'friendships');

      // Check if current user sent a request
      const sentQ = query(
        friendshipsRef,
        where('sender_id', '==', user.uid),
        where('receiver_id', '==', userId)
      );
      const sentSnap = await getDocs(sentQ);
      if (!sentSnap.empty) {
        return { id: sentSnap.docs[0].id, ...sentSnap.docs[0].data() } as Friendship;
      }

      // Check if current user received a request
      const receivedQ = query(
        friendshipsRef,
        where('sender_id', '==', userId),
        where('receiver_id', '==', user.uid)
      );
      const receivedSnap = await getDocs(receivedQ);
      if (!receivedSnap.empty) {
        return { id: receivedSnap.docs[0].id, ...receivedSnap.docs[0].data() } as Friendship;
      }

      return null;
    },
    enabled: !!userId,
  });
}

export function useSendFriendRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (receiverId: string) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const senderSnap = await getDoc(doc(db, 'profiles', user.uid));
      const sender = senderSnap.data();
      const receiverSnap = await getDoc(doc(db, 'profiles', receiverId));
      const receiver = receiverSnap.data();

      const now = new Date().toISOString();
      await addDoc(collection(db, 'friendships'), {
        sender_id: user.uid,
        receiver_id: receiverId,
        status: 'pending',
        sender_name: sender?.display_name || sender?.full_name || null,
        sender_avatar: sender?.avatar_url || null,
        receiver_name: receiver?.display_name || receiver?.full_name || null,
        receiver_avatar: receiver?.avatar_url || null,
        created_at: now,
        updated_at: now,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
      queryClient.invalidateQueries({ queryKey: ['friendshipStatus'] });
    },
  });
}

export function useRespondToRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'accepted' | 'rejected' }) => {
      await updateDoc(doc(db, 'friendships', id), {
        status,
        updated_at: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
      queryClient.invalidateQueries({ queryKey: ['friendshipStatus'] });
    },
  });
}

export function useRemoveFriend() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friendshipId: string) => {
      // Find the friendship doc between current user and the friend
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      // friendshipId here is the friend's user ID - find the friendship doc
      const friendshipsRef = collection(db, 'friendships');

      const sentQ = query(
        friendshipsRef,
        where('sender_id', '==', user.uid),
        where('receiver_id', '==', friendshipId),
        where('status', '==', 'accepted')
      );
      const sentSnap = await getDocs(sentQ);
      if (!sentSnap.empty) {
        await deleteDoc(doc(db, 'friendships', sentSnap.docs[0].id));
        return;
      }

      const receivedQ = query(
        friendshipsRef,
        where('sender_id', '==', friendshipId),
        where('receiver_id', '==', user.uid),
        where('status', '==', 'accepted')
      );
      const receivedSnap = await getDocs(receivedQ);
      if (!receivedSnap.empty) {
        await deleteDoc(doc(db, 'friendships', receivedSnap.docs[0].id));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friendshipStatus'] });
    },
  });
}
