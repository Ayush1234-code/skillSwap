import { motion } from 'framer-motion';
import { ArrowRight, Brain, Check, Sparkles } from 'lucide-react';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import { matchBreakdown } from '../../data/landing.js';

const pillars = [
  'Semantic skill recognition — "Figma" matches "UI design", even when the words differ',
  'Complementary pairing, not just identical interests',
  'Live alignment of schedules, goals and experience levels',
  'Transparent compatibility scoring you can always inspect',
];

function UserMatchCard({ name, role, teaches, wants, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border bg-[var(--surface)]/75 p-5 backdrop-blur"
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid size-11 place-items-center rounded-xl bg-gradient-to-br ${color} text-sm font-bold text-white shadow-lg`}
        >
          {name[0]}
        </span>
        <div>
          <p className="text-sm font-semibold">{name}</p>
          <p className="text-[11px] text-app-muted">{role}</p>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-app-muted">Can teach</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {teaches.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-accent-emerald/25 bg-accent-emerald/10 px-3 py-1 text-[11px] font-medium text-accent-emerald"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-app-muted">
          Wants to learn
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {wants.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-3 py-1 text-[11px] font-medium text-accent-cyan"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function AIMatching() {
  return (
    <section id="matching" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-12rem] top-1/3 size-96 rounded-full bg-accent-indigo/12 blur-[130px]" />
        <div className="absolute bottom-0 right-[-10rem] size-80 rounded-full bg-accent-cyan/10 blur-[120px]" />
      </div>

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        {/* Copy */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <Badge icon={Sparkles}>AI Smart Matching</Badge>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            The brain behind your <span className="text-gradient">perfect swap</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-app-muted sm:text-lg">
            Aarav can teach React but wants Java. Mia can teach Java but wants React. Ordinary
            directories would miss them. Our AI reads the nuance — skills, goals, availability —
            and pairs them in seconds.
          </p>

          <ul className="mt-8 space-y-3.5">
            {pillars.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-app-muted">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-emerald to-accent-cyan/70">
                  <Check className="size-3 text-white" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <Button href="#community" size="lg">
              Find My Matches
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
          </div>
        </motion.div>

        {/* Visual */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-accent-cyan/10 via-accent-violet/10 to-accent-indigo/15 blur-2xl" />

          <div className="relative rounded-[2rem] glass p-6 shadow-card sm:p-8">
            <div className="absolute left-1/2 top-[42%] z-20 hidden -translate-x-1/2 -translate-y-1/2 sm:grid size-16 animate-pulse-glow place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan shadow-glow">
              <Brain className="size-7 text-white" />
            </div>

            <div className="absolute inset-x-8 top-[42%] hidden h-px bg-gradient-to-r from-accent-cyan/50 via-accent-violet/60 to-accent-indigo/50 sm:block" />

            <div className="relative grid gap-4 sm:grid-cols-2">
              <UserMatchCard
                name="Aarav"
                role="Backend dev · 5 yrs"
                teaches={['React', 'Node.js']}
                wants={['Java', 'SQL']}
                color="from-indigo-500 to-violet-500"
                delay={0.1}
              />
              <UserMatchCard
                name="Mia"
                role="Frontend dev · 3 yrs"
                teaches={['Java', 'Python']}
                wants={['React', 'TypeScript']}
                color="from-cyan-500 to-emerald-500"
                delay={0.25}
              />
            </div>

            <div className="relative z-10 mt-8 rounded-2xl border bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-app-muted">AI Match Score</p>
                <span className="font-display text-2xl font-bold text-gradient">92%</span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '92%' }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                  className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {matchBreakdown.map((b) => (
                  <span
                    key={b.label}
                    className="rounded-full border bg-[var(--surface-2)] px-3 py-1 text-[11px] font-medium"
                  >
                    {b.label} <span className="font-semibold text-accent-indigo">{b.value}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}