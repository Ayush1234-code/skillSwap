import { cn } from '../../utils/cn.js';

export default function Badge({ icon: Icon, children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-accent-indigo/25 bg-accent-indigo/10 px-4 py-1.5 text-xs font-medium text-accent-indigo',
        className
      )}
    >
      {Icon && <Icon className="size-3.5" />}
      {children}
    </span>
  );
}