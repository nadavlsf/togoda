'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Share2, Link2, MessageCircle, Mail, Check, Users } from 'lucide-react';
import { generateShareUrl } from '@/lib/utils';
import { useDirection } from '@/lib/hooks/use-direction';
import { ShareToGroupDialog } from '@/components/property/share-to-group-dialog';

interface ShareButtonProps {
  propertyId: string;
  title: string;
  image?: string | null;
}

export function ShareButton({ propertyId, title, image }: ShareButtonProps) {
  const t = useTranslations('property');
  const { isRTL } = useDirection();
  const [copied, setCopied] = useState(false);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);

  const url = generateShareUrl(propertyId);

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`, '_blank');
  };

  const shareEmail = () => {
    window.open(`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`, '_blank');
  };

  const nativeShare = async () => {
    if (navigator.share) {
      await navigator.share({ title, url });
    }
  };

  return (
    <>
      <DropdownMenu dir={isRTL ? 'rtl' : 'ltr'}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4 me-2" />
            {t('share')}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={copyLink}>
            {copied ? <Check className="h-4 w-4 me-2" /> : <Link2 className="h-4 w-4 me-2" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareWhatsApp}>
            <MessageCircle className="h-4 w-4 me-2" />
            WhatsApp
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareEmail}>
            <Mail className="h-4 w-4 me-2" />
            Email
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setGroupDialogOpen(true)}>
            <Users className="h-4 w-4 me-2" />
            {t('shareToGroup')}
          </DropdownMenuItem>
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <DropdownMenuItem onClick={nativeShare}>
              <Share2 className="h-4 w-4 me-2" />
              Share...
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ShareToGroupDialog
        open={groupDialogOpen}
        onOpenChange={setGroupDialogOpen}
        propertyId={propertyId}
        propertyTitle={title}
        propertyImage={image ?? null}
      />
    </>
  );
}
