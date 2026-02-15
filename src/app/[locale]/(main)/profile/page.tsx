'use client';

import { useAuth } from '@/lib/hooks/use-auth';
import { ProfileHeader } from '@/components/profile/profile-header';
import { LoadingSpinner } from '@/components/shared/loading-spinner';

export default function ProfilePage() {
  const { profile, loading } = useAuth();

  if (loading) return <LoadingSpinner />;
  if (!profile) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <ProfileHeader
        profile={profile}
        isOwnProfile
        stats={{ properties: 0, bids: 0, groups: 0 }}
      />
    </div>
  );
}
