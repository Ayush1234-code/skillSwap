import { Code2, Palette, MessageCircle, Rocket, Briefcase, Languages } from 'lucide-react';

export const skillProficiency = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const careerGoals = [
  { id: 'software-developer', label: 'Become a Software Developer', icon: Code2 },
  { id: 'ui-ux-designer', label: 'Become a UI/UX Designer', icon: Palette },
  { id: 'communication', label: 'Improve Communication', icon: MessageCircle },
  { id: 'new-technology', label: 'Learn a New Technology', icon: Rocket },
  { id: 'career-switch', label: 'Switch Careers Confidently', icon: Briefcase },
  { id: 'language', label: 'Speak a New Language', icon: Languages },
];

export const WEEKDAYS = [
  { id: 0, short: 'Mon', long: 'Monday' },
  { id: 1, short: 'Tue', long: 'Tuesday' },
  { id: 2, short: 'Wed', long: 'Wednesday' },
  { id: 3, short: 'Thu', long: 'Thursday' },
  { id: 4, short: 'Fri', long: 'Friday' },
  { id: 5, short: 'Sat', long: 'Saturday' },
  { id: 6, short: 'Sun', long: 'Sunday' },
];

export const TIME_SLOTS = [
  { id: 'morning', label: 'Morning', desc: '6 AM – 12 PM', emoji: '🌅' },
  { id: 'afternoon', label: 'Afternoon', desc: '12 PM – 6 PM', emoji: '☀️' },
  { id: 'evening', label: 'Evening', desc: '6 PM – 12 AM', emoji: '🌙' },
];

export const HOURS_MIN = 1;
export const HOURS_MAX = 20;