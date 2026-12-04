import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ChevronsUp,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import useTheme from '../../hooks/useTheme.js';
import { useAuth } from '../../context/AuthContext.jsx';
import NotificationBell from '../notifications/NotificationBell.jsx';
import { NAV_ITEMS, dashboardUser } from '../../data/dashboard.js';
import { fetchDashboardShell } from '../../lib/dashboard.js';
import { cn } from '../../utils/cn.js';

const getInitials = (name) =>
  (name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

export default function DashboardShell({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { dark, toggle } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth() ?? {};
  const handleLogout = () => {
    logout?.();
    setDrawerOpen(false);
    navigate('/login', { replace: true });
  };
  const me = user ?? dashboardUser;
  const [shell, setShell] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    fetchDashboardShell()
      .then((data) => {
        if (active) setShell(data);
      })
      .catch(() => {
        if (active) setShell(null);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const navItems = NAV_ITEMS.map((item) => {
    if (!shell) return item;
    if (item.id === 'messages' && shell.unreadMessages > 0) {
      return { ...item, badge: shell.unreadMessages };
    }
    if (item.id === 'achievements' && shell.unlockedBadges > 0) {
      return { ...item, badge: shell.unlockedBadges };
    }
    return item;
  });

  const activeItem =
    navItems.find((item) => pathname === item.to || pathname.startsWith(item.to + '/'))?.id ?? 'dashboard';

  const initials = getInitials(me.name);
  const firstName = me.firstName || (me.name ?? '').split(/\s+/)[0] || 'there';

  return (
    <div className="min-h-screen">
      {/* Background decor */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -top-32 left-1/3 h-72 w-[36rem] rounded-full bg-accent-indigo/10 blur-[130px]" />
        <div className="absolute bottom-0 right-0 size-96 rounded-full bg-accent-cyan/[0.08] blur-[140px]" />
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-full w-64 flex-col border-r bg-[var(--surface)]/70 backdrop-blur-xl lg:flex">
        <SidebarContent
          activeId={activeItem}
          items={navItems}
          onNavigate={() => {}}
          initials={initials}
          name={me.name ?? ''}
          location={me.location ?? ''}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed left-0 top-0 z-50 flex h-full w-64 flex-col border-r bg-[var(--surface)] lg:hidden"
            >
              <ButtonCloseDrawer onClick={() => setDrawerOpen(false)} />
              <SidebarContent
                activeId={activeItem}
                items={navItems}
                onNavigate={() => setDrawerOpen(false)}
                initials={initials}
                name={me.name ?? ''}
                location={me.location ?? ''}
                onLogout={handleLogout}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b bg-[var(--bg)]/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <div className="flex items-center gap-1">
          <IconButton label="Toggle theme" onClick={toggle}>
            {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </IconButton>
          <NotificationBell />
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            className="grid size-10 place-items-center rounded-xl text-app-muted transition-colors hover:bg-[var(--surface-2)] hover:text-app-text"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="lg:pl-64">
        {/* Desktop topbar */}
        <header className="sticky top-0 z-30 hidden items-center justify-between border-b bg-[var(--bg)]/80 px-8 py-3.5 backdrop-blur-xl lg:flex">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-lg font-bold tracking-tight">
              {navItems.find((i) => i.id === activeItem)?.label ?? 'Dashboard'}
            </h1>
            <span className="hidden items-center gap-1 rounded-full glass px-2.5 py-1 text-[11px] text-app-muted xl:inline-flex">
              <Sparkles className="size-3 text-accent-indigo" />
              Tap any card for details
            </span>
          </div>
          <div className="flex items-center gap-3">
            <SearchBar />
            <IconButton label="Toggle theme" onClick={toggle}>
              {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </IconButton>
            <NotificationBell />
            <button type="button" className="flex items-center gap-2.5 rounded-full p-1 pr-2 transition-colors hover:bg-[var(--surface-2)]">
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-sm font-bold text-white">
                {initials}
              </span>
              <span className="hidden text-left xl:block">
                <span className="block text-sm font-semibold leading-tight">{firstName}</span>
                <span className="flex items-center gap-1 text-[11px] text-app-muted">
                  <ChevronsUp className="size-3 text-accent-emerald" />
                  {shell?.level ? `Lv ${shell.level.tier} · ${shell.level.title}` : 'Level —'}
                </span>
              </span>
            </button>
          </div>
        </header>

        <div className="container-x py-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}

function SidebarContent({ activeId, items, onNavigate, onLogout, initials = 'U', name = '', location = '' }) {
  return (
    <>
      <div className="flex items-center gap-2.5 px-6 pb-6 pt-6">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((item, i) => {
          const active = item.id === activeId;
          return (
            <NavLink
              key={item.id}
              to={item.to}
              onClick={onNavigate}
              className="block"
              style={{ transitionDelay: `${i * 8}ms` }}
            >
              <div
                className={cn(
                  'group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-300',
                  active
                    ? 'bg-gradient-to-r from-accent-indigo/15 to-accent-cyan/15 font-semibold text-app-text'
                    : 'text-app-muted hover:bg-[var(--surface-2)] hover:text-app-text'
                )}
              >
                <span
                  className={cn(
                    'absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-gradient-to-b from-accent-indigo to-accent-cyan transition-all duration-300',
                    active ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
                  )}
                />
                <item.icon
                  className={cn(
                    'size-[18px] transition-colors',
                    active ? 'text-accent-indigo' : 'group-hover:text-accent-indigo'
                  )}
                />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="grid min-w-5 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan px-1.5 py-0.5 text-[10px] font-bold text-white shadow-glow-sm">
                    {item.badge}
                  </span>
                )}
              </div>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <div className="flex items-center gap-3 rounded-2xl border bg-[var(--surface-2)]/50 p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-bold text-white">
            {initials || 'U'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{name || 'Skill Swapper'}</p>
            <p className="truncate text-[11px] text-app-muted">{location || 'Tell us where you are'}</p>
          </div>
          <HelpCircle className="size-4 shrink-0 text-app-muted" />
        </div>
        <button type="button" onClick={onLogout} className="mt-3 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-app-muted transition-colors hover:bg-accent-rose/10 hover:text-accent-rose">
          <LogOut className="size-[18px]" />
          Log out
        </button>
      </div>
    </>
  );
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
        <ArrowLeftRight className="size-5 text-white" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        SkillSwap<span className="text-gradient"> AI</span>
      </span>
    </Link>
  );
}

function ButtonCloseDrawer({ onClick }) {
  return (
    <button
      type="button"
      aria-label="Close menu"
      onClick={onClick}
      className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-xl text-app-muted transition-colors hover:bg-[var(--surface-2)] hover:text-app-text"
    >
      <X className="size-5" />
    </button>
  );
}

function SearchBar() {
  return (
    <div className="hidden items-center gap-2.5 rounded-full border bg-[var(--surface)] px-3.5 py-2 transition-colors focus-within:border-accent-indigo/50 xl:flex">
      <Search className="size-4 text-app-muted" />
      <input
        type="text"
        placeholder="Search people, skills…"
        className="w-44 bg-transparent text-sm outline-none placeholder:text-app-muted/60"
      />
    </div>
  );
}

function IconButton({ children, label, onClick, className }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'relative grid size-10 place-items-center rounded-xl text-app-muted transition-colors hover:bg-[var(--surface-2)] hover:text-app-text',
        className
      )}
    >
      {children}
    </button>
  );
}
