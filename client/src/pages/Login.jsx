import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { AtSign, Check, Info, ShieldCheck, Sparkles } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import Input from '../components/ui/Input.jsx';
import PasswordField from '../components/ui/PasswordField.jsx';
import Checkbox from '../components/ui/Checkbox.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { demoCredentials } from '../data/auth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const timers = useRef([]);
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const update = (key) => (event) => {
    const { value } = event.target;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setServerError('');
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const v = validate();
    if (Object.keys(v).length) return setErrors(v);

    setLoading(true);
    setServerError('');
    try {
      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      setLoading(false);
      setSuccess(true);
      timers.current.push(setTimeout(() => navigate('/dashboard'), 1500));
    } catch (err) {
      setLoading(false);
      setServerError(err.message || 'Unable to log in. Please try again.');
    }
  };

  const fillDemo = () => {
    setForm({
      email: demoCredentials.email,
      password: demoCredentials.password,
      remember: form.remember,
    });
    setErrors({});
    setServerError('');
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Your swap partners are waiting. Let's pick up where you left off."
    >
      <AnimatePresence mode="wait">
        {success ? (
          <motion.div
            key="login-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center py-6 text-center"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.15 }}
              className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-accent-emerald to-accent-cyan text-white shadow-glow-sm"
            >
              <Check className="size-9" strokeWidth={3} />
            </motion.span>
            <h3 className="mt-6 font-display text-2xl font-bold tracking-tight">You're in!</h3>
            <p className="mt-2 text-sm text-app-muted">
              AI is fetching your dashboard and fresh matches…
            </p>
            <div className="mt-6 h-1 w-full max-w-xs overflow-hidden rounded-full bg-[var(--surface-2)]">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.6, ease: 'linear' }}
                className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
              />
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="login-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35 }}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="you@email.com"
              icon={AtSign}
              value={form.email}
              onChange={update('email')}
              error={errors.email}
              autoComplete="email"
            />

            <div>
              <PasswordField
                label="Password"
                name="password"
                placeholder="Your password"
                value={form.password}
                onChange={update('password')}
                error={errors.password}
                autoComplete="current-password"
              />
              <div className="mt-2.5 flex items-center justify-between">
                <Checkbox
                  label="Remember me"
                  checked={form.remember}
                  onChange={(e) => setForm((f) => ({ ...f, remember: e.target.checked }))}
                />
                <Link to="/forgot-password" className="text-xs font-medium text-accent-indigo transition-colors hover:text-accent-indigo/70">
                  Forgot password?
                </Link>
              </div>
            </div>

            <AnimatePresence>
              {serverError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-start gap-2.5 rounded-xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose">
                    <Info className="mt-0.5 size-4 shrink-0" />
                    {serverError}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Button type="submit" size="lg" loading={loading} className="w-full">
              Login to SkillSwap
            </Button>

            <div className="flex items-center gap-4 text-xs text-app-muted">
              <span className="h-px flex-1 bg-[var(--border)]" />
              or
              <span className="h-px flex-1 bg-[var(--border)]" />
            </div>

            <p className="text-center text-sm text-app-muted">
              New to SkillSwap?{' '}
              <Link to="/signup" className="font-semibold text-accent-indigo transition-colors hover:text-accent-indigo/70">
                Create a free account
              </Link>
            </p>

            <div className="rounded-2xl border border-dashed border-accent-indigo/30 bg-accent-indigo/[0.06] p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="size-3.5 text-accent-indigo" />
                <p className="text-xs font-semibold text-accent-indigo">Demo access</p>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="ml-auto rounded-full border border-accent-indigo/30 px-2.5 py-1 text-[10px] font-semibold text-accent-indigo transition-colors hover:bg-accent-indigo/10"
                >
                  Auto-fill
                </button>
              </div>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-app-muted">
                {demoCredentials.email} · {demoCredentials.password}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-[10px] text-app-muted">
                <ShieldCheck className="size-3 text-accent-emerald" />
                Wrong credentials show a real error — try it.
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}
