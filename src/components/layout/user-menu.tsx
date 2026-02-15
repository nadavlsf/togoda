'use client';

import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/hooks/use-auth';
import { signOut as serverSignOut } from '@/lib/actions/auth';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { Link } from '@/i18n/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, Settings, LogOut, Building2, Upload } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import { useDirection } from '@/lib/hooks/use-direction';

export function UserMenu() {
  const t = useTranslations('nav');
  const { user, profile } = useAuth();
  const { isRTL } = useDirection();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login">
          <span className="text-sm font-medium hover:text-primary cursor-pointer">
            {t('login')}
          </span>
        </Link>
      </div>
    );
  }

  return (
    <DropdownMenu dir={isRTL ? 'rtl' : 'ltr'}>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={profile?.avatar_url || undefined} />
            <AvatarFallback>
              {getInitials(profile?.display_name || profile?.full_name)}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={isRTL ? 'start' : 'end'} className="w-56">
        <div className="px-2 py-1.5">
          <p className="text-sm font-medium">{profile?.display_name || profile?.full_name}</p>
          <p className="text-xs text-muted-foreground">{profile?.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile" className="cursor-pointer">
            <User className="h-4 w-4 me-2" />
            {t('profile')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/my-properties" className="cursor-pointer">
            <Building2 className="h-4 w-4 me-2" />
            {t('myProperties')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/properties/upload" className="cursor-pointer">
            <Upload className="h-4 w-4 me-2" />
            Upload Property
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings" className="cursor-pointer">
            <Settings className="h-4 w-4 me-2" />
            {t('settings')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={async () => { await firebaseSignOut(auth); await serverSignOut(); }} className="cursor-pointer text-destructive">
          <LogOut className="h-4 w-4 me-2" />
          {t('logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
