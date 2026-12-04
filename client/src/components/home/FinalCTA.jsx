import { motion } from 'framer-motion';
import { ArrowRight, MessagesSquare, Sparkles } from 'lucide-react';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';

export default function FinalCTA() {
  return (
    <section id="community" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] border bg-gradient-to-br from-accent-indigo/10 via-accent-violet/10 to-accent-cyan/10 px-6 py-20 text-center sm:px-12"
        >
          <div className="bg-grid pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[40rem] -translate-x-1/2 animate-pulse-glow rounded-full bg-accent-indigo/25 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-24 right-10 size-64 rounded-full bg-accent-cyan/20 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-20 left-10 size-52 animate-float rounded-full bg-accent-violet/20 blur-[100px]" />

          <div className="relative">
            <Badge icon={Sparkles}>Join 48,200+ learners</Badge>

            <h2 className="mx-auto mt-6 max-w-2xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your next skill is <span className="text-gradient">one swap away.</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-app-muted sm:text-lg">
              Create your profile in under three minutes and let AI introduce you to the perfect
              learning partner — no matter where you are in your journey.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Button to="/signup" size="lg">
                Get Started Free
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
              <Button href="#testimonials" variant="ghost" size="lg">
                <MessagesSquare className="size-4" />
                See member stories
              </Button>
            </div>

            <p className="mt-6 text-xs text-app-muted">
              Free forever for your first five swaps · No credit card required
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}