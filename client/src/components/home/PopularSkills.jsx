import { motion } from 'framer-motion';
import { ArrowUpRight, Compass } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import { skillCategories } from '../../data/landing.js';

export default function PopularSkills() {
  return (
    <section id="skills" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="Explore the Market"
          icon={Compass}
          title={
            <>
              Skills people <span className="text-gradient">teach & swap</span> every day
            </>
          }
          subtitle="From code to chords, six vibrant categories keep the exchange economy humming."
        />

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="group relative overflow-hidden rounded-3xl border bg-[var(--surface)] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-indigo/30"
            >
              <span
                className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: cat.glow }}
              />

              <div className="relative flex items-start justify-between">
                <span
                  className="grid size-12 place-items-center rounded-2xl border"
                  style={{ background: cat.bg, color: cat.color }}
                >
                  <cat.icon className="size-5" />
                </span>
                <ArrowUpRight className="size-5 text-app-muted opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </div>

              <h3 className="relative mt-6 font-display text-xl font-semibold">{cat.name}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-app-muted">{cat.desc}</p>
              <p className="relative mt-5 text-xs font-medium text-accent-indigo">{cat.skills}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}