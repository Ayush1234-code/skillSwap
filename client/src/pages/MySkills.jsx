import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PenTool, BookOpen, CheckCircle2, Circle, BadgeCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import SkillSection from '../components/skills/SkillSection.jsx';
import SuggestedSkills from '../components/skills/SuggestedSkills.jsx';
import SkillModal from '../components/skills/SkillModal.jsx';
import { userSkillsTeaching, userSkillsLearning, suggestedSkills } from '../data/userSkills.js';
import { loadLocal, saveLocal } from '../utils/storage.js';
import { fetchMyBadges } from '../lib/verifications.js';

const STORAGE_KEY = 'skillswap:skills';

let nextId = 100;

export default function MySkills() {
  const [teaching, setTeaching] = useState(() => {
    const raw = loadLocal(STORAGE_KEY);
    return raw?.teaching ?? userSkillsTeaching;
  });
  const [learning, setLearning] = useState(() => {
    const raw = loadLocal(STORAGE_KEY);
    return raw?.learning ?? userSkillsLearning;
  });

  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [verificationByName, setVerificationByName] = useState({});

  useEffect(() => {
    saveLocal(STORAGE_KEY, { teaching, learning });
  }, [teaching, learning]);

  useEffect(() => {
    let active = true;
    fetchMyBadges()
      .then((data) => {
        if (!active) return;
        setVerificationByName(
          Object.fromEntries((data ?? []).filter((b) => b.skill).map((b) => [b.skill.toLowerCase(), b]))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const openAdd = (mode) => {
    setEditing(null);
    setModal(mode);
  };

  const openAddFromSuggestion = (suggestion) => {
    setEditing(null);
    setModal('learn');
    setSuggestedSkill(suggestion);
  };

  const [suggestion, setSuggestedSkill] = useState(null);

  const openEdit = (mode) => (skill) => {
    setSuggestedSkill(null);
    setEditing(skill);
    setModal(mode);
  };

  const handleSave = (payload) => {
    if (modal === 'teach') {
      setTeaching((list) => {
        if (editing) return list.map((s) => (s.id === editing.id ? { ...s, ...payload } : s));
        return [...list, { ...payload, id: nextId++, students: 0 }];
      });
    } else {
      setLearning((list) => {
        if (editing) return list.map((s) => (s.id === editing.id ? { ...s, ...payload } : s));
        return [...list, { ...payload, id: nextId++ }];
      });
    }
    setModal(null);
    setEditing(null);
    setSuggestedSkill(null);
  };

  const handleDelete = (mode) => (skill) => {
    const setter = mode === 'teach' ? setTeaching : setLearning;
    setter((list) => list.filter((s) => s.id !== skill.id));
  };

  const teachCount = teaching.length;
  const learnedCount = learning.length;
  const avgProgress = Math.round(
    [...teaching, ...learning].reduce((sum, s) => sum + s.progress, 0) /
      Math.max(1, [...teaching, ...learning].length)
  );

  return (
    <DashboardShell>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Skill portfolio</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              My <span className="text-gradient">Skills</span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-app-muted">
              Curate what you teach and what you want to learn — the AI uses this to rank every swap.
            </p>
          </div>

          <div className="flex gap-2.5">
            <SummaryPill icon={PenTool} tint="accent-indigo" value={teachCount} label="teaching" />
            <SummaryPill icon={BookOpen} tint="accent-cyan" value={learnedCount} label="learning" />
            <SummaryPill icon={CheckCircle2} tint="accent-emerald" value={`${avgProgress}%`} label="avg progress" />
          </div>
        </motion.div>

        {/* Verify CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-accent-indigo/20 bg-gradient-to-r from-accent-indigo/10 via-accent-cyan/10 to-transparent p-5 shadow-card"
        >
          <div className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500/80 text-white shadow-glow">
              <BadgeCheck className="size-6" />
            </span>
            <div>
              <h3 className="font-display text-sm font-bold tracking-tight">Earn official verified badges</h3>
              <p className="mt-0.5 text-xs text-app-muted">
                Take a 5-minute AI-graded quiz on any teachable skill and display your verified level in your profile.
              </p>
            </div>
          </div>
          <Link
            to="/verify"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/45"
          >
            Verify a skill
            <ArrowRight className="size-4" />
          </Link>
        </motion.div>

        {/* Two main sections */}
        <div className="grid gap-6 xl:grid-cols-2">
          <SkillSection
            title="Skills I Can Teach"
            subtitle="What you bring to every swap"
            icon={PenTool}
            tint="indigo"
            mode="teach"
            skills={teaching}
            verificationByName={verificationByName}
            onAdd={() => openAdd('teach')}
            onEdit={openEdit('teach')}
            onDelete={handleDelete('teach')}
          />
          <SkillSection
            title="Skills I Want To Learn"
            subtitle="What your partners will teach you"
            icon={BookOpen}
            tint="cyan"
            mode="learn"
            skills={learning}
            verificationByName={verificationByName}
            onAdd={() => openAdd('learn')}
            onEdit={openEdit('learn')}
            onDelete={handleDelete('learn')}
          />
        </div>

        {/* Suggested skills */}
        <SuggestedSkills suggestions={suggestedSkills} onAdd={openAddFromSuggestion} />

        {/* Footer note */}
        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-app-muted">
          <Circle className="size-2.5 fill-app-muted text-transparent" />
          Syncs to localStorage · real accounts, matching & cloud storage arrive with the backend phase.
        </p>
      </div>

      <SkillModal
        open={Boolean(modal)}
        mode={modal}
        skill={editing}
        initialSuggestion={suggestion}
        onClose={() => {
          setModal(null);
          setEditing(null);
          setSuggestedSkill(null);
        }}
        onSave={handleSave}
        onDelete={modal === 'teach' ? handleDelete('teach') : handleDelete('learn')}
      />
    </DashboardShell>
  );
}

function SummaryPill({ icon: Icon, tint, value, label }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border bg-[var(--surface)] px-4 py-2.5 shadow-card">
      <span className={cnIcon(tint)}>
        <Icon className="size-4" />
      </span>
      <span>
        <span className="block font-display text-sm font-bold leading-tight">{value}</span>
        <span className="block text-[10px] uppercase tracking-wider text-app-muted">{label}</span>
      </span>
    </div>
  );
}

function cnIcon(tint) {
  const map = {
    'accent-indigo': 'text-accent-indigo',
    'accent-cyan': 'text-accent-cyan',
    'accent-emerald': 'text-accent-emerald',
  };
  return `grid size-8 place-items-center rounded-xl bg-[var(--surface-2)] ${map[tint]}`;
}