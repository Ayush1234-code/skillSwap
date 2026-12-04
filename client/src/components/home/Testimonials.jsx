import { motion } from 'framer-motion';
import { Heart, Quote, ShieldCheck, Star } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import { testimonials } from '../../data/landing.js';

export default function Testimonials() {
  return (
    <section id="testimonials" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-10rem] top-24 size-80 rounded-full bg-accent-violet/10 blur-[120px]" />
      </div>

      <div className="container-x relative">
        <SectionHeading
          eyebrow="Wall of Love"
          icon={Heart}
          title={
            <>
              Real people, <span className="text-gradient">real swaps</span>
            </>
          }
          subtitle="Thousands of knowledge exchanges happen every week. Here's what a few members say."
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.65, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex flex-col rounded-3xl border bg-[var(--surface)] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-indigo/30"
            >
              <div className="flex items-start justify-between">
                <Quote className="size-8 text-accent-indigo/25 transition-colors duration-300 group-hover:text-accent-indigo/45" />
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, s) => (
                    <Star key={s} className="size-3.5 fill-accent-amber text-accent-amber" />
                  ))}
                </div>
              </div>

              <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-app-muted">
                “{t.quote}”
              </blockquote>

              <figcaption className="mt-7 flex items-center gap-3 border-t pt-5">
                <span
                  className="grid size-11 place-items-center rounded-full text-sm font-semibold text-white"
                  style={{ background: t.color }}
                >
                  {t.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-app-muted">{t.role}</p>
                </div>
                <span
                  className="ml-auto grid size-7 place-items-center rounded-full bg-accent-emerald/15 text-accent-emerald"
                  aria-label="Verified member"
                >
                  <ShieldCheck className="size-4" />
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}