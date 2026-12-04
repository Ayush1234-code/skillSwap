import {
  Layers,
  Brain,
  MessageCircle,
  TrendingUp,
  Code2,
  Palette,
  Languages,
  Megaphone,
  Music2,
  Briefcase,
  Zap,
  Sparkles,
  Compass,
  Map,
  CalendarDays,
  ShieldCheck,
  Users,
} from 'lucide-react';

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Explore Skills', href: '#skills' },
  { label: 'How It Works', href: '#how' },
  { label: 'Community', href: '#community' },
];

export const howItWorks = [
  {
    icon: Zap,
    title: 'Add Your Skills',
    desc: 'Tell us what you can teach and what you want to learn. Your profile is ready in under three minutes.',
  },
  {
    icon: Brain,
    title: 'Find Smart Matches',
    desc: 'Our AI engine scans skills, goals and schedules to surface your ideal swap partners instantly.',
  },
  {
    icon: MessageCircle,
    title: 'Connect & Learn',
    desc: 'Chat in real time, book sessions and start exchanging knowledge with a like-minded partner.',
  },
  {
    icon: TrendingUp,
    title: 'Grow Together',
    desc: 'Track progress, earn verified badges and watch your new skills — and community — flourish.',
  },
];

export const skillCategories = [
  {
    icon: Code2,
    name: 'Programming',
    desc: 'React, Python, Java, SQL and 200+ more from frontend to backend.',
    skills: '3.2k skills',
    color: '#818CF8',
    bg: 'rgba(99,102,241,0.12)',
    glow: 'rgba(99,102,241,0.55)',
  },
  {
    icon: Palette,
    name: 'Design',
    desc: 'UI/UX, Figma, branding and motion design for beautiful products.',
    skills: '1.8k skills',
    color: '#A78BFA',
    bg: 'rgba(139,92,246,0.12)',
    glow: 'rgba(139,92,246,0.55)',
  },
  {
    icon: Languages,
    name: 'Languages',
    desc: 'English, Spanish, Japanese, Hindi and everything in between.',
    skills: '1.1k skills',
    color: '#22D3EE',
    bg: 'rgba(34,211,238,0.10)',
    glow: 'rgba(34,211,238,0.5)',
  },
  {
    icon: Megaphone,
    name: 'Marketing',
    desc: 'SEO, brand strategy and growth hacking that actually converts.',
    skills: '950 skills',
    color: '#FB7185',
    bg: 'rgba(244,63,94,0.10)',
    glow: 'rgba(244,63,94,0.5)',
  },
  {
    icon: Music2,
    name: 'Music',
    desc: 'Guitar, piano, production and vocals for every level.',
    skills: '720 skills',
    color: '#FBBF24',
    bg: 'rgba(245,158,11,0.10)',
    glow: 'rgba(245,158,11,0.5)',
  },
  {
    icon: Briefcase,
    name: 'Business',
    desc: 'Finance, startups, leadership and negotiation fundamentals.',
    skills: '840 skills',
    color: '#34D399',
    bg: 'rgba(16,185,129,0.10)',
    glow: 'rgba(16,185,129,0.5)',
  },
];

export const features = [
  {
    icon: Sparkles,
    title: 'AI Skill Matching',
    desc: 'Our matching engine maps skills, goals and availability to find your perfect complementary partner — in seconds.',
  },
  {
    icon: Map,
    title: 'Personalized Roadmaps',
    desc: 'AI-generated learning paths tailored to your goals, pace and current experience level.',
  },
  {
    icon: MessageCircle,
    title: 'Real-Time Chat',
    desc: 'Message partners with typing indicators, live presence and a matching context panel.',
  },
  {
    icon: CalendarDays,
    title: 'Session Booking',
    desc: 'Schedule teach-exchange sessions in one click with built-in reminders.',
  },
  {
    icon: ShieldCheck,
    title: 'Skill Verification',
    desc: 'Earn verified badges through completed sessions, peer reviews and assessments.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Tracking',
    desc: 'Streaks, milestones and mastery analytics that keep you accountable.',
  },
];

export const statistics = [
  { icon: Users, value: 48100, label: 'Active Learners' },
  { icon: Layers, value: 3200, label: 'Skills Available' },
  { icon: Zap, value: 125000, label: 'Learning Sessions' },
  { icon: Sparkles, value: 25400, label: 'Successful Matches' },
];

export const testimonials = [
  {
    quote:
      'SkillSwap AI matched me with a backend engineer the same afternoon. I taught React while she helped me crack Java — the whole swap felt effortless.',
    name: 'Ananya Sharma',
    role: 'Frontend Developer · Bengaluru',
    initials: 'AS',
    color: '#6366F1',
    rating: 5,
  },
  {
    quote:
      'I traded Figma lessons for Python. The AI roadmaps kept both of us on track, and the pairing was scarily accurate.',
    name: 'Sarah Chen',
    role: 'Product Designer · Singapore',
    initials: 'SC',
    color: '#22D3EE',
    rating: 5,
  },
  {
    quote:
      'Finally a platform where teaching and learning feel equally rewarding. My progress dashboard keeps me consistent every single week.',
    name: 'David Osei',
    role: 'Marketing Lead · Accra',
    initials: 'DO',
    color: '#10B981',
    rating: 5,
  },
];

export const avatars = [
  { initials: 'AS', color: '#6366F1' },
  { initials: 'SC', color: '#22D3EE' },
  { initials: 'DO', color: '#10B981' },
  { initials: 'MK', color: '#8B5CF6' },
  { initials: 'RP', color: '#F43F5E' },
];

export const heroChips = [
  { label: 'Python', className: '-left-3 top-12 animate-float' },
  { label: 'Figma', className: '-right-6 -top-5 animate-float-slow' },
  { label: 'Español', className: 'left-1/3 -top-9 animate-float [animation-delay:0.6s]' },
  { label: 'SQL', className: '-right-5 bottom-16 animate-float [animation-delay:1.1s]' },
  { label: 'Piano', className: '-bottom-10 left-1/4 animate-float-slow' },
  { label: 'Node.js', className: '-bottom-12 right-1/3 animate-float-slow [animation-delay:0.9s]' },
];

export const marqueeSkills = [
  'React',
  'Python',
  'UI/UX',
  'Spanish',
  'Guitar',
  'Data Science',
  'English',
  'Figma',
  'SQL',
  'Piano',
  'Copywriting',
  'Public Speaking',
  'Java',
  'Video Editing',
  'Excel',
  'Photography',
  'German',
  'Node.js',
];

export const matchBreakdown = [
  { label: 'Skill Match', value: '98%' },
  { label: 'Goal Fit', value: '91%' },
  { label: 'Schedules', value: '88%' },
];

export const footerLinks = [
  { title: 'Product', links: ['Features', 'Pricing', 'Changelog', 'Roadmap'] },
  { title: 'Company', links: ['About', 'Careers', 'Blog', 'Press'] },
  { title: 'Resources', links: ['Help Center', 'Community', 'Skill Library', 'API Docs'] },
  { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
];

export const formatStat = (n) => {
  if (n >= 10000) return `${Math.round(n / 1000)}k+`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k+`;
  return String(n);
};