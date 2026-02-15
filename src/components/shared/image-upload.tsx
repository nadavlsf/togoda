'use client';

import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ImagePlus, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ImageUploadProps {
  value: { url: string; path: string }[];
  onChange: (files: { url: string; path: string }[]) => void;
  onUpload: (file: File) => Promise<{ url: string; path: string } | null>;
  onRemove?: (path: string) => Promise<boolean>;
  maxFiles?: number;
  accept?: string;
  className?: string;
}

export function ImageUpload({
  value,
  onChange,
  onUpload,
  onRemove,
  maxFiles = 10,
  accept = 'image/*,video/*',
  className,
}: ImageUploadProps) {
  const t = useTranslations('property');
  const [uploading, setUploading] = useState(false);

  const handleFiles = useCallback(
    async (fileList: FileList) => {
      if (value.length >= maxFiles) return;
      setUploading(true);
      const files = Array.from(fileList).slice(0, maxFiles - value.length);
      const results = await Promise.all(files.map((f) => onUpload(f)));
      const successful = results.filter(Boolean) as { url: string; path: string }[];
      onChange([...value, ...successful]);
      setUploading(false);
    },
    [value, maxFiles, onUpload, onChange]
  );

  const handleRemove = async (index: number) => {
    const item = value[index];
    if (onRemove) {
      await onRemove(item.path);
    }
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
          'hover:border-primary/50 hover:bg-primary/5',
          uploading && 'opacity-50 pointer-events-none'
        )}
        onClick={() => {
          const input = document.createElement('input');
          input.type = 'file';
          input.multiple = true;
          input.accept = accept;
          input.onchange = (e) => {
            const files = (e.target as HTMLInputElement).files;
            if (files) handleFiles(files);
          };
          input.click();
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
        }}
      >
        {uploading ? (
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
        ) : (
          <ImagePlus className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
        )}
        <p className="text-sm text-muted-foreground">{t('dragDrop')}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {value.length}/{maxFiles}
        </p>
      </div>
      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {value.map((item, i) => (
            <div key={i} className="relative aspect-square rounded-md overflow-hidden border group">
              <img
                src={item.url}
                alt=""
                className="w-full h-full object-cover"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 end-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemove(i)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
