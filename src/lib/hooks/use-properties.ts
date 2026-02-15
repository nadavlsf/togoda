'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  limit,
  startAfter,
  type DocumentSnapshot,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import { useAuth } from '@/lib/hooks/use-auth';
import type { Property, PropertyFilters } from '@/lib/types';

export function useProperties(filters: PropertyFilters = {}) {
  return useQuery({
    queryKey: ['properties', filters],
    queryFn: async () => {
      await auth.authStateReady();

      const constraints: Parameters<typeof query>[1][] = [
        where('status', '==', 'active'),
      ];

      if (filters.property_type) {
        constraints.push(where('property_type', '==', filters.property_type));
      }
      if (filters.min_price) {
        constraints.push(where('asking_price', '>=', filters.min_price));
      }
      if (filters.max_price) {
        constraints.push(where('asking_price', '<=', filters.max_price));
      }
      if (filters.allows_group_bids !== undefined) {
        constraints.push(where('allows_group_bids', '==', filters.allows_group_bids));
      }

      // Default sort
      switch (filters.sort_by) {
        case 'price_asc':
          constraints.push(orderBy('asking_price', 'asc'));
          break;
        case 'price_desc':
          constraints.push(orderBy('asking_price', 'desc'));
          break;
        case 'oldest':
          constraints.push(orderBy('created_at', 'asc'));
          break;
        case 'popular':
          constraints.push(orderBy('view_count', 'desc'));
          break;
        default:
          constraints.push(orderBy('created_at', 'desc'));
      }

      const q = query(collection(db, 'properties'), ...constraints);
      const snap = await getDocs(q);
      let results = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Property);

      // Client-side filters for text search & range fields not indexed
      if (filters.search) {
        const s = filters.search.toLowerCase();
        results = results.filter(
          (p) =>
            p.title?.toLowerCase().includes(s) ||
            p.title_he?.toLowerCase().includes(s) ||
            p.city?.toLowerCase().includes(s)
        );
      }
      if (filters.city) {
        const c = filters.city.toLowerCase();
        results = results.filter((p) => p.city?.toLowerCase().includes(c));
      }
      if (filters.min_bedrooms) {
        results = results.filter((p) => (p.bedrooms ?? 0) >= filters.min_bedrooms!);
      }
      if (filters.min_bathrooms) {
        results = results.filter((p) => (p.bathrooms ?? 0) >= filters.min_bathrooms!);
      }
      if (filters.min_area) {
        results = results.filter((p) => (p.area_sqm ?? 0) >= filters.min_area!);
      }

      return results;
    },
  });
}

const PAGE_SIZE = 12;

export function useInfiniteProperties(filters: PropertyFilters = {}) {
  return useInfiniteQuery({
    queryKey: ['properties', 'infinite', filters],
    queryFn: async ({ pageParam }: { pageParam: DocumentSnapshot | null }) => {
      await auth.authStateReady();

      const constraints: Parameters<typeof query>[1][] = [
        where('status', '==', 'active'),
      ];

      if (filters.property_type) {
        constraints.push(where('property_type', '==', filters.property_type));
      }
      if (filters.min_price) {
        constraints.push(where('asking_price', '>=', filters.min_price));
      }
      if (filters.max_price) {
        constraints.push(where('asking_price', '<=', filters.max_price));
      }
      if (filters.allows_group_bids !== undefined) {
        constraints.push(where('allows_group_bids', '==', filters.allows_group_bids));
      }

      switch (filters.sort_by) {
        case 'price_asc':
          constraints.push(orderBy('asking_price', 'asc'));
          break;
        case 'price_desc':
          constraints.push(orderBy('asking_price', 'desc'));
          break;
        case 'oldest':
          constraints.push(orderBy('created_at', 'asc'));
          break;
        case 'popular':
          constraints.push(orderBy('view_count', 'desc'));
          break;
        default:
          constraints.push(orderBy('created_at', 'desc'));
      }

      constraints.push(limit(PAGE_SIZE));
      if (pageParam) {
        constraints.push(startAfter(pageParam));
      }

      const q = query(collection(db, 'properties'), ...constraints);
      const snap = await getDocs(q);
      let results = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Property);

      // Client-side filters
      if (filters.search) {
        const s = filters.search.toLowerCase();
        results = results.filter(
          (p) =>
            p.title?.toLowerCase().includes(s) ||
            p.title_he?.toLowerCase().includes(s) ||
            p.city?.toLowerCase().includes(s)
        );
      }
      if (filters.city) {
        const c = filters.city.toLowerCase();
        results = results.filter((p) => p.city?.toLowerCase().includes(c));
      }
      if (filters.min_bedrooms) {
        results = results.filter((p) => (p.bedrooms ?? 0) >= filters.min_bedrooms!);
      }
      if (filters.min_bathrooms) {
        results = results.filter((p) => (p.bathrooms ?? 0) >= filters.min_bathrooms!);
      }
      if (filters.min_area) {
        results = results.filter((p) => (p.area_sqm ?? 0) >= filters.min_area!);
      }

      const lastDoc = snap.docs[snap.docs.length - 1] ?? null;
      return { properties: results, lastDoc };
    },
    initialPageParam: null as DocumentSnapshot | null,
    getNextPageParam: (lastPage) => lastPage.lastDoc ?? undefined,
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const snap = await getDoc(doc(db, 'properties', id));
      if (!snap.exists()) throw new Error('Property not found');
      return { id: snap.id, ...snap.data() } as Property;
    },
    enabled: !!id,
  });
}

export function useMyProperties() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-properties', user?.uid],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');

      const q = query(
        collection(db, 'properties'),
        where('owner_id', '==', user.uid),
        orderBy('created_at', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Property);
    },
    enabled: !!user,
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Record<string, unknown>) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      const docRef = await addDoc(collection(db, 'properties'), {
        ...input,
        owner_id: user.uid,
        owner_name: user.displayName || null,
        owner_avatar: user.photoURL || null,
        media: [],
        view_count: 0,
        status: 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      return { id: docRef.id, ...input } as Property;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['my-properties'] });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      await updateDoc(doc(db, 'properties', id), {
        ...data,
        updated_at: new Date().toISOString(),
      });

      return { id, ...data } as Property;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['my-properties'] });
      queryClient.invalidateQueries({ queryKey: ['property', variables.id] });
    },
  });
}
