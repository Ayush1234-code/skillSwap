import { motion } from 'framer-motion';
import AnimatedCounter from '../ui/AnimatedCounter.jsx';
import { statistics, formatStat } from '../../data/landing.js';

export default function Statistics() {
  return (
    <section className="relative py-24 sm:py-28">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] border bg-[var(--surface)] px-6 py-16 sm:px-12"
        >
          <div className="bg-grid pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-accent-indigo/15 blur-[110px]" />
          <div className="pointer-events-none absolute bottom-0 right-0 size-56 rounded-full bg-accent-cyan/10 blur-[100px]" />

          <div className="relative grid gap-12 text-center sm:grid-cols-2 lg:grid-cols-4">
            {statistics.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
              >
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-accent-indigo/15 to-accent-cyan/15 text-accent-indigo">
                  <stat.icon className="size-5" />
                </span>
                <div className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  <AnimatedCounter to={stat.value} format={formatStat} />
                </div>
                <p className="mt-2 text-sm text-app-muted">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}