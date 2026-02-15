'use client';

import { use, useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { ProfileHeader } from '@/components/profile/profile-header';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import type { Profile } from '@/lib/types';

export default function UserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const snap = await getDoc(doc(db, 'profiles', userId));
      setProfile(snap.exists() ? ({ id: snap.id, ...snap.data() } as Profile) : null);
      setLoading(false);
    };
    fetchProfile();
  }, [userId]);

  if (loading) return <LoadingSpinner />;
  if (!profile) return <div className="text-center py-12">User not found</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <ProfileHeader profile={profile} />
    </div>
  );
}
