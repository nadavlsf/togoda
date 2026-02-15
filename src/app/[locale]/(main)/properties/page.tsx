'use client';

import { useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useInfiniteProperties } from '@/lib/hooks/use-properties';
import { useSavedProperties, useToggleSave } from '@/lib/hooks/use-saved-properties';
import { useFilterStore } from '@/lib/stores/filter-store';
import { PropertyCard } from '@/components/property/property-card';
import { PropertyFilters } from '@/components/property/property-filters';
import { SearchBar } from '@/components/property/search-bar';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Building2, Loader2 } from 'lucide-react';

export default function PropertiesPage() {
  const t = useTranslations('property');
  const filters = useFilterStore((s) => s.filters);
  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteProperties(filters);

  const { data: savedIds } = useSavedProperties();
  const toggleSave = useToggleSave();

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, fetchNextPage]);

  const properties = data?.pages.flatMap((p) => p.properties) ?? [];

  function handleSave(propertyId: string) {
    const isSaved = savedIds?.has(propertyId) ?? false;
    toggleSave.mutate({ propertyId, isSaved });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('browseProperties')}</h1>
      </div>
      <SearchBar />
      <div className="flex gap-6">
        <PropertyFilters />
        <div className="flex-1">
          {isLoading ? (
            <LoadingSpinner />
          ) : properties.length === 0 ? (
            <EmptyState
              icon={Building2}
              title={t('noProperties')}
              description={t('createFirst')}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onSave={handleSave}
                    isSaved={savedIds?.has(property.id)}
                  />
                ))}
              </div>
              {/* Sentinel for infinite scroll */}
              <div ref={sentinelRef} className="h-1" />
              {isFetchingNextPage && (
                <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">{t('loadingMore')}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
