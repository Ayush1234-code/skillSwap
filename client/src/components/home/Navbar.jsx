import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import Button from '../ui/Button.jsx';
import useTheme from '../../hooks/useTheme.js';
import { navLinks } from '../../data/landing.js';
import { cn } from '../../utils/cn.js';

function Logo() {
  return (
    <a href="#home" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
        <ArrowLeftRight className="size-5 text-white" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        SkillSwap<span className="text-gradient"> AI</span>
      </span>
    </a>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { dark, toggle } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="container-x">
        <nav
          className={cn(
            'mt-4 flex items-center justify-between rounded-2xl border px-4 py-3 transition-all duration-300 sm:px-5',
            scrolled ? 'glass shadow-card' : 'border-transparent bg-transparent'
          )}
        >
          <Logo />

          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="relative text-sm font-medium text-app-muted transition-colors duration-200 hover:text-app-text after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-gradient-to-r after:from-accent-indigo after:to-accent-cyan after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              className="grid size-10 place-items-center rounded-full border text-app-muted transition-colors hover:border-accent-indigo/40 hover:text-app-text dark:hover:bg-accent-indigo/10"
            >
              {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </button>
            <Button to="/login" variant="ghost" size="sm">
              Login
            </Button>
            <Button to="/signup" size="sm">
              Get Started <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Button>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              className="grid size-10 place-items-center rounded-full border text-app-muted"
            >
              {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="grid size-10 place-items-center rounded-full border text-app-text"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -12, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -12, height: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="container-x lg:hidden"
          >
            <div className="mt-3 rounded-2xl glass p-5 shadow-card">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-app-muted transition-colors hover:bg-accent-indigo/10 hover:text-app-text"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button to="/login" variant="ghost" size="md" onClick={() => setOpen(false)}>Login</Button>
                <Button to="/signup" size="md" onClick={() => setOpen(false)}>Get Started</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}