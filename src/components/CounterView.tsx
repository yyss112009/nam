import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Undo2, BookmarkCheck, ArrowRight } from 'lucide-react';
import type { Translations } from '../i18n';
import type { AppView, Mantra } from '../types';
import { MalaRing } from './MalaRing';
import { ConfirmModal } from './ConfirmModal';

interface CounterViewProps {
  t: Translations;
  displayName: string;
  activeMantras: Mantra[];
  activeMantra: Mantra;
  sessionCount: number;
  sessionMalas: number;
  todayTotal: number;
  todayMalas: number;
  allTimeTotal: number;
  allTimeMalas: number;
  malaSize: number;
  dailyGoalTarget: number;
  currentStreak: number;
  canUndo: boolean;
  haloKey: number;
  completionNotice: string | null;
  statusNotice: string | null;
  onTap: () => void;
  onUndo: () => void;
  onResetSession: () => void;
  onSaveSession: () => void;
  onSelectMantra: (id: string) => void;
  onNavigate: (view: AppView) => void;
}

export function CounterView({
  t,
  displayName,
  activeMantras,
  activeMantra,
  sessionCount,
  sessionMalas,
  todayTotal,
  todayMalas,
  allTimeTotal,
  allTimeMalas,
  malaSize,
  dailyGoalTarget,
  currentStreak,
  canUndo,
  haloKey,
  completionNotice,
  statusNotice,
  onTap,
  onUndo,
  onResetSession,
  onSaveSession,
  onSelectMantra,
  onNavigate,
}: CounterViewProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const safeMalaSize = Math.max(1, malaSize);
  const currentInMala =
    sessionCount === 0
      ? 0
      : sessionCount % safeMalaSize === 0
        ? safeMalaSize
        : sessionCount % safeMalaSize;

  const goalTarget = Math.max(1, dailyGoalTarget);
  const goalPct = Math.min(100, Math.round((todayTotal / goalTarget) * 100));

  const greeting = displayName.trim()
    ? t.home.welcomeNamed.replace('{name}', displayName.trim())
    : t.home.welcomeGuest;

  const beadLabel = t.home.beadLabel
    .replace('{current}', String(currentInMala))
    .replace('{size}', String(safeMalaSize));

  // Keyboard support (Space / Enter) with safeguards against repeated holds & inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (confirmResetOpen) return;
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' || tag === 'a') {
        return;
      }
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        onTap();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTap, confirmResetOpen]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Primary Focal Column: Counter */}
        <section className="lg:col-span-7 flex flex-col items-center">
          {/* Mantra Switcher */}
          {activeMantras.length > 0 && (
            <div
              className="flex items-center gap-1 flex-wrap justify-center mb-7 p-1 rounded-2xl surface-glass"
              role="tablist"
              aria-label={t.mantras.title}
            >
              {activeMantras.slice(0, 6).map((m) => {
                const isSelected = m.id === activeMantra.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectMantra(m.id)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-saffron text-white dark:text-[#140d28] shadow-sm'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Central Mala Counter */}
          <MalaRing
            currentInMala={currentInMala}
            malaSize={safeMalaSize}
            sessionCount={sessionCount}
            completedMalas={sessionMalas}
            mantraName={activeMantra.name}
            mantraNativeName={activeMantra.nativeName}
            tapHint={t.home.tapHint}
            beadLabel={beadLabel}
            haloKey={haloKey}
            onTap={onTap}
          />

          {/* Quiet Completion / Status Message */}
          <div className="min-h-[32px] mt-5 flex items-center justify-center text-center">
            <AnimatePresence mode="wait">
              {completionNotice ? (
                <motion.p
                  key={completionNotice}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-sm font-semibold text-gold"
                  role="status"
                >
                  {completionNotice}
                </motion.p>
              ) : statusNotice ? (
                <motion.p
                  key={statusNotice}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-sm text-secondary"
                  role="status"
                >
                  {statusNotice}
                </motion.p>
              ) : (
                <p className="text-xs text-muted tracking-wide">{t.home.keyboardHint}</p>
              )}
            </AnimatePresence>
          </div>

          {/* Primary Counter Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl surface-glass text-sm font-semibold text-primary hover:border-gold-soft disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
            >
              <Undo2 className="w-4 h-4" />
              <span>{t.home.undo}</span>
            </button>

            <button
              type="button"
              onClick={onSaveSession}
              disabled={sessionCount === 0}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl surface-glass text-sm font-semibold text-primary hover:border-gold-soft disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
            >
              <BookmarkCheck className="w-4 h-4" />
              <span>{t.home.saveSession}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              disabled={sessionCount === 0}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl surface-glass text-sm font-medium text-secondary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.home.resetSession}</span>
            </button>
          </div>
        </section>

        {/* Secondary Column: Refined Typographic Summary Card (no portrait image) */}
        <aside className="lg:col-span-5 surface-glass rounded-3xl p-7 sm:p-9 space-y-6 border-gold-soft">
          {/* Welcome Header with Delicate Lotus Mark */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 36 24"
                className="w-8 h-5 text-gold shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M18 3 C21 9, 21 15, 18 20 C15 15, 15 9, 18 3 Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="currentColor"
                  fillOpacity="0.16"
                />
                <path
                  d="M18 20 C12 18, 9 13, 10 8 C13 10, 16 14, 18 20 Z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M18 20 C24 18, 27 13, 26 8 C23 10, 20 14, 18 20 Z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M18 20 C10 20, 4 17, 3 13 C7 13, 12 16, 18 20 Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  opacity="0.7"
                />
                <path
                  d="M18 20 C26 20, 32 17, 33 13 C29 13, 24 16, 18 20 Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  opacity="0.7"
                />
              </svg>
              <span className="text-xs font-semibold text-gold tracking-wide">
                {activeMantra.nativeName
                  ? `${activeMantra.name} · ${activeMantra.nativeName}`
                  : activeMantra.name}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-[2.25rem] font-bold text-primary leading-tight text-balance">
              {greeting}
            </h1>
            <p className="text-sm text-secondary leading-relaxed">
              {t.home.subtitle}
            </p>
          </div>

          <div className="border-t border-hairline" />

          {/* Clean Tabular KPI Grid */}
          <div className="grid grid-cols-2 gap-y-6 gap-x-6">
            <div>
              <p className="text-xs font-medium text-muted">{t.home.todayTotal}</p>
              <p className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-primary tabular-nums leading-none">
                {todayTotal.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-muted tabular-nums">
                {todayMalas} {t.mantras.malasLabel}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-muted">{t.home.allTimeTotal}</p>
              <p className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-primary tabular-nums leading-none">
                {allTimeTotal.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-muted tabular-nums">
                {allTimeMalas} {t.mantras.malasLabel}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-muted">{t.home.malaProgress}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-primary tabular-nums leading-none">
                {currentInMala} / {safeMalaSize}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-muted">{t.home.currentStreak}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-gold tabular-nums leading-none">
                {currentStreak} {currentStreak === 1 ? t.home.day : t.home.days}
              </p>
            </div>
          </div>

          {/* Daily Goal Progress Bar */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-secondary">{t.home.dailyGoal}</span>
              <span className="text-primary font-bold tabular-nums">
                {todayTotal.toLocaleString()} / {goalTarget.toLocaleString()} · {goalPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full overflow-hidden surface-subtle border border-hairline">
              <div
                className="h-full rounded-full transition-transform duration-200 origin-left"
                style={{
                  transform: `scaleX(${goalPct / 100})`,
                  background: 'linear-gradient(90deg, var(--accent-saffron), var(--accent-gold))',
                }}
              />
            </div>
          </div>

          <div className="border-t border-hairline" />

          {/* Quick Actions */}
          <div className="flex flex-col divide-y divide-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="min-h-[44px] flex items-center justify-between py-2.5 text-sm font-semibold text-primary hover:text-saffron transition-colors cursor-pointer group"
            >
              <span>{t.home.quickHistory}</span>
              <ArrowRight className="w-4 h-4 text-muted group-hover:text-saffron group-hover:translate-x-0.5 transition-all" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="min-h-[44px] flex items-center justify-between py-2.5 text-sm font-semibold text-primary hover:text-saffron transition-colors cursor-pointer group"
            >
              <span>{t.home.quickGoal}</span>
              <ArrowRight className="w-4 h-4 text-muted group-hover:text-saffron group-hover:translate-x-0.5 transition-all" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mantras')}
              className="min-h-[44px] flex items-center justify-between py-2.5 text-sm font-semibold text-primary hover:text-saffron transition-colors cursor-pointer group"
            >
              <span>{t.home.quickMantras}</span>
              <ArrowRight className="w-4 h-4 text-muted group-hover:text-saffron group-hover:translate-x-0.5 transition-all" />
            </button>
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={confirmResetOpen}
        title={t.home.resetConfirmTitle}
        body={t.home.resetConfirmBody}
        confirmLabel={t.home.confirmReset}
        cancelLabel={t.home.cancel}
        destructive={false}
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setConfirmResetOpen(false);
          onResetSession();
        }}
      />
    </div>
  );
}
