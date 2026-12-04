import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import { howItWorks } from '../../data/landing.js';

export default function HowItWorks() {
  return (
    <section id="how" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-[-12rem] top-20 size-96 animate-float-slow rounded-full bg-violet-500/10 blur-[120px]" />
      </div>

      <div className="container-x relative">
        <SectionHeading
          eyebrow="How It Works"
          icon={Compass}
          title={
            <>
              From zero to <span className="text-gradient">perfect match</span> in four steps
            </>
          }
          subtitle="A simple process designed around real people, real knowledge and real growth."
        />

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {howItWorks.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.65, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="group relative rounded-3xl border bg-[var(--surface)] p-7 transition-colors duration-300 hover:border-accent-indigo/30"
            >
              <div className="pointer-events-none absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent via-accent-indigo/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-accent-indigo/15 to-accent-cyan/15 text-accent-indigo transition-transform duration-500 group-hover:scale-110">
                  <step.icon className="size-5" />
                </span>
                <span className="font-display text-5xl font-bold leading-none text-accent-indigo/15 transition-colors duration-300 group-hover:text-accent-indigo/30">
                  0{i + 1}
                </span>
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-app-muted">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}