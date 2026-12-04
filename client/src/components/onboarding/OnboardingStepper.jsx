import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CalendarClock,
  Check,
  Info,
  Lightbulb,
  MapPin,
  PenTool,
  RotateCcw,
  Save,
  Target,
  User,
} from 'lucide-react';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import Textarea from '../ui/Textarea.jsx';
import AvatarUpload from '../ui/AvatarUpload.jsx';
import SkillPicker from './SkillPicker.jsx';
import CareerGoalPicker from './CareerGoalPicker.jsx';
import AvailabilityPicker from './AvailabilityPicker.jsx';
import { saveOnboarding } from '../../lib/api.js';
import { loadLocal, saveLocal, clearLocal } from '../../utils/storage.js';
import { WEEKDAYS, TIME_SLOTS } from '../../data/onboarding.js';
import { cn } from '../../utils/cn.js';

const STORAGE_KEY = 'skillswap:onboarding';

const STEPS = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'teach', label: 'Skills to Teach', icon: PenTool },
  { key: 'learn', label: 'Skills to Learn', icon: Lightbulb },
  { key: 'goal', label: 'Career Goal', icon: Target },
  { key: 'availability', label: 'Availability', icon: CalendarClock },
];

const DEFAULT_DATA = {
  profile: { photo: '', bio: '', location: '' },
  teach: [],
  learn: [],
  goal: { id: '', label: '', custom: false },
  availability: { days: [0, 1, 2, 3, 4], slots: ['evening'], hours: 5 },
};

const stepMotion = {
  initial: { opacity: 0, x: 36 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -36 },
};

