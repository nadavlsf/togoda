import {
  Home,
  Building2,
  MessageCircle,
  Users,
  BarChart3,
  User,
  Settings,
  Upload,
} from 'lucide-react';

export const mainNavItems = [
  { href: '/', label: 'nav.home', icon: Home },
  { href: '/properties', label: 'nav.properties', icon: Building2 },
  { href: '/chat', label: 'nav.chat', icon: MessageCircle },
  { href: '/groups', label: 'nav.groups', icon: Users },
  { href: '/simulation', label: 'nav.simulation', icon: BarChart3 },
];

export const userNavItems = [
  { href: '/my-properties', label: 'nav.myProperties', icon: Upload },
  { href: '/profile', label: 'nav.profile', icon: User },
  { href: '/settings', label: 'nav.settings', icon: Settings },
];
