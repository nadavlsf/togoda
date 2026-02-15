'use client';

import { forwardRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  currency?: string;
  value?: number | string;
  onChange?: (value: number | undefined) => void;
}

function formatWithCommas(value: string | number): string {
  const num = String(value).replace(/,/g, '');
  if (!num || isNaN(Number(num))) return '';
  return Number(num).toLocaleString('en-US');
}

function stripCommas(value: string): string {
  return value.replace(/,/g, '');
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ currency = '₪', onChange, className, value, ...props }, ref) => {
    const [display, setDisplay] = useState(() =>
      value != null && value !== '' ? formatWithCommas(value) : ''
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = stripCommas(e.target.value);
      if (raw === '') {
        setDisplay('');
        onChange?.(undefined);
        return;
      }
      if (!/^\d*$/.test(raw)) return;
      setDisplay(formatWithCommas(raw));
      onChange?.(Number(raw));
    };

    const handleBlur = () => {
      if (display) {
        setDisplay(formatWithCommas(display));
      }
    };

    return (
      <div className="relative">
        <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
          {currency}
        </span>
        <Input
          ref={ref}
          type="text"
          inputMode="numeric"
          className={cn('ps-8', className)}
          value={display}
          onChange={handleChange}
          onBlur={handleBlur}
          {...props}
        />
      </div>
    );
  }
);
CurrencyInput.displayName = 'CurrencyInput';