export default function OnboardingStepper() {
  const navigate = useNavigate();

  const [saved] = useState(() => {
    const raw = loadLocal(STORAGE_KEY);
    return raw ? { ...DEFAULT_DATA, ...raw } : null;
  });

  const [data, setData] = useState(saved ?? DEFAULT_DATA);
  const [step, setStep] = useState(saved?._step ?? 0);
  const [saveState, setSaveState] = useState('saved');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setSaveState('saving');
    const t = setTimeout(() => {
      saveLocal(STORAGE_KEY, { ...data, _step: step });
      setSaveState('saved');
    }, 350);
    return () => clearTimeout(t);
  }, [data, step]);

  const update = (section, value) => {
    setData((d) => ({ ...d, [section]: value }));
    setError('');
  };

  const validateStep = () => {
    if (step === 0) {
      if (!data.profile.bio.trim()) return 'Write a short bio — it builds trust before a swap.';
      if (data.profile.bio.trim().length < 10) return 'Your bio should be at least 10 characters.';
      if (!data.profile.location.trim()) return 'Add your location so matches can align time zones.';
      return '';
    }
    if (step === 1 && data.teach.length === 0) return 'Add at least one skill you can teach.';
    if (step === 2 && data.learn.length === 0) return 'Add at least one skill you want to learn.';
    if (step === 3 && !data.goal.id) return 'Choose a career goal — it powers your matches.';
    if (step === 4) {
      if (data.availability.days.length === 0) return 'Pick at least one day you are available.';
      if (data.availability.slots.length === 0) return 'Pick at least one time slot.';
    }
    return '';
  };

  const handleNext = () => {
    const err = validateStep();
    if (err) return setError(err);
    setError('');
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else setDone(true);
  };

  const handleBack = () => {
    setError('');
    if (step > 0) setStep((s) => s - 1);
    else navigate(-1);
  };

  const handleReset = () => {
    clearLocal(STORAGE_KEY);
    setData(DEFAULT_DATA);
    setStep(0);
    setDone(false);
    setError('');
  };

  const goToStep = (i) => {
    if (i < step) {
      setStep(i);
      setError('');
    }
  };

  const finishSetup = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const { profile, teach, learn, goal, availability } = data;
      await saveOnboarding({
        bio: profile.bio.trim(),
        location: profile.location.trim(),
        profilePicture: profile.photo || '',
        skillsToTeach: teach,
        skillsToLearn: learn,
        careerGoal: goal,
        availability,
      });
      clearLocal(STORAGE_KEY);
      navigate('/dashboard');
    } catch (err) {
      setSaving(false);
      setSaveError(err.message || 'Could not save your profile. Please try again.');
    }
  };

  const onFinish = () => {
    if (saving) return;
    finishSetup();
  };

  const current = STEPS[step];

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -top-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-accent-indigo/12 blur-[130px]" />
        <div className="absolute bottom-10 right-[-8rem] size-80 rounded-full bg-accent-cyan/10 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 glass">
        <div className="container-x flex items-center justify-between py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
              <ArrowLeftRight className="size-5 text-white" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              SkillSwap<span className="text-gradient"> AI</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <span
              className={cn(
                'hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium sm:inline-flex',
                saveState === 'saving'
                  ? 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber'
                  : 'border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald'
              )}
            >
              <Save className="size-3" />
              {saveState === 'saving' ? 'Saving…' : 'Saved locally'}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium text-app-muted transition-colors hover:border-accent-rose/40 hover:text-accent-rose"
            >
              <RotateCcw className="size-3" />
              Start over
            </button>
          </div>
        </div>
      </header>

      <main className="container-x relative pb-20 pt-8 lg:grid lg:grid-cols-[17rem_1fr] lg:items-start lg:gap-12">
        {/* Desktop rail */}
        <aside className="sticky top-28 hidden lg:block">
          <div className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card">
            {STEPS.map((s, i) => {
              const state = i < step ? 'done' : i === step ? 'active' : 'future';
              const Icon = s.icon;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => goToStep(i)}
                  className={cn('flex w-full items-center gap-3.5 py-2.5 text-left', i > step && 'cursor-default')}
                >
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-xl border transition-all duration-300',
                      state === 'done' && 'border-transparent bg-gradient-to-br from-accent-indigo to-accent-cyan text-white',
                      state === 'active' && 'border-accent-indigo/60 bg-accent-indigo/10 text-accent-indigo shadow-glow-sm',
                      state === 'future' && 'border-[var(--border)] text-app-muted'
                    )}
                  >
                    {state === 'done' ? (
                      <Check className="size-4" strokeWidth={3} />
                    ) : (
                      <Icon className="size-4" />
                    )}
                  </span>
                  <span>
                    <span
                      className={cn(
                        'block text-sm font-medium transition-colors',
                        state === 'active' ? 'text-app-text' : state === 'done' ? 'text-app-text/70' : 'text-app-muted'
                      )}
                    >
                      {s.label}
                    </span>
                    <span className="block text-[11px] text-app-muted">
                      {state === 'done' ? 'Complete' : state === 'active' ? 'In progress' : 'Up next'}
                    </span>
                  </span>
                </button>
              );
            })}

            <div className="mt-4 border-t pt-4">
              <div className="flex items-center justify-between text-xs text-app-muted">
                <span>Progress</span>
                <span className="font-semibold text-accent-indigo">
                  {Math.round(((step + (done ? 1 : 0)) / STEPS.length) * 100)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                <motion.div
                  initial={false}
                  animate={{ width: `${((step + (done ? 1 : 0)) / STEPS.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Content */}
        <section className="mx-auto w-full max-w-2xl">
          <div className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card sm:p-10">
            {/* Mobile progress */}
            <div className="mb-8 flex items-center justify-center gap-2 lg:hidden">
              {STEPS.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => goToStep(i)}
                  aria-label={s.label}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    i < step && 'w-6 bg-gradient-to-r from-accent-indigo to-accent-cyan',
                    i === step && 'w-10 bg-gradient-to-r from-accent-indigo to-accent-cyan',
                    i > step && 'w-2.5 bg-[var(--surface-2)]'
                  )}
                />
              ))}
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">
              Step {step + 1} of {STEPS.length} · {current.label}
            </p>

            {done ? (
              <DoneView data={data} saving={saving} error={saveError} onFinish={onFinish} />
            ) : (
              <>
                <div className="mt-4 min-h-[360px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={step}
                      {...stepMotion}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {step === 0 && (
                        <div>
                          <StepHeading
                            title="Tell us about you"
                            desc="Who are you? A friendly profile makes people excited to swap with you."
                          />
                          <div className="mt-7 space-y-6">
                            <AvatarUpload
                              value={data.profile.photo}
                              onChange={(photo) => update('profile', { ...data.profile, photo })}
                            />
                            <Textarea
                              label="Short bio"
                              name="bio"
                              placeholder="I'm a backend engineer who loves teaching Java to beginners…"
                              value={data.profile.bio}
                              onChange={(e) => update('profile', { ...data.profile, bio: e.target.value })}
                              error={error && !data.profile.bio.trim() ? undefined : undefined}
                              maxLength={160}
                              rows={4}
                            />
                            <Input
                              label="Location"
                              name="location"
                              placeholder="Bengaluru, India · Remote friendly"
                              icon={MapPin}
                              value={data.profile.location}
                              onChange={(e) => update('profile', { ...data.profile, location: e.target.value })}
                            />
                          </div>
                        </div>
                      )}

                      {step === 1 && (
                        <div>
                          <StepHeading
                            title="What can you teach?"
                            desc="Start with what you're best at — the AI will pair you where your skills are valued most."
                          />
                          <SkillPicker
                            selected={data.teach}
                            onChange={(teach) => update('teach', teach)}
                            description="Pick a proficiency level for each skill you add."
                          />
                        </div>
                      )}

                      {step === 2 && (
                        <div>
                          <StepHeading
                            title="What do you want to learn?"
                            desc="This is what your swap partners will teach you. Add as many as you like."
                          />
                          <SkillPicker
                            selected={data.learn}
                            onChange={(learn) => update('learn', learn)}
                            description="Select the level you're aiming for with each skill."
                          />
                        </div>
                      )}

                      {step === 3 && (
                        <div>
                          <StepHeading
                            title="What do you want to achieve?"
                            desc="Your biggest goal right now — it shapes how the AI ranks your matches."
                          />
                          <CareerGoalPicker
                            value={data.goal}
                            onChange={(goal) => update('goal', goal)}
                          />
                        </div>
                      )}

                      {step === 4 && (
                        <div>
                          <StepHeading
                            title="When are you free?"
                            desc="Overlapping schedules make swaps stick. Pick what works for you."
                          />
                          <AvailabilityPicker
                            value={data.availability}
                            onChange={(availability) => update('availability', availability)}
                          />
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Error banner */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -6, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose">
                        <Info className="mt-0.5 size-4 shrink-0" />
                        {error}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Nav */}
                <div className="mt-8 flex items-center gap-3">
                  <Button type="button" variant="ghost" size="lg" onClick={handleBack}>
                    <ArrowLeft className="size-4" />
                    Back
                  </Button>
                  <Button type="button" size="lg" className="flex-1" onClick={handleNext}>
                    {step < STEPS.length - 1 ? 'Continue' : 'Finish setup'}
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function StepHeading({ title, desc }) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-app-muted">{desc}</p>
    </div>
  );
}

function DoneView({ data, saving, error, onFinish }) {
  const dayLabels = data.availability.days.map((d) => WEEKDAYS.find((w) => w.id === d)?.short);
  const slotLabels = data.availability.slots.map((s) => TIME_SLOTS.find((t) => t.id === s)?.label);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mt-6 text-center"
    >
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.15 }}
        className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-accent-emerald to-accent-cyan text-white shadow-glow-sm"
      >
        <Check className="size-9" strokeWidth={3} />
      </motion.span>

      <h2 className="mt-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">
        You're all set!
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-app-muted">
        Your profile is live. The AI is already scanning for people who need your skills and can
        teach what you want to learn.
      </p>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose">
          <Info className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-8 space-y-3 text-left">
        <SummaryRow label="Teaches" chips={data.teach.map((t) => `${t.name} · ${t.level}`)} />
        <SummaryRow label="Wants to learn" chips={data.learn.map((l) => `${l.name} · ${l.level}`)} />
        <SummaryRow
          label="Goal"
          chips={[data.goal.label]}
          single
        />
        <SummaryRow
          label="Availability"
          chips={[`${dayLabels.join(', ')} · ${slotLabels.join(' / ')} · ${data.availability.hours} hrs/week`]}
          single
        />
      </div>

      <Button size="lg" className="mt-9 w-full" onClick={onFinish} loading={saving}>
        Go to my dashboard
        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
      </Button>
      <p className="mt-3 text-[11px] text-app-muted">
        Saving your onboarding data so matches know exactly what you offer.
      </p>
    </motion.div>
  );
}

function SummaryRow({ label, chips, single }) {
  return (
    <div className="rounded-2xl border bg-[var(--surface-2)]/60 p-4">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-app-muted">{label}</p>
      {single ? (
        <p className="mt-2 text-sm font-medium">{chips[0]}</p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <span key={chip} className="rounded-full border bg-[var(--surface)] px-3 py-1 text-xs font-medium">
              {chip}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}