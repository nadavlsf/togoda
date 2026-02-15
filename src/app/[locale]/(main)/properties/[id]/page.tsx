'use client';

import { use } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useProperty } from '@/lib/hooks/use-properties';
import { useAuth } from '@/lib/hooks/use-auth';
import { PropertyGallery } from '@/components/property/gallery';
import { PropertyDetails } from '@/components/property/property-details';
import { ShareButton } from '@/components/property/share-button';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { Gavel, MessageCircle, Pencil } from 'lucide-react';

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations('property');
  const locale = useLocale();
  const { user } = useAuth();
  const { data: property, isLoading } = useProperty(id);

  if (isLoading) return <LoadingSpinner />;
  if (!property) return <div className="text-center py-12">{t('noProperties')}</div>;

  const title = locale === 'he' && property.title_he ? property.title_he : property.title;
  const isOwner = user?.uid === property.owner_id;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PropertyGallery media={property.media} />

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1">
          <PropertyDetails property={property} />
        </div>
        <div className="w-full md:w-72 space-y-3">
          {isOwner ? (
            <Link href={`/my-properties/${id}`} className="block">
              <Button className="w-full" size="lg">
                <Pencil className="h-5 w-5 me-2" />
                {t('editProperty')}
              </Button>
            </Link>
          ) : (
            <>
              <Link href={`/properties/${id}/bid`} className="block">
                <Button className="w-full" size="lg">
                  <Gavel className="h-5 w-5 me-2" />
                  {t('placeBid')}
                </Button>
              </Link>
              <Button variant="outline" className="w-full" size="lg">
                <MessageCircle className="h-5 w-5 me-2" />
                {t('contactOwner')}
              </Button>
            </>
          )}
          <ShareButton propertyId={id} title={title} image={property.media[0]?.url} />
        </div>
      </div>
    </div>
  );
}
