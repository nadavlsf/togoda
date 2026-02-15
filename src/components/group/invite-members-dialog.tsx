'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Search, Contact, Loader2, MessageSquare } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import { useInviteToGroup, useSearchUsers, useSearchByPhone } from '@/lib/hooks/use-invite-members';
import { useFriends } from '@/lib/hooks/use-friendships';
import type { GroupMember, Profile } from '@/lib/types';

interface RawContact {
  name: string;
  phone: string;
}

interface InviteMembersDialogProps {
  groupId: string;
  members: GroupMember[];
}

export function InviteMembersDialog({ groupId, members }: InviteMembersDialogProps) {
  const t = useTranslations('group');
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [rawContacts, setRawContacts] = useState<RawContact[]>([]);
  const contactPhones = rawContacts.map((c) => c.phone);

  const { data: searchResults, isLoading: searching } = useSearchUsers(search);
  const { data: friends, isLoading: loadingFriends } = useFriends();
  const { data: contactMatches, isLoading: searchingContacts } = useSearchByPhone(contactPhones);
  const inviteMutation = useInviteToGroup();

  const memberUserIds = new Set(members.map((m) => m.user_id));

  function getMemberStatus(userId: string): 'active' | 'invited' | null {
    const member = members.find((m) => m.user_id === userId);
    if (!member) return null;
    return member.status as 'active' | 'invited';
  }

  const matchedPhones = new Set(
    (contactMatches ?? []).map((p) => p.phone).filter(Boolean)
  );
  const unmatchedContacts = rawContacts.filter((c) => !matchedPhones.has(c.phone));

  function handleSmsInvite(phone: string) {
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || 'https://togoda.app'}/invite?group=${groupId}`;
    const body = t('smsInviteBody', { link: inviteLink });
    const smsUrl = `sms:${phone}?body=${encodeURIComponent(body)}`;
    window.open(smsUrl, '_self');
  }

  async function handlePickContacts() {
    try {
      if (!('contacts' in navigator)) return;
      const contacts = await (navigator as unknown as { contacts: { select: (props: string[], opts: { multiple: boolean }) => Promise<{ name: string[]; tel: string[] }[]> } }).contacts.select(
        ['name', 'tel'],
        { multiple: true }
      );
      const parsed: RawContact[] = contacts.flatMap((c) => {
        const name = c.name?.[0] || '';
        return c.tel.map((p) => ({ name, phone: p.replace(/\s+/g, '') }));
      });
      setRawContacts(parsed);
    } catch {
      // User cancelled or API unavailable
    }
  }

  function renderUserRow(profile: Profile) {
    const status = getMemberStatus(profile.id);
    const isDisabled = status !== null;

    return (
      <div key={profile.id} className="flex items-center gap-3 py-2">
        <Avatar className="h-9 w-9">
          <AvatarImage src={profile.avatar_url || undefined} />
          <AvatarFallback>
            {getInitials(profile.display_name || profile.full_name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">
            {profile.display_name || profile.full_name}
          </p>
        </div>
        {status === 'active' ? (
          <Badge variant="secondary">{t('alreadyMember')}</Badge>
        ) : status === 'invited' ? (
          <Badge variant="outline">{t('alreadyInvited')}</Badge>
        ) : (
          <Button
            size="sm"
            disabled={inviteMutation.isPending}
            onClick={() => inviteMutation.mutate({ groupId, userId: profile.id })}
          >
            {inviteMutation.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              t('invite')
            )}
          </Button>
        )}
      </div>
    );
  }

  const contactPickerSupported = typeof window !== 'undefined' && 'contacts' in navigator;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="h-4 w-4 me-2" />
          {t('inviteMembers')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('inviteMembers')}</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="search">
          <TabsList className="w-full">
            <TabsTrigger value="search" className="flex-1">
              <Search className="h-4 w-4 me-1" />
              {t('searchUsers')}
            </TabsTrigger>
            <TabsTrigger value="contacts" className="flex-1">
              <Contact className="h-4 w-4 me-1" />
              {t('fromContacts')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-4 mt-4">
            <Input
              placeholder={t('searchUsers')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {searching && (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}

            {searchResults && searchResults.length > 0 && (
              <div className="space-y-1">
                {searchResults.map(renderUserRow)}
              </div>
            )}

            {friends && friends.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">
                  {t('friendsList')}
                </h4>
                <div className="space-y-1">
                  {friends.map(renderUserRow)}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="contacts" className="space-y-4 mt-4">
            {contactPickerSupported ? (
              <>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handlePickContacts}
                >
                  <Contact className="h-4 w-4 me-2" />
                  {t('fromContacts')}
                </Button>

                {searchingContacts && (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                )}

                {contactMatches && contactMatches.length > 0 && (
                  <div className="space-y-1">
                    {contactMatches.map(renderUserRow)}
                  </div>
                )}

                {contactPhones.length > 0 && contactMatches && contactMatches.length === 0 && unmatchedContacts.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    {t('noResults')}
                  </p>
                )}

                {unmatchedContacts.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground">
                      {t('notOnApp')}
                    </h4>
                    <div className="space-y-1">
                      {unmatchedContacts.map((contact) => (
                        <div key={contact.phone} className="flex items-center gap-3 py-2">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback>
                              {getInitials(contact.name || contact.phone)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {contact.name || contact.phone}
                            </p>
                            {contact.name && (
                              <p className="text-xs text-muted-foreground truncate">
                                {contact.phone}
                              </p>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSmsInvite(contact.phone)}
                          >
                            <MessageSquare className="h-3 w-3 me-1" />
                            {t('inviteViaSms')}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                {t('contactsNotSupported')}
              </p>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
