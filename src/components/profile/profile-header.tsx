'use client';

import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { Edit, Calendar, Building2, Gavel, Users } from 'lucide-react';
import { getInitials, formatDate } from '@/lib/utils';
import type { Profile } from '@/lib/types';
import { useDirection } from '@/lib/hooks/use-direction';

interface ProfileHeaderProps {
  profile: Profile;
  isOwnProfile?: boolean;
  stats?: {
    properties: number;
    bids: number;
    groups: number;
  };
}

export function ProfileHeader({ profile, isOwnProfile, stats }: ProfileHeaderProps) {
  const t = useTranslations('profile');
  const { locale } = useDirection();

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <Avatar className="h-20 w-20">
            <AvatarImage src={profile.avatar_url || undefined} />
            <AvatarFallback className="text-2xl">
              {getInitials(profile.display_name || profile.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">
                  {profile.display_name || profile.full_name}
                </h1>
                <p className="text-muted-foreground">{profile.email}</p>
              </div>
              {isOwnProfile && (
                <Link href="/settings">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 me-2" />
                    {t('editProfile')}
                  </Button>
                </Link>
              )}
            </div>
            {profile.bio && (
              <p className="text-sm text-muted-foreground">{profile.bio}</p>
            )}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {t('memberSince')} {formatDate(profile.created_at, locale === 'he' ? 'he-IL' : 'en-IL')}
            </div>
            {stats && (
              <div className="flex gap-6 pt-2">
                <div className="text-center">
                  <p className="text-lg font-bold">{stats.properties}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {t('propertiesListed')}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">{stats.bids}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Gavel className="h-3 w-3" />
                    {t('bidsPlaced')}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">{stats.groups}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {t('groupsMember')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
