import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AtSign, Check, Info, User } from 'lucide-react';
import Input from '../ui/Input.jsx';
import PasswordField from '../ui/PasswordField.jsx';
import Button from '../ui/Button.jsx';
import ExperienceCard from '../auth/ExperienceCard.jsx';
import InterestChip from '../auth/InterestChip.jsx';
import { experienceLevels, interestOptions } from '../../data/auth.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { cn } from '../../utils/cn.js';

const STEPS = [
  {
    label: 'Profile',
    title: 'Tell us about you',
    desc: 'Start with the basics — we will keep it brief.',
  },
  {
    label: 'Experience',
    title: 'How experienced are you?',
    desc: 'This helps us pair you with the right level of partner.',
  },
  {
    label: 'Interests',
    title: 'What are you into?',
    desc: 'Pick at least three to sharpen your AI matches.',
  },
];

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = [
  'from-accent-rose to-accent-rose',
  'from-accent-rose to-accent-amber',
  'from-accent-amber to-accent-amber',
  'from-accent-emerald to-accent-cyan',
];

const stepMotion = {
  initial: { opacity: 0, x: 36 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -36 },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LEVEL_MAP = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  professional: 'Expert',
};

export default function SignupStepper() {
  const navigate = useNavigate();
  const timers = useRef([]);
  const { signup } = useAuth();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [level, setLevel] = useState('');
  const [interests, setInterests] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const passwordStrength = useMemo(() => {
    const { password } = form;
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [form.password]);

  const update = (key) => (event) => {
    const { value } = event.target;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setServerError('');
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (!form.confirm) e.confirm = 'Confirm your password';
    else if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleNext = (event) => {
    event?.preventDefault();

    if (step === 0) {
      const e = validateStep1();
      if (Object.keys(e).length) return setErrors(e);
    }
    if (step === 1 && !level) return setErrors({ level: 'Select an experience level to continue.' });
    if (step === 2 && interests.length < 3) return setErrors({ interests: 'Pick at least three interests.' });

    setErrors({});
    if (step < 2) setStep((s) => s + 1);
    else handleSubmit();
  };

  const handleBack = () => {
    setErrors({});
    setServerError('');
    setStep((s) => Math.max(0, s - 1));
  };

  const toggleInterest = (interest) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
    setErrors((e) => ({ ...e, interests: undefined }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setServerError('');
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        experienceLevel: LEVEL_MAP[level] ?? 'Beginner',
        interests,
      });
      setLoading(false);
      setSuccess(true);
      timers.current.push(setTimeout(() => navigate('/onboarding'), 3000));
    } catch (err) {
      setLoading(false);
      setServerError(err.message || 'Something went wrong. Please try again.');
    }
  };

  const stepTitle = STEPS[step];

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
        <h3 className="mt-6 font-display text-2xl font-bold tracking-tight">Account created!</h3>
        <p className="mt-2 text-sm leading-relaxed text-app-muted">
          Welcome to SkillSwap AI, {form.name.trim().split(' ')[0]} 🎉 The AI is already scanning for
          your perfect swap partners.
        </p>
        <div className="mt-6 h-1 w-full max-w-xs overflow-hidden rounded-full bg-[var(--surface-2)]">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 3, ease: 'linear' }}
            className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
          />
        </div>
        <p className="mt-3 text-xs text-app-muted">Redirecting you to set up your profile…</p>
        <Button to="/onboarding" size="md" className="mt-8 w-full">
          Continue to Onboarding
        </Button>
      </motion.div>
    );
  }

  return (
    <div>
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {STEPS.map((s, i) => (
              <div key={s.label} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => i < step && setStep(i)}
                  className={cn(
                    'grid size-7 place-items-center rounded-full text-[11px] font-bold transition-all duration-300',
                    i < step
                      ? 'bg-gradient-to-br from-accent-indigo to-accent-cyan text-white'
                      : i === step
                        ? 'border-2 border-accent-indigo text-accent-indigo'
                        : 'border text-app-muted'
                  )}
                >
                  {i < step ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                </button>
                <span className={cn('hidden text-xs font-medium sm:block', i === step ? 'text-app-text' : 'text-app-muted')}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 && <span className="hidden h-px w-6 bg-[var(--border)] sm:block" />}
              </div>
            ))}
          </div>
          <span className="text-xs font-medium text-app-muted">Step {step + 1} of {STEPS.length}</span>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
          <motion.div
            initial={false}
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
          />
        </div>
      </div>

      {/* Server error */}
      <AnimatePresence>
        {serverError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-5 overflow-hidden"
          >
            <div className="flex items-start gap-2.5 rounded-xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose">
              <Info className="mt-0.5 size-4 shrink-0" />
              {serverError}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleNext} noValidate>
        <div className="min-h-[340px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              {...stepMotion}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{stepTitle.title}</h3>
              <p className="mt-1.5 text-sm text-app-muted">{stepTitle.desc}</p>

              {step === 0 && (
                <div className="mt-6 space-y-5">
                  <Input
                    label="Full name"
                    name="name"
                    placeholder="Ada Lovelace"
                    icon={User}
                    value={form.name}
                    onChange={update('name')}
                    error={errors.name}
                    autoComplete="name"
                  />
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
                      placeholder="Min. 8 characters"
                      value={form.password}
                      onChange={update('password')}
                      error={errors.password}
                      autoComplete="new-password"
                    />
                    {form.password && (
                      <div className="mt-2.5">
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4].map((i) => (
                            <span
                              key={i}
                              className={cn(
                                'h-1 flex-1 rounded-full bg-gradient-to-r transition-colors duration-300',
                                passwordStrength >= i
                                  ? STRENGTH_COLORS[passwordStrength - 1]
                                  : 'bg-[var(--surface-2)]'
                              )}
                            />
                          ))}
                        </div>
                        <p className="mt-1.5 text-[11px] text-app-muted">
                          Password strength: <span className="font-medium text-app-text">{STRENGTH_LABELS[passwordStrength]}</span>
                        </p>
                      </div>
                    )}
                  </div>
                  <PasswordField
                    label="Confirm password"
                    name="confirm"
                    placeholder="Re-enter password"
                    value={form.confirm}
                    onChange={update('confirm')}
                    error={errors.confirm}
                    autoComplete="new-password"
                  />
                </div>
              )}

              {step === 1 && (
                <div className="mt-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {experienceLevels.map((lvl, i) => (
                      <ExperienceCard
                        key={lvl.id}
                        level={lvl}
                        index={i}
                        selected={level === lvl.id}
                        onClick={() => {
                          setLevel(lvl.id);
                          setErrors((e) => ({ ...e, level: undefined }));
                        }}
                      />
                    ))}
                  </div>
                  <AnimatePresence>
                    {errors.level && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mt-3 flex items-center gap-1.5 text-xs text-accent-rose"
                      >
                        <Info className="size-3.5" />
                        {errors.level}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {step === 2 && (
                <div className="mt-6">
                  <div className="flex flex-wrap gap-2.5">
                    {interestOptions.map((interest, i) => (
                      <InterestChip
                        key={interest}
                        label={interest}
                        index={i}
                        selected={interests.includes(interest)}
                        onClick={() => toggleInterest(interest)}
                      />
                    ))}
                  </div>
                  <p className="mt-5 flex items-center gap-2 text-xs text-app-muted">
                    <span className={cn('font-semibold', interests.length >= 3 ? 'text-accent-emerald' : 'text-accent-indigo')}>
                      {interests.length}
                    </span>
                    selected
                    {interests.length >= 3 ? ' — nice, ready to go!' : ' · minimum 3'}
                  </p>
                  <AnimatePresence>
                    {errors.interests && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mt-2 flex items-center gap-1.5 text-xs text-accent-rose"
                      >
                        <Info className="size-3.5" />
                        {errors.interests}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center gap-3">
          {step > 0 && (
            <Button type="button" variant="ghost" size="lg" className="w-1/3" onClick={handleBack}>
              Back
            </Button>
          )}
          <Button
            type="submit"
            size="lg"
            loading={loading}
            className={cn('flex-1', step === 0 && 'w-full')}
          >
            {step < 2 ? `Continue · ${STEPS[step + 1].label}` : 'Create my account'}
          </Button>
        </div>
      </form>
    </div>
  );
}