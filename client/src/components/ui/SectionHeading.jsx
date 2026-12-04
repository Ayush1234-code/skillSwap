import { motion } from 'framer-motion';
import Badge from './Badge.jsx';
import { cn } from '../../utils/cn.js';

export default function SectionHeading({ eyebrow, icon, title, subtitle, align = 'center' }) {
  const alignment =
    align === 'center' ? 'text-center' : 'text-left';
  const subtitleAlign = align === 'center' ? 'mx-auto' : '';

  return (
    <div className={cn('relative', alignment)}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        {eyebrow && <Badge icon={icon}>{eyebrow}</Badge>}
        <h2 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        {subtitle && (
          <p className={cn('mt-4 max-w-2xl text-base leading-relaxed text-app-muted sm:text-lg', subtitleAlign)}>
            {subtitle}
          </p>
        )}
      </motion.div>
    </div>
  );
}