import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button.jsx';

export default function AIInsightCard({ insight, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.01 }}
      className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-accent-indigo/12 via-[var(--surface)] to-accent-cyan/12 p-7 shadow-card"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-accent-indigo/15 blur-[70px]" />
      <div className="pointer-events-none absolute -bottom-20 right-1/4 size-40 rounded-full bg-accent-cyan/15 blur-[70px]" />

      <div className="relative">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm">
            <Sparkles className="size-4" />
          </span>
          <div>
            <p className="text-sm font-bold">AI Insight</p>
            <p className="text-[11px] text-app-muted">Based on your goals & history</p>
          </div>
        </div>

        <p className="mt-5 font-display text-lg font-semibold leading-relaxed">{insight.text}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button to="/roadmap" size="sm">
            Update my roadmap
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
          <Link to="/matches" className="text-xs font-semibold text-app-muted transition-colors hover:text-accent-indigo">
            See why →
          </Link>
        </div>
      </div>
    </motion.div>
  );
}