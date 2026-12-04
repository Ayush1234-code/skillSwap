import { BadgeCheck } from 'lucide-react';
import { LEVEL_META } from '../../data/verifications.js';
import { cn } from '../../utils/cn.js';

export default function VerifiedBadge({ level = 'Beginner', size = 'sm', className }) {
  const meta = LEVEL_META[level] ?? LEVEL_META.Beginner;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        meta.badge,
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        className
      )}
    >
      <BadgeCheck className={size === 'sm' ? 'size-3' : 'size-3.5'} />
      Verified · {meta.label}
    </span>
  );
}