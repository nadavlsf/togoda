export type {
  Json,
  PropertyType,
  PropertyStatus,
  BidType,
  BidStatus,
  GroupStatus,
  GroupMemberRole,
  GroupMemberStatus,
  GroupOfferStatus,
  ChatRoomType,
  MessageType,
  NotificationType,
  UserRole,
  FriendshipStatus,
  Profile,
  PropertyMedia,
  Property,
  Bid,
  InvestmentGroup,
  GroupMember,
  GroupOffer,
  MemberContribution,
  ChatRoom,
  ChatRoomMember,
  Message,
  Notification,
  SavedProperty,
  Friendship,
} from '@/lib/firebase/types';

import type { Property, Profile, Bid, InvestmentGroup, GroupMember, ChatRoom, ChatRoomMember, Message } from '@/lib/firebase/types';

// Extended types - media is now embedded in Property, owner info denormalized
export type PropertyWithMedia = Property & {
  owner: Profile;
};

export type PropertyWithDetails = PropertyWithMedia & {
  bids_count: number;
  is_saved?: boolean;
};

export type BidWithDetails = Bid & {
  bidder: Profile | null;
  group: InvestmentGroup | null;
  property: Property;
};

export type GroupWithMembers = InvestmentGroup & {
  group_members: (GroupMember & { profile: Profile })[];
  target_property: Property | null;
};

export type ChatRoomWithDetails = ChatRoom & {
  chat_room_members: (ChatRoomMember & { profile: Profile })[];
  last_message?: Message;
  unread_count?: number;
};

export type MessageWithSender = Message & {
  sender: Profile;
};

// Filter types
export type PropertyFilters = {
  search?: string;
  property_type?: string;
  city?: string;
  min_price?: number;
  max_price?: number;
  min_bedrooms?: number;
  min_bathrooms?: number;
  min_area?: number;
  allows_group_bids?: boolean;
  sort_by?: 'price_asc' | 'price_desc' | 'newest' | 'oldest' | 'popular';
};
