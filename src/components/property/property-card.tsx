'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import useEmblaCarousel from 'embla-carousel-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Heart,
  Bed,
  Bath,
  Maximize,
  MapPin,
  Users,
  Share2,
  Play,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { ShareToChatDialog } from '@/components/property/share-to-chat-dialog';
import type { Property } from '@/lib/types';

interface PropertyCardProps {
  property: Property;
  onSave?: (id: string) => void;
  isSaved?: boolean;
}

function CarouselDots({
  count,
  selected,
}: {
  count: number;
  selected: number;
}) {
  if (count <= 1) return null;
  return (
    <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1 z-10">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`block h-1.5 rounded-full transition-all ${
            i === selected ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
          }`}
        />
      ))}
    </div>
  );
}

export function PropertyCard({ property, onSave, isSaved }: PropertyCardProps) {
  const t = useTranslations('property');
  const locale = useLocale();
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedSlide, setSelectedSlide] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedSlide(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    onSelect();
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      emblaApi?.scrollPrev();
    },
    [emblaApi]
  );

  const scrollNext = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      emblaApi?.scrollNext();
    },
    [emblaApi]
  );

  const media = property.media ?? [];
  const title =
    locale === 'he' && property.title_he ? property.title_he : property.title;
  const currencyLocale = locale === 'he' ? 'he-IL' : 'en-IL';
  const coverImage = media.find((m) => m.is_cover) || media[0];

  const auctionEndsDate = property.auction_end_date
    ? new Date(property.auction_end_date)
    : null;
  const auctionActive = auctionEndsDate && auctionEndsDate > new Date();

  return (
    <>
      <Card className="overflow-hidden group hover:shadow-lg transition-shadow">
        {/* Carousel / Media area */}
        <div className="relative aspect-[4/3] overflow-hidden">
          {media.length > 0 ? (
            <div ref={emblaRef} className="overflow-hidden h-full">
              <div className="flex h-full">
                {media.map((m) => (
                  <div
                    key={m.id}
                    className="relative flex-[0_0_100%] min-w-0 h-full"
                  >
                    {m.media_type === 'video' ? (
                      <div className="relative w-full h-full bg-black flex items-center justify-center">
                        <video
                          src={m.url}
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="bg-black/50 rounded-full p-3">
                            <Play className="h-6 w-6 text-white fill-white" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Image
                        src={m.url}
                        alt={m.alt_text || title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <MapPin className="h-12 w-12 text-muted-foreground" />
            </div>
          )}

          {/* Dot indicators */}
          <CarouselDots count={media.length} selected={selectedSlide} />

          {/* Arrow nav (visible on hover, desktop) */}
          {media.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute start-1 top-1/2 -translate-y-1/2 h-8 w-8 bg-background/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity z-10"
                onClick={scrollPrev}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8 bg-background/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity z-10"
                onClick={scrollNext}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Save / heart button — top-start */}
          {onSave && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 start-2 h-8 w-8 bg-background/80 backdrop-blur-sm hover:bg-background z-10"
              onClick={(e) => {
                e.preventDefault();
                onSave(property.id);
              }}
            >
              <Heart
                className={`h-4 w-4 ${
                  isSaved ? 'fill-destructive text-destructive' : ''
                }`}
              />
            </Button>
          )}

          {/* Share-to-chat button — top-end */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 end-2 h-8 w-8 bg-background/80 backdrop-blur-sm hover:bg-background z-10"
            onClick={(e) => {
              e.preventDefault();
              setShareOpen(true);
            }}
          >
            <Share2 className="h-4 w-4" />
          </Button>

          {/* Badges row */}
          <div className="absolute bottom-6 start-2 flex gap-1 z-10">
            {property.allows_group_bids && (
              <Badge
                variant="secondary"
                className="bg-background/80 backdrop-blur-sm"
              >
                <Users className="h-3 w-3 me-1" />
                {t('allowsGroupBids')}
              </Badge>
            )}
            {auctionActive && (
              <Badge
                variant="secondary"
                className="bg-background/80 backdrop-blur-sm"
              >
                {t('auctionEnds')}:{' '}
                {auctionEndsDate.toLocaleDateString(
                  locale === 'he' ? 'he-IL' : 'en-US'
                )}
              </Badge>
            )}
          </div>
        </div>

        {/* Card content */}
        <Link href={`/properties/${property.id}`}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-lg line-clamp-1">{title}</h3>
            </div>
            <p className="text-xl font-bold text-primary mb-2">
              {formatCurrency(
                Number(property.asking_price),
                property.currency,
                currencyLocale
              )}
            </p>
            {property.city && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                <MapPin className="h-3 w-3" />
                {property.city}
                {property.address ? `, ${property.address}` : ''}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {property.bedrooms != null && (
                <span className="flex items-center gap-1">
                  <Bed className="h-4 w-4" />
                  {property.bedrooms}
                </span>
              )}
              {property.bathrooms != null && (
                <span className="flex items-center gap-1">
                  <Bath className="h-4 w-4" />
                  {property.bathrooms}
                </span>
              )}
              {property.area_sqm != null && (
                <span className="flex items-center gap-1">
                  <Maximize className="h-4 w-4" />
                  {property.area_sqm} m²
                </span>
              )}
            </div>
          </CardContent>
        </Link>
      </Card>

      <ShareToChatDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        propertyId={property.id}
        propertyTitle={title}
        propertyImage={coverImage?.url ?? null}
      />
    </>
  );
}
