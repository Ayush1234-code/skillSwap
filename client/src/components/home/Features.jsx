import { motion } from 'framer-motion';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import { features } from '../../data/landing.js';
import { cn } from '../../utils/cn.js';

function FeatureCard({ feature, delay = 0, className, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'group relative overflow-hidden rounded-3xl border bg-[var(--surface)] p-7 transition-colors duration-300 hover:border-accent-indigo/30',
        className
      )}
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent-indigo/[0.06] to-accent-cyan/[0.06] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative">
        <div className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent-indigo/15 to-accent-cyan/15 text-accent-indigo">
            <feature.icon className="size-5" />
          </span>
          <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-app-muted">{feature.desc}</p>
        {children}
      </div>
    </motion.div>
  );
}

function SkillPair({ teach, learn }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <span className="rounded-full border border-accent-emerald/25 bg-accent-emerald/10 px-3 py-1 text-[11px] font-medium text-accent-emerald">
        Teach · {teach}
      </span>
      <ArrowRight className="size-3.5 text-app-muted" />
      <span className="rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-3 py-1 text-[11px] font-medium text-accent-cyan">
        Learn · {learn}
      </span>
    </div>
  );
}

export default function Features() {
  const [matching, roadmaps, chat, booking, verified, progress] = features;

  return (
    <section id="features" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-72 w-[48rem] -translate-x-1/2 rounded-full bg-accent-indigo/10 blur-[130px]" />
      </div>

      <div className="container-x relative">
        <SectionHeading
          eyebrow="Features"
          icon={Sparkles}
          title={
            <>
              Everything you need to <span className="text-gradient">grow, together</span>
            </>
          }
          subtitle="Built for the way modern learning happens — social, reciprocal and powered by intelligence."
        />

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          <FeatureCard feature={matching} className="lg:col-span-2">
            <SkillPair teach="Java" learn="Java" />
            <SkillPair teach="React" learn="React" />
            <p className="mt-2 text-xs text-app-muted opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              Reciprocal pairs detected and ranked in milliseconds.
            </p>
          </FeatureCard>

          <FeatureCard feature={roadmaps} delay={0.1}>
            <div className="mt-6 space-y-2.5">
              {[
                { label: 'Week 1–2 · Foundations', w: '40%' },
                { label: 'Week 3 · Core concepts', w: '30%' },
                { label: 'Week 4 · Build projects', w: '70%' },
              ].map((row, i) => (
                <div key={row.label}>
                  <p className="mb-1 text-[11px] text-app-muted">{row.label}</p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <motion.div
                      initial={{ width: '0%' }}
                      whileInView={{ width: row.w }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.1, delay: 0.2 + i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
                    />
                  </div>
                </div>
              ))}
            </div>
          </FeatureCard>

          <FeatureCard feature={chat} delay={0.05}>
            <div className="mt-6 flex flex-col gap-2">
              <div className="max-w-[85%] self-start rounded-2xl rounded-bl-md border bg-[var(--surface-2)] px-3.5 py-2 text-xs">
                Mornings work for me, java at 9?
              </div>
              <div className="max-w-[85%] self-end rounded-2xl rounded-br-md border border-accent-indigo/25 bg-accent-indigo/10 px-3.5 py-2 text-xs">
                Perfect — and I'll bring the React crash course 🚀
              </div>
            </div>
          </FeatureCard>

          <FeatureCard feature={booking} delay={0.1}>
            <div className="mt-6 grid grid-cols-7 gap-1.5">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <span key={i} className="grid h-8 place-items-center rounded-lg text-[10px] font-medium text-app-muted">
                  {d}
                </span>
              ))}
              {[14, 15, 16, 17, 18, 19, 20].map((d, i) => (
                <span
                  key={d}
                  className={cn(
                    'grid h-8 place-items-center rounded-lg text-[11px] font-semibold',
                    i === 2 ? 'bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm' : 'bg-[var(--surface-2)]'
                  )}
                >
                  {d}
                </span>
              ))}
            </div>
          </FeatureCard>

          <FeatureCard feature={verified} delay={0.15}>
            <div className="mt-6 space-y-2">
              {['Identity verified', '5 sessions completed', '4.9 peer rating'].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs text-app-muted">
                  <Layers className="size-3.5 text-accent-emerald" />
                  {item}
                </div>
              ))}
            </div>
          </FeatureCard>

          <FeatureCard feature={progress} className="items-start lg:col-span-2" delay={0.2}>
            <div className="mt-6 flex h-[92px] items-end gap-3">
              {[40, 65, 45, 80, 60, 92].map((h, i) => (
                <motion.span
                  key={i}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${h}px` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-accent-indigo to-accent-cyan"
                  style={{ opacity: 0.35 + i * 0.11 }}
                />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-6 gap-3 text-center text-[10px] text-app-muted">
              {['W1', 'W2', 'W3', 'W4', 'W5', 'W6'].map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
          </FeatureCard>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, delay: 0.25 }}
            className="group relative overflow-hidden rounded-3xl border bg-gradient-to-br from-accent-indigo/10 to-accent-cyan/10 p-7"
          >
            <div className="relative">
              <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm">
                <Sparkles className="size-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold">And it only gets smarter</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-app-muted">
                AI continuously refines your recommendations as you learn, teach and grow.
              </p>
              <Button href="#community" variant="outline" size="sm" className="mt-5">
                Explore all features
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}