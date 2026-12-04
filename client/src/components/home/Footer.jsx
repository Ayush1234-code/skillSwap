import { ArrowLeftRight, ArrowUp, Github, Linkedin, Sparkles, Twitter, Youtube } from 'lucide-react';
import { footerLinks } from '../../data/landing.js';

const socials = [
  { icon: Github, label: 'GitHub' },
  { icon: Twitter, label: 'Twitter' },
  { icon: Linkedin, label: 'LinkedIn' },
  { icon: Youtube, label: 'YouTube' },
];

export default function Footer() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="relative border-t pt-16 pb-8">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <a href="#home" className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
                <ArrowLeftRight className="size-5 text-white" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                SkillSwap<span className="text-gradient"> AI</span>
              </span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-app-muted">
              The AI-powered peer-to-peer skill exchange where everyone is both a student and a
              teacher.
            </p>
            <div className="mt-6 flex gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href="#home"
                  aria-label={s.label}
                  className="grid size-9 place-items-center rounded-full border text-app-muted transition-all duration-300 hover:border-accent-indigo/40 hover:text-app-text"
                >
                  <s.icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {footerLinks.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#home"
                      className="text-sm text-app-muted transition-colors duration-200 hover:text-app-text"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row">
          <p className="text-sm text-app-muted">
            © 2026 SkillSwap AI. Crafted with care for lifelong learners.
          </p>
          <p className="flex items-center gap-2 text-sm text-app-muted">
            Powered by
            <span className="inline-flex items-center gap-1.5 font-medium text-app-text">
              <Sparkles className="size-3.5 text-accent-indigo" />
              Neural Matching
            </span>
          </p>
          <button
            type="button"
            onClick={scrollTop}
            className="grid size-9 place-items-center rounded-full border text-app-muted transition-colors hover:border-accent-indigo/40 hover:text-app-text"
            aria-label="Back to top"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>

        <p
          className="pointer-events-none mt-10 select-none text-center font-display text-[12vw] font-bold leading-none tracking-tight text-transparent"
          style={{
            backgroundImage: 'linear-gradient(180deg, rgba(99,102,241,0.14), var(--bg) 90%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
          }}
        >
          SKILLSWAP AI
        </p>
      </div>
    </footer>
  );
}