'use client';

import { useTranslations } from 'next-intl';
import { useMyProperties } from '@/lib/hooks/use-properties';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Plus, Building2, Edit, Eye, Gavel } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function MyPropertiesPage() {
  const t = useTranslations('property');
  const { data: properties, isLoading, error } = useMyProperties();

  const statusColors: Record<string, string> = {
    draft: 'bg-yellow-100 text-yellow-800',
    active: 'bg-green-100 text-green-800',
    under_negotiation: 'bg-blue-100 text-blue-800',
    sold: 'bg-purple-100 text-purple-800',
    expired: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('myListings')}</h1>
        <Link href="/properties/upload">
          <Button>
            <Plus className="h-4 w-4 me-2" />
            {t('uploadProperty')}
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm whitespace-pre-wrap">
          {error instanceof Error ? error.message : 'An error occurred'}
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner />
      ) : !properties || properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={t('noProperties')}
          description={t('createFirst')}
          action={
            <Link href="/properties/upload">
              <Button>
                <Plus className="h-4 w-4 me-2" />
                {t('uploadProperty')}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {properties.map((property) => (
            <Card key={property.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-md bg-muted flex items-center justify-center overflow-hidden shrink-0">
                    {property.media?.[0] ? (
                      <img
                        src={property.media[0].url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2 className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-medium">{property.title}</h3>
                    <p className="text-sm text-primary font-semibold">
                      {formatCurrency(Number(property.asking_price))}
                    </p>
                    <Badge className={statusColors[property.status] || ''}>
                      {property.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/properties/${property.id}`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/my-properties/${property.id}`}>
                    <Button variant="ghost" size="icon">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/my-properties/${property.id}/bids`}>
                    <Button variant="ghost" size="icon">
                      <Gavel className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
