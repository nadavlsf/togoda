'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PropertyMedia } from '@/lib/types';
interface GalleryProps {
  media: PropertyMedia[];
}

export function PropertyGallery({ media }: GalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!media || media.length === 0) return null;

  const sorted = [...media].sort((a, b) => a.sort_order - b.sort_order);
  const current = sorted[currentIndex];

  const goTo = (index: number) => {
    setCurrentIndex((index + sorted.length) % sorted.length);
  };

  const Prev = ChevronLeft;
  const Next = ChevronRight;

  return (
    <>
      <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-muted">
        <Image
          src={current.url}
          alt={current.alt_text || ''}
          fill
          className="object-cover cursor-pointer"
          onClick={() => setLightboxOpen(true)}
          sizes="(max-width: 768px) 100vw, 70vw"
          priority
        />
        {sorted.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm"
              onClick={() => goTo(currentIndex - 1)}
            >
              <Prev className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm"
              onClick={() => goTo(currentIndex + 1)}
            >
              <Next className="h-5 w-5" />
            </Button>
            <div className="absolute bottom-3 start-1/2 -translate-x-1/2 flex gap-1.5">
              {sorted.map((_, i) => (
                <button
                  key={i}
                  className={cn(
                    'h-2 w-2 rounded-full transition-colors',
                    i === currentIndex ? 'bg-white' : 'bg-white/50'
                  )}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {sorted.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
          {sorted.map((item, i) => (
            <button
              key={item.id}
              onClick={() => setCurrentIndex(i)}
              className={cn(
                'relative h-16 w-20 rounded-md overflow-hidden shrink-0 border-2 transition-colors',
                i === currentIndex ? 'border-primary' : 'border-transparent'
              )}
            >
              <Image
                src={item.url}
                alt={item.alt_text || ''}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl p-0 bg-black/95 border-none" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Image gallery</DialogTitle>
          <div className="relative aspect-[16/9]">
            <Image
              src={current.url}
              alt={current.alt_text || ''}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 end-2 text-white hover:bg-white/20"
            onClick={() => setLightboxOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
          {sorted.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
                onClick={() => goTo(currentIndex - 1)}
              >
                <Prev className="h-6 w-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
                onClick={() => goTo(currentIndex + 1)}
              >
                <Next className="h-6 w-6" />
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
