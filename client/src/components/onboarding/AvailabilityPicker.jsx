import { motion } from 'framer-motion';
import { Check, Clock3 } from 'lucide-react';
import SelectableChip from '../ui/SelectableChip.jsx';
import { WEEKDAYS, TIME_SLOTS } from '../../data/onboarding.js';
import { cn } from '../../utils/cn.js';

export default function AvailabilityPicker({ value, onChange }) {
  const { days, slots, hours } = value;

  const toggleDay = (dayId) => {
    const next = days.includes(dayId) ? days.filter((d) => d !== dayId) : [...days, dayId];
    onChange({ ...value, days: next });
  };

  const toggleSlot = (slotId) => {
    const next = slots.includes(slotId) ? slots.filter((s) => s !== slotId) : [...slots, slotId];
    onChange({ ...value, slots: next });
  };

  const setHours = (h) => onChange({ ...value, hours: h });

  return (
    <div className="mt-6 space-y-8">
      {/* Days */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Days you're available</p>
          <span className="text-xs text-app-muted">{days.length} selected</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {WEEKDAYS.map((day) => (
            <button
              key={day.id}
              type="button"
              onClick={() => toggleDay(day.id)}
              aria-pressed={days.includes(day.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-xl border py-3.5 transition-all duration-300',
                days.includes(day.id)
                  ? 'border-transparent bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
                  : 'bg-[var(--surface)] text-app-muted hover:border-accent-indigo/40 hover:text-app-text sm:col-span-1'
              )}
            >
              <span className="text-[9px] font-semibold uppercase tracking-wider opacity-70">
                {day.short}
              </span>
              <Check className={cn('size-4', days.includes(day.id) ? 'opacity-100' : 'opacity-0')} strokeWidth={3} />
            </button>
          ))}
        </div>
      </div>

      {/* Time slots */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Best time slots</p>
          <span className="text-xs text-app-muted">{slots.length} selected</span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {TIME_SLOTS.map((slot, i) => {
            const selected = slots.includes(slot.id);
            return (
              <motion.button
                key={slot.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => toggleSlot(slot.id)}
                aria-pressed={selected}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-300',
                  selected
                    ? 'border-accent-indigo/60 bg-accent-indigo/[0.08] ring-2 ring-accent-indigo/20'
                    : 'bg-[var(--surface)] hover:border-accent-indigo/35'
                )}
              >
                <span
                  className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-xl text-lg transition-all duration-300',
                    selected
                      ? 'bg-gradient-to-br from-accent-indigo to-accent-cyan shadow-glow-sm'
                      : 'bg-accent-indigo/10'
                  )}
                >
                  {slot.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{slot.label}</span>
                  <span className="flex items-center gap-1 text-[11px] text-app-muted">
                    <Clock3 className="size-3" />
                    {slot.desc}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Hours per week */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Hours per week</p>
          <span className="inline-flex items-center gap-1.5 rounded-full glass px-3 py-1 text-xs">
            <span className="font-display text-sm font-bold text-accent-indigo">{hours}</span>
            hrs/week
          </span>
        </div>
        <input
          type="range"
          min="1"
          max="20"
          step="1"
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
          className="mt-4 w-full cursor-pointer accent-[#6366F1]"
          aria-label="Hours available per week"
        />
        <div className="mt-1 flex justify-between text-[11px] text-app-muted">
          <span>1 hr</span>
          <span>10 hrs</span>
          <span>20+ hrs</span>
        </div>
      </div>
    </div>
  );
}