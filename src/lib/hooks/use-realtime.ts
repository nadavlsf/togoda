'use client';

import { useEffect } from 'react';
import {
  collection,
  query,
  onSnapshot,
  type QueryConstraint,
  type DocumentData,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

interface UseRealtimeOptions<T> {
  collectionPath: string;
  constraints?: QueryConstraint[];
  onAdd?: (item: T) => void;
  onModify?: (item: T) => void;
  onRemove?: (item: T) => void;
  onChange?: () => void;
  enabled?: boolean;
}

export function useRealtime<T extends DocumentData = DocumentData>({
  collectionPath,
  constraints = [],
  onAdd,
  onModify,
  onRemove,
  onChange,
  enabled = true,
}: UseRealtimeOptions<T>) {
  useEffect(() => {
    if (!enabled) return;

    const parts = collectionPath.split('/');
    // Firestore collection() requires odd number of segments
    const colRef = parts.length === 1
      ? collection(db, parts[0])
      : parts.length === 3
        ? collection(db, parts[0], parts[1], parts[2])
        : collection(db, parts[0], ...parts.slice(1));
    const q = constraints.length ? query(colRef, ...constraints) : query(colRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let changed = false;
      snapshot.docChanges().forEach((change) => {
        const data = { id: change.doc.id, ...change.doc.data() } as unknown as T;
        if (change.type === 'added' && onAdd) {
          onAdd(data);
          changed = true;
        }
        if (change.type === 'modified' && onModify) {
          onModify(data);
          changed = true;
        }
        if (change.type === 'removed' && onRemove) {
          onRemove(data);
          changed = true;
        }
      });
      if (changed && onChange) {
        onChange();
      }
    });

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionPath, enabled]);
}
