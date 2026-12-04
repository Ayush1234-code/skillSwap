import { Braces, Briefcase, Languages, Megaphone, Music, Palette } from 'lucide-react';

export const CATEGORY_ICONS = {
  Programming: Braces,
  Design: Palette,
  Languages: Languages,
  Marketing: Megaphone,
  Music: Music,
  Business: Briefcase,
};

export const CATEGORIES = Object.keys(CATEGORY_ICONS);

export const CATEGORY_GRADIENTS = {
  Programming: 'from-indigo-500 to-cyan-500',
  Design: 'from-fuchsia-500 to-violet-500',
  Languages: 'from-emerald-500 to-teal-500',
  Marketing: 'from-amber-500 to-orange-500',
  Music: 'from-rose-500 to-pink-500',
  Business: 'from-sky-500 to-blue-500',
};

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const LEVEL_RANK = Object.fromEntries(LEVELS.map((level, i) => [level, i]));

export const LEVEL_STYLES = {
  Beginner: 'border-accent-emerald/25 bg-accent-emerald/10 text-accent-emerald',
  Intermediate: 'border-accent-indigo/25 bg-accent-indigo/10 text-accent-indigo',
  Advanced: 'border-accent-violet/25 bg-accent-violet/10 text-accent-violet',
  Expert: 'border-accent-amber/25 bg-accent-amber/10 text-accent-amber',
};

export const LEVEL_BARS = {
  Beginner: 'from-accent-emerald to-accent-teal',
  Intermediate: 'from-accent-indigo to-accent-cyan',
  Advanced: 'from-accent-violet to-accent-indigo',
  Expert: 'from-accent-amber to-accent-rose',
};