'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { propertySchema, type PropertyInput } from '@/lib/validators/property';
import { useCreateProperty } from '@/lib/hooks/use-properties';
import { useMediaUpload } from '@/lib/hooks/use-media-upload';
import { useQueryClient } from '@tanstack/react-query';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from '@/components/shared/image-upload';
import { CurrencyInput } from '@/components/shared/currency-input';
import { Loader2 } from 'lucide-react';

const propertyTypes = ['apartment', 'house', 'penthouse', 'land', 'commercial', 'other'] as const;

export function PropertyUploadForm() {
  const t = useTranslations('property');
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const createProperty = useCreateProperty();
  const { upload, remove } = useMediaUpload('property-media');
  const [mediaFiles, setMediaFiles] = useState<{ url: string; path: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const typeLabels: Record<string, string> = {
    apartment: t('typeApartment'),
    house: t('typeHouse'),
    penthouse: t('typePenthouse'),
    land: t('typeLand'),
    commercial: t('typeCommercial'),
    other: t('typeOther'),
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PropertyInput>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      property_type: 'apartment',
      country: 'Israel',
      currency: 'ILS',
      allows_group_bids: true,
    },
  });

  const onSubmit = async (data: PropertyInput) => {
    setError(null);
    try {
      const property = await createProperty.mutateAsync(data as Record<string, unknown>);

      // Embed media array directly in property doc and activate
      const mediaArray = mediaFiles.map((file, index) => ({
        id: `${property.id}_${index}`,
        media_type: file.url.match(/\.(mp4|mov|avi|webm)$/i) ? 'video' : 'image',
        url: file.url,
        storage_path: file.path,
        alt_text: null,
        sort_order: index,
        is_cover: index === 0,
      }));

      await updateDoc(doc(db, 'properties', property.id), {
        media: mediaArray,
        status: 'active',
        updated_at: new Date().toISOString(),
      });

      // Invalidate after status is set to active (not before)
      await queryClient.invalidateQueries({ queryKey: ['properties'] });
      await queryClient.invalidateQueries({ queryKey: ['my-properties'] });

      router.push(`/${locale}/properties/${property.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-3xl">
      {error && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('propertyDetails')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('title')} (English)</Label>
              <Input {...register('title')} />
              {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>{t('title')} (עברית)</Label>
              <Input {...register('title_he')} dir="rtl" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('description')} (English)</Label>
              <Textarea {...register('description')} rows={4} />
            </div>
            <div className="space-y-2">
              <Label>{t('description')} (עברית)</Label>
              <Textarea {...register('description_he')} rows={4} dir="rtl" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>{t('type')}</Label>
              <Select
                value={watch('property_type')}
                onValueChange={(v) => setValue('property_type', v as PropertyInput['property_type'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {typeLabels[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('askingPrice')}</Label>
              <CurrencyInput
                value={watch('asking_price') || ''}
                onChange={(v) => setValue('asking_price', v || 0)}
              />
              {errors.asking_price && <p className="text-sm text-destructive">{errors.asking_price.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>{t('minimumBid')}</Label>
              <CurrencyInput
                value={watch('minimum_bid') || ''}
                onChange={(v) => setValue('minimum_bid', v)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>{t('bedrooms')}</Label>
              <Input type="number" min={0} {...register('bedrooms', { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>{t('bathrooms')}</Label>
              <Input type="number" min={0} {...register('bathrooms', { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>{t('area')}</Label>
              <Input type="number" min={0} {...register('area_sqm', { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>{t('floor')}</Label>
              <Input type="number" {...register('floor', { valueAsNumber: true })} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>{t('address')}</Label>
              <Input {...register('address')} />
            </div>
            <div className="space-y-2">
              <Label>{t('city')}</Label>
              <Input {...register('city')} />
            </div>
            <div className="space-y-2">
              <Label>{t('yearBuilt')}</Label>
              <Input type="number" {...register('year_built', { valueAsNumber: true })} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('auctionEnds')}</Label>
            <Input type="datetime-local" {...register('auction_end_date')} />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="allows_group_bids"
              {...register('allows_group_bids')}
              className="h-4 w-4 rounded border-input"
            />
            <Label htmlFor="allows_group_bids">{t('allowsGroupBids')}</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('uploadPhotos')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUpload
            value={mediaFiles}
            onChange={setMediaFiles}
            onUpload={(file) => upload(file, 'temp')}
            onRemove={remove}
            maxFiles={20}
          />
        </CardContent>
      </Card>

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin me-2" />}
        {t('uploadProperty')}
      </Button>
    </form>
  );
}
