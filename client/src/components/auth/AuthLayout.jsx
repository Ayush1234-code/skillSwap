import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight, CheckCircle2, Star } from 'lucide-react';

const bullets = [
  'AI-matched, complementary swap partners',
  'Real-time chat & one-click session booking',
  'Personalized AI learning roadmaps',
];

function BrandLogo({ className }) {
  return (
    <Link to="/" className={className}>
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
        <ArrowLeftRight className="size-5 text-white" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        SkillSwap<span className="text-gradient"> AI</span>
      </span>
    </Link>
  );
}

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden border-r lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-28 -top-28 size-96 animate-float-slow rounded-full bg-accent-indigo/20 blur-[130px]" />
        <div className="pointer-events-none absolute bottom-0 right-[-9rem] size-96 animate-float rounded-full bg-accent-cyan/15 blur-[120px]" />

        <BrandLogo className="relative flex w-fit items-center gap-2.5" />

        <div className="relative max-w-md">
          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Join a community that <span className="text-gradient">learns together.</span>
          </h2>
          <p className="mt-4 leading-relaxed text-app-muted">
            Teach what you know, learn what you love — with AI matching that brings the right
            partner to you.
          </p>

          <ul className="mt-8 space-y-3.5">
            {bullets.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm font-medium">
                <CheckCircle2 className="size-5 shrink-0 text-accent-emerald" />
                {item}
              </li>
            ))}
          </ul>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 flex items-center gap-4 rounded-2xl border bg-[var(--surface)] p-4"
          >
            <div className="flex -space-x-2">
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white ring-2 ring-[var(--surface)]">
                M
              </span>
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-emerald-500 text-xs font-bold text-white ring-2 ring-[var(--surface)]">
                A
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold">Matched in 1 hour</p>
              <p className="text-xs text-app-muted">Sarah traded Figma for Python</p>
            </div>
            <span className="ml-auto flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-accent-amber text-accent-amber" />
              ))}
            </span>
          </motion.div>
        </div>

        <p className="relative text-xs text-app-muted">
          © 2026 SkillSwap AI · Learn Anything. Teach Everything.
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex min-h-screen items-center justify-center px-5 py-12 sm:px-8">
        <div className="pointer-events-none absolute inset-0 lg:hidden">
          <div className="bg-grid absolute inset-0" />
          <div className="absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-accent-indigo/15 blur-[120px]" />
          <div className="absolute bottom-0 right-[-8rem] size-72 rounded-full bg-accent-cyan/10 blur-[110px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-[28rem]"
        >
          <BrandLogo className="mb-8 flex items-center justify-center gap-2.5 lg:hidden" />

          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-app-muted transition-colors duration-200 hover:text-app-text"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>

          <div className="rounded-3xl border-[var(--border)] glass p-6 shadow-card sm:p-8">
            {title && (
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
            )}
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-app-muted">{subtitle}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}