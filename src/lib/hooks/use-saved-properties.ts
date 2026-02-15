'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';

export function useSavedProperties() {
  return useQuery({
    queryKey: ['saved-properties'],
    queryFn: async () => {
      const user = auth.currentUser;
      if (!user) return new Set<string>();

      const q = query(
        collection(db, 'saved_properties'),
        where('user_id', '==', user.uid)
      );
      const snap = await getDocs(q);
      const ids = new Set<string>();
      snap.docs.forEach((d) => {
        const data = d.data();
        ids.add(data.property_id);
      });
      return ids;
    },
  });
}

export function useToggleSave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      propertyId,
      isSaved,
    }: {
      propertyId: string;
      isSaved: boolean;
    }) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      if (isSaved) {
        // Remove: find the doc and delete it
        const q = query(
          collection(db, 'saved_properties'),
          where('user_id', '==', user.uid),
          where('property_id', '==', propertyId)
        );
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          await deleteDoc(doc(db, 'saved_properties', d.id));
        }
      } else {
        // Add
        await addDoc(collection(db, 'saved_properties'), {
          user_id: user.uid,
          property_id: propertyId,
          created_at: new Date().toISOString(),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-properties'] });
    },
  });
}
