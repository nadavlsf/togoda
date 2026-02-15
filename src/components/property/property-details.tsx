'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Bed,
  Bath,
  Maximize,
  Building2,
  Calendar,
  Layers,
  Eye,
  Users,
  Clock,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Property } from '@/lib/types';

interface PropertyDetailsProps {
  property: Property;
}

export function PropertyDetails({ property }: PropertyDetailsProps) {
  const t = useTranslations('property');
  const locale = useLocale();

  const title = locale === 'he' && property.title_he ? property.title_he : property.title;
  const description =
    locale === 'he' && property.description_he
      ? property.description_he
      : property.description;
  const currencyLocale = locale === 'he' ? 'he-IL' : 'en-IL';

  const typeLabels: Record<string, string> = {
    apartment: t('typeApartment'),
    house: t('typeHouse'),
    penthouse: t('typePenthouse'),
    land: t('typeLand'),
    commercial: t('typeCommercial'),
    other: t('typeOther'),
  };

  const details = [
    { icon: Bed, label: t('bedrooms'), value: property.bedrooms },
    { icon: Bath, label: t('bathrooms'), value: property.bathrooms },
    { icon: Maximize, label: t('area'), value: property.area_sqm ? `${property.area_sqm} m²` : null },
    { icon: Layers, label: t('floor'), value: property.floor },
    { icon: Calendar, label: t('yearBuilt'), value: property.year_built },
    { icon: Building2, label: t('type'), value: typeLabels[property.property_type] },
  ].filter((d) => d.value != null);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-start justify-between flex-wrap gap-2">
          <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {typeLabels[property.property_type]}
            </Badge>
            {property.allows_group_bids && (
              <Badge>
                <Users className="h-3 w-3 me-1" />
                {t('allowsGroupBids')}
              </Badge>
            )}
          </div>
        </div>
        <p className="text-3xl font-bold text-primary mt-2">
          {formatCurrency(Number(property.asking_price), property.currency, currencyLocale)}
        </p>
        {property.minimum_bid && (
          <p className="text-sm text-muted-foreground mt-1">
            {t('minimumBid')}: {formatCurrency(Number(property.minimum_bid), property.currency, currencyLocale)}
          </p>
        )}
      </div>

      <Separator />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {details.map((detail, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <detail.icon className="h-5 w-5 text-muted-foreground shrink-0" />
            <div>
              <p className="text-muted-foreground">{detail.label}</p>
              <p className="font-medium">{detail.value}</p>
            </div>
          </div>
        ))}
      </div>

      {description && (
        <>
          <Separator />
          <div>
            <h2 className="text-lg font-semibold mb-2">{t('description')}</h2>
            <p className="text-muted-foreground whitespace-pre-wrap">{description}</p>
          </div>
        </>
      )}

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Eye className="h-3 w-3" />
          {property.view_count} {t('views')}
        </span>
        {property.auction_end_date && (
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {t('auctionEnds')}: {formatDate(property.auction_end_date, currencyLocale)}
          </span>
        )}
      </div>
    </div>
  );
}
