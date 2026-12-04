import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const base =
  'group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-all duration-300 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';

const sizes = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

const variants = {
  primary:
    'text-white bg-gradient-to-r from-indigo-500 to-cyan-500 bg-[length:200%_auto] bg-left hover:bg-right shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/45',
  ghost:
    'text-app-text glass hover:border-accent-indigo/40 hover:bg-accent-indigo/10 dark:hover:bg-accent-indigo/15',
  outline:
    'border border-accent-indigo/40 text-accent-indigo hover:bg-accent-indigo/10 dark:hover:bg-accent-indigo/15',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  href,
  to,
  className,
  children,
  loading,
  disabled,
  ...rest
}) {
  const classes = cn(
    base,
    sizes[size],
    variants[variant],
    (loading || disabled) && 'pointer-events-none opacity-80',
    className
  );
  const content = (
    <>
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cn(classes, 'transition-transform hover:-translate-y-0.5 active:scale-[0.98]')} {...rest}>
        {content}
      </Link>
    );
  }

  const Comp = href ? motion.a : motion.button;

  return (
    <Comp
      {...(href ? { href } : {})}
      whileHover={!loading && !disabled ? { y: -2 } : undefined}
      whileTap={!loading && !disabled ? { scale: 0.97 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      disabled={disabled || loading}
      className={classes}
      {...rest}
    >
      {content}
    </Comp>
  );
}