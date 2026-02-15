'use client';

import { useTranslations } from 'next-intl';
import { useFilterStore } from '@/lib/stores/filter-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SlidersHorizontal, X } from 'lucide-react';
import { CurrencyInput } from '@/components/shared/currency-input';
import { useDirection } from '@/lib/hooks/use-direction';

const propertyTypes = [
  'apartment', 'house', 'penthouse', 'land', 'commercial', 'other',
] as const;

export function PropertyFilters() {
  const t = useTranslations('property');
  const { filters, setFilter, resetFilters } = useFilterStore();
  const { isRTL } = useDirection();

  const typeLabels: Record<string, string> = {
    apartment: t('typeApartment'),
    house: t('typeHouse'),
    penthouse: t('typePenthouse'),
    land: t('typeLand'),
    commercial: t('typeCommercial'),
    other: t('typeOther'),
  };

  const filterContent = (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>{t('type')}</Label>
        <Select
          value={filters.property_type || ''}
          onValueChange={(v) => setFilter('property_type', v || undefined)}
        >
          <SelectTrigger>
            <SelectValue placeholder={t('type')} />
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
        <Label>{t('city')}</Label>
        <Input
          value={filters.city || ''}
          onChange={(e) => setFilter('city', e.target.value || undefined)}
          placeholder={t('city')}
        />
      </div>

      <div className="space-y-2">
        <Label>{t('priceRange')}</Label>
        <div className="grid grid-cols-2 gap-2">
          <CurrencyInput
            placeholder="Min"
            value={filters.min_price || ''}
            onChange={(v) => setFilter('min_price', v)}
          />
          <CurrencyInput
            placeholder="Max"
            value={filters.max_price || ''}
            onChange={(v) => setFilter('max_price', v)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          <Label>{t('bedrooms')}</Label>
          <Input
            type="number"
            min={0}
            value={filters.min_bedrooms || ''}
            onChange={(e) => setFilter('min_bedrooms', e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
        <div className="space-y-2">
          <Label>{t('bathrooms')}</Label>
          <Input
            type="number"
            min={0}
            value={filters.min_bathrooms || ''}
            onChange={(e) => setFilter('min_bathrooms', e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>{t('area')}</Label>
        <Input
          type="number"
          min={0}
          value={filters.min_area || ''}
          onChange={(e) => setFilter('min_area', e.target.value ? Number(e.target.value) : undefined)}
          placeholder="Min m²"
        />
      </div>

      <Button variant="outline" className="w-full" onClick={resetFilters}>
        <X className="h-4 w-4 me-2" />
        Reset
      </Button>
    </div>
  );

  return (
    <>
      {/* Desktop filters */}
      <div className="hidden md:block w-64 shrink-0">{filterContent}</div>
      {/* Mobile filters */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" className="md:hidden">
            <SlidersHorizontal className="h-4 w-4 me-2" />
            {t('filters')}
          </Button>
        </SheetTrigger>
        <SheetContent side={isRTL ? 'right' : 'left'}>
          <SheetHeader>
            <SheetTitle>{t('filters')}</SheetTitle>
          </SheetHeader>
          <div className="mt-4">{filterContent}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}
