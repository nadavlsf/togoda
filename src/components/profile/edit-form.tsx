'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { profileSchema, type ProfileInput } from '@/lib/validators/profile';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/lib/hooks/use-auth';
import { useMediaUpload } from '@/lib/hooks/use-media-upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { Camera, Loader2, Save } from 'lucide-react';
import { getInitials } from '@/lib/utils';

export function ProfileEditForm() {
  const t = useTranslations('profile');
  const tSettings = useTranslations('settings');
  const tAuth = useTranslations('auth');
  const { profile, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { upload, uploading, progress } = useMediaUpload('profile-avatars');

  useEffect(() => {
    if (profile?.avatar_url) {
      setAvatarUrl(profile.avatar_url);
    }
  }, [profile?.avatar_url]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name || '',
      display_name: profile?.display_name || '',
      phone: profile?.phone || '',
      bio: profile?.bio || '',
      preferred_locale: (profile?.preferred_locale as 'he' | 'en') || 'he',
      searchable: profile?.searchable !== false,
    },
  });

  const onSubmit = async (data: ProfileInput) => {
    if (!profile) return;
    setSaving(true);

    await updateDoc(doc(db, 'profiles', profile.id), {
      ...data,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    });

    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('editProfile')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <Avatar className="size-24">
                {avatarUrl ? (
                  <AvatarImage src={avatarUrl} alt={profile?.display_name || ''} />
                ) : null}
                <AvatarFallback className="text-2xl">
                  {getInitials(profile?.display_name || profile?.full_name)}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 end-0 flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Camera className="size-4" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file || !profile) return;
                  const result = await upload(file, 'avatars');
                  if (result) {
                    setAvatarUrl(result.url);
                    await updateDoc(doc(db, 'profiles', profile.id), {
                      avatar_url: result.url,
                      updated_at: new Date().toISOString(),
                    });
                    await refreshProfile();
                  }
                  e.target.value = '';
                }}
              />
            </div>
            {uploading && (
              <p className="text-sm text-muted-foreground">
                {t('uploadingPhoto')} {progress}%
              </p>
            )}
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="text-sm text-primary hover:underline disabled:opacity-50"
            >
              {t('changePhoto')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{tAuth('fullName')}</Label>
              <Input {...register('full_name')} />
              {errors.full_name && (
                <p className="text-sm text-destructive">{errors.full_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>{tAuth('displayName')}</Label>
              <Input {...register('display_name')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('phone')}</Label>
            <Input {...register('phone')} type="tel" />
          </div>

          <div className="space-y-2">
            <Label>{t('bio')}</Label>
            <Textarea {...register('bio')} rows={3} />
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              id="searchable"
              checked={watch('searchable') !== false}
              onCheckedChange={(checked) => setValue('searchable', checked === true)}
            />
            <div className="space-y-0.5">
              <Label htmlFor="searchable">{t('searchable')}</Label>
              <p className="text-xs text-muted-foreground">{t('searchableDesc')}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{tSettings('language')}</Label>
            <Select
              value={watch('preferred_locale') || 'he'}
              onValueChange={(v) => setValue('preferred_locale', v as 'he' | 'en')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="he">{tSettings('hebrew')}</SelectItem>
                <SelectItem value="en">{tSettings('english')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin me-2" />
            ) : (
              <Save className="h-4 w-4 me-2" />
            )}
            {saved ? '✓ Saved' : t('editProfile')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
