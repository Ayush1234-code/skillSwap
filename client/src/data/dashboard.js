import {
  LayoutDashboard,
  BookOpen,
  Compass,
  MessageSquare,
  CalendarClock,
  BadgeCheck,
  Route,
  Target,
  Trophy,
  UserRound,
  Settings,
  BarChart3,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
  { id: 'skills', label: 'My Skills', icon: BookOpen, to: '/skills' },
  { id: 'matches', label: 'Discover Matches', icon: Compass, to: '/matches' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, to: '/messages' },
  { id: 'sessions', label: 'Sessions', icon: CalendarClock, to: '/sessions' },
  { id: 'verify', label: 'Skill Verification', icon: BadgeCheck, to: '/verify' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, to: '/analytics' },
  { id: 'achievements', label: 'Achievements', icon: Trophy, to: '/achievements' },
  { id: 'profile', label: 'Profile', icon: UserRound, to: '/profile' },
  { id: 'settings', label: 'Settings', icon: Settings, to: '/settings' },
];

export const dashboardUser = {
  name: 'Skill Swapper',
  firstName: '',
  location: '',
  isPremium: true,
};