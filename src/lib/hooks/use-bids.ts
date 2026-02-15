'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  addDoc,
  updateDoc,
  getDoc,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import type { Bid } from '@/lib/types';

export function useBids(propertyId: string) {
  return useQuery({
    queryKey: ['bids', propertyId],
    queryFn: async () => {
      const q = query(
        collection(db, 'bids'),
        where('property_id', '==', propertyId),
        orderBy('created_at', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Bid);
    },
    enabled: !!propertyId,
  });
}

export function useMyBids() {
  return useQuery({
    queryKey: ['my-bids'],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const q = query(
        collection(db, 'bids'),
        where('bidder_id', '==', user.uid),
        orderBy('created_at', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Bid);
    },
  });
}

export function usePlaceBid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      property_id: string;
      amount: number;
      currency?: string;
      message?: string;
    }) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      // Denormalize bidder info
      const profileSnap = await getDoc(doc(db, 'profiles', user.uid));
      const profile = profileSnap.data();

      const docRef = await addDoc(collection(db, 'bids'), {
        ...input,
        bidder_id: user.uid,
        bid_type: 'individual',
        currency: input.currency || 'ILS',
        status: 'pending',
        response_message: null,
        expires_at: null,
        group_id: null,
        message: input.message || null,
        bidder_name: profile?.display_name || profile?.full_name || null,
        bidder_avatar: profile?.avatar_url || null,
        property_title: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      return { id: docRef.id, property_id: input.property_id } as Bid;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bids', data.property_id] });
      queryClient.invalidateQueries({ queryKey: ['my-bids'] });
    },
  });
}

export function useRespondToBid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      bid_id: string;
      status: 'accepted' | 'rejected';
      response_message?: string;
    }) => {
      const bidRef = doc(db, 'bids', input.bid_id);
      await updateDoc(bidRef, {
        status: input.status,
        response_message: input.response_message || null,
        updated_at: new Date().toISOString(),
      });

      const snap = await getDoc(bidRef);
      return { id: snap.id, ...snap.data() } as Bid;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bids', data.property_id] });
    },
  });
}
