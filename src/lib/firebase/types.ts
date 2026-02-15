export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PropertyType = 'apartment' | 'house' | 'penthouse' | 'land' | 'commercial' | 'other';
export type PropertyStatus = 'draft' | 'active' | 'under_negotiation' | 'sold' | 'expired';
export type BidType = 'individual' | 'group';
export type BidStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'expired';
export type GroupStatus = 'forming' | 'active' | 'bidding' | 'completed' | 'dissolved';
export type GroupMemberRole = 'admin' | 'member';
export type GroupMemberStatus = 'invited' | 'active' | 'left';
export type GroupOfferStatus = 'draft' | 'pending_approval' | 'submitted' | 'accepted' | 'rejected';
export type ChatRoomType = 'direct' | 'group' | 'property_owner' | 'group_owner';
export type MessageType = 'text' | 'image' | 'property_share' | 'system';
export type NotificationType =
  | 'new_bid'
  | 'bid_accepted'
  | 'bid_rejected'
  | 'group_invite'
  | 'group_bid_submitted'
  | 'new_message'
  | 'contribution_confirmed'
  | 'property_update';
export type UserRole = 'user' | 'agent' | 'admin';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  display_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  bio: string | null;
  preferred_locale: string;
  role: UserRole;
  searchable: boolean;
  created_at: string;
  updated_at: string;
}

export type FriendshipStatus = 'pending' | 'accepted' | 'rejected';

export interface Friendship {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: FriendshipStatus;
  sender_name: string | null;
  sender_avatar: string | null;
  receiver_name: string | null;
  receiver_avatar: string | null;
  created_at: string;
  updated_at: string;
}

export interface PropertyMedia {
  id: string;
  media_type: 'image' | 'video';
  url: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
  is_cover: boolean;
}

export interface Property {
  id: string;
  owner_id: string;
  title: string;
  title_he: string | null;
  description: string | null;
  description_he: string | null;
  property_type: PropertyType;
  status: PropertyStatus;
  address: string | null;
  city: string | null;
  country: string;
  lat: number | null;
  lng: number | null;
  asking_price: number;
  currency: string;
  minimum_bid: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqm: number | null;
  floor: number | null;
  year_built: number | null;
  auction_end_date: string | null;
  allows_group_bids: boolean;
  view_count: number;
  media: PropertyMedia[];
  owner_name: string | null;
  owner_avatar: string | null;
  created_at: string;
  updated_at: string;
}

export interface Bid {
  id: string;
  property_id: string;
  bidder_id: string | null;
  group_id: string | null;
  bid_type: BidType;
  amount: number;
  currency: string;
  message: string | null;
  status: BidStatus;
  response_message: string | null;
  expires_at: string | null;
  bidder_name: string | null;
  bidder_avatar: string | null;
  property_title: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvestmentGroup {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  target_property_id: string | null;
  status: GroupStatus;
  target_amount: number | null;
  max_members: number;
  created_at: string;
  updated_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: GroupMemberRole;
  status: GroupMemberStatus;
  contribution_amount: number;
  contribution_percentage: number;
  joined_at: string;
  updated_at: string;
  profile_name: string | null;
  profile_avatar: string | null;
  profile_email: string | null;
}

export interface GroupOffer {
  id: string;
  group_id: string;
  property_id: string;
  bid_id: string | null;
  total_amount: number;
  status: GroupOfferStatus;
  submitted_by: string;
  created_at: string;
  updated_at: string;
}

export interface MemberContribution {
  id: string;
  offer_id: string;
  member_id: string;
  amount: number;
  percentage: number;
  confirmed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatRoom {
  id: string;
  name: string | null;
  room_type: ChatRoomType;
  property_id: string | null;
  group_id: string | null;
  created_by: string;
  member_ids: string[];
  last_message_at: string | null;
  created_at: string;
}

export interface ChatRoomMember {
  id: string;
  room_id: string;
  user_id: string;
  last_read_at: string | null;
  is_muted: boolean;
  joined_at: string;
  profile_name: string | null;
  profile_avatar: string | null;
  profile_email: string | null;
}

export interface Message {
  id: string;
  room_id: string;
  sender_id: string;
  message_type: MessageType;
  content: string;
  metadata: Json | null;
  is_edited: boolean;
  sender_name: string | null;
  sender_avatar: string | null;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  data: Json | null;
  is_read: boolean;
  created_at: string;
}

export interface SavedProperty {
  id: string;
  user_id: string;
  property_id: string;
  created_at: string;
}
