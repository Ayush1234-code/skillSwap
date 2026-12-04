import { motion } from 'framer-motion';
import { ArrowLeftRight, ArrowRight, CheckCircle2, PlayCircle, Sparkles, Star } from 'lucide-react';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import Marquee from '../ui/Marquee.jsx';
import ScoreRing from './ScoreRing.jsx';
import { avatars, heroChips, marqueeSkills } from '../../data/landing.js';

const ease = [0.16, 1, 0.3, 1];

export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pb-20 pt-32 sm:pt-40">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -top-40 left-1/2 h-[30rem] w-[52rem] -translate-x-1/2 animate-pulse-glow rounded-full bg-indigo-500/20 blur-[130px]" />
        <div className="absolute right-[-10rem] top-44 size-80 animate-float-slow rounded-full bg-cyan-500/10 blur-[110px]" />
        <div className="absolute bottom-0 left-[-10rem] size-80 animate-float rounded-full bg-violet-500/10 blur-[110px]" />
      </div>

      <div className="container-x relative grid items-center gap-16 lg:grid-cols-2 lg:gap-12">
        {/* Copy */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
        >
          <Badge icon={Sparkles}>AI-Powered Skill Exchange</Badge>

          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl">
            Learn Anything.
            <br />
            <span className="text-gradient">Teach Everything.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-app-muted">
            SkillSwap AI finds your perfect learning partner — matching your skills, goals and
            schedule with someone who needs exactly what you can teach. No courses. No fees. Just
            people swapping what they know.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button to="/signup" size="lg">
              Start Swapping Free
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
            <Button href="#how" variant="ghost" size="lg">
              <PlayCircle className="size-4" />
              See How It Works
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <div className="flex -space-x-3">
              {avatars.map((a) => (
                <span
                  key={a.initials}
                  className="grid size-10 place-items-center rounded-full border-2 border-[var(--bg)] text-xs font-semibold text-white"
                  style={{ background: a.color }}
                >
                  {a.initials}
                </span>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3.5 fill-accent-amber text-accent-amber" />
                ))}
              </div>
              <p className="mt-0.5 text-sm text-app-muted">
                <span className="font-semibold text-app-text">48,200+</span> learners are already
                swapping skills
              </p>
            </div>
          </div>
        </motion.div>

        {/* Visual */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease }}
          className="relative mx-auto w-full max-w-xl lg:max-w-none"
        >
          <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-accent-indigo/15 via-transparent to-accent-cyan/15 blur-2xl" />
          <div className="absolute left-1/2 top-1/2 h-[115%] w-[115%] animate-spin-slow rounded-full border border-dashed border-accent-indigo/25" />

          {heroChips.map((chip) => (
            <span
              key={chip.label}
              className={`absolute z-20 hidden items-center gap-2 rounded-full glass px-3.5 py-1.5 text-xs font-semibold shadow-card sm:inline-flex ${chip.className}`}
            >
              <span className="size-1.5 rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan" />
              {chip.label}
            </span>
          ))}

          <div className="relative z-10 rounded-[2rem] glass p-6 shadow-card sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-emerald opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-accent-emerald" />
                </span>
                <span className="text-sm font-medium text-app-muted">Smart Match · Live</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-accent-cyan">
                <Sparkles className="size-3" />
                AI Engine
              </span>
            </div>

            <div className="mt-6 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
              {/* User A */}
              <div className="rounded-2xl border bg-[var(--surface)]/80 p-4 backdrop-blur">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">
                    A
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Aarav</p>
                    <p className="text-[11px] text-app-muted">Backend dev · 5 yrs</p>
                  </div>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-accent-emerald/25 bg-accent-emerald/10 px-2.5 py-1 text-[10px] font-medium text-accent-emerald">
                    Teach · React
                  </span>
                  <span className="rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-2.5 py-1 text-[10px] font-medium text-accent-cyan">
                    Learn · Java
                  </span>
                </div>
              </div>

              {/* Center */}
              <div className="flex flex-col items-center justify-center gap-2">
                <motion.span
                  animate={{ scale: [1, 1.12, 1], rotate: [0, 6, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative grid size-12 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm"
                >
                  <span className="absolute inset-0 rounded-full bg-accent-indigo/40 blur-md" />
                  <ArrowLeftRight className="relative size-5" />
                </motion.span>
                <ScoreRing value={92} size={64} />
              </div>

              {/* User B */}
              <div className="rounded-2xl border bg-[var(--surface)]/80 p-4 backdrop-blur">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-emerald-500 text-xs font-bold text-white">
                    M
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Mia</p>
                    <p className="text-[11px] text-app-muted">Frontend dev · 3 yrs</p>
                  </div>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-accent-emerald/25 bg-accent-emerald/10 px-2.5 py-1 text-[10px] font-medium text-accent-emerald">
                    Teach · Java
                  </span>
                  <span className="rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-2.5 py-1 text-[10px] font-medium text-accent-cyan">
                    Learn · React
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-accent-indigo/15 bg-accent-indigo/[0.06] px-4 py-3">
              <span className="flex items-center gap-2 text-xs text-app-muted">
                <CheckCircle2 className="size-4 text-accent-emerald" />
                Complementary skills detected
              </span>
              <span className="font-display text-sm font-bold text-gradient">92% match</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Skills marquee */}
      <div className="relative mt-20 sm:mt-24">
        <p className="mb-5 text-center text-xs font-semibold uppercase tracking-[0.22em] text-app-muted">
          Skills being swapped right now
        </p>
        <Marquee>
          {marqueeSkills.map((skill) => (
            <span
              key={skill}
              className="flex items-center gap-2 whitespace-nowrap rounded-full border bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-app-muted transition-colors hover:text-app-text"
            >
              <span className="size-1.5 rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan" />
              {skill}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}