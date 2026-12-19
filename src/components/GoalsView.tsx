import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getLocalDateString, MAX_GOAL_TITLE_LEN } from '../constants';
import type { Translations } from '../i18n';
import type { DailyProgress, Goal, GoalPeriod, Mantra } from '../types';
import { computeGoalProgress, type StreakStats } from '../utils/stats';

interface GoalsViewProps {
  t: Translations;
  goals: Goal[];
  mantras: Mantra[];
  dailyProgress: Record<string, DailyProgress>;
  streakStats: StreakStats;
  onAddGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDeleteGoal: (id: string) => void;
}

export function GoalsView({
  t,
  goals,
  mantras,
  dailyProgress,
  streakStats,
  onAddGoal,
  onDeleteGoal,
}: GoalsViewProps) {
  const [title, setTitle] = useState('');
  const [mantraId, setMantraId] = useState('all');
  const [period, setPeriod] = useState<GoalPeriod>('daily');
  const [targetCount, setTargetCount] = useState('108');
  const [endDate, setEndDate] = useState('');

  const mantraNameMap = new Map(mantras.map((m) => [m.id, m.name]));

  const periodLabel = (p: GoalPeriod) => {
    switch (p) {
      case 'daily':
        return t.goals.periodDaily;
      case 'weekly':
        return t.goals.periodWeekly;
      case 'monthly':
        return t.goals.periodMonthly;
      default:
        return t.goals.periodCustom;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericTarget = Math.max(1, Math.min(10000000, parseInt(targetCount, 10) || 108));
    const trimmedTitle = title.trim() || `${periodLabel(period)} ${numericTarget}`;
    onAddGoal({
      mantraId,
      title: trimmedTitle.slice(0, MAX_GOAL_TITLE_LEN),
      period,
      targetCount: numericTarget,
      startDate: getLocalDateString(),
      endDate: period === 'custom' ? endDate : '',
      active: true,
    });
    setTitle('');
    setTargetCount('108');
    setEndDate('');
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      <header className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary text-balance">
          {t.goals.title}
        </h1>
        <p className="text-sm text-secondary max-w-2xl">{t.goals.subtitle}</p>
      </header>

      {/* Streak Overview */}
      <section className="surface-glass rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-medium text-muted">{t.goals.streakCardTitle}</p>
            <p className="mt-1.5 font-display text-4xl font-bold text-gold tabular-nums leading-none">
              {streakStats.currentStreak}{' '}
              <span className="text-xl font-medium text-secondary">
                {streakStats.currentStreak === 1 ? t.home.day : t.home.days}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">{t.goals.bestStreak}</p>
            <p className="mt-1.5 font-display text-4xl font-bold text-primary tabular-nums leading-none">
              {streakStats.bestStreak}{' '}
              <span className="text-xl font-medium text-secondary">
                {streakStats.bestStreak === 1 ? t.home.day : t.home.days}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">{t.goals.activeDaysTotal}</p>
            <p className="mt-1.5 font-display text-4xl font-bold text-primary tabular-nums leading-none">
              {streakStats.totalActiveDays}
            </p>
          </div>
        </div>

        <div className="border-t border-hairline pt-4 space-y-1">
          <p className="text-sm text-primary">
            {streakStats.currentStreak > 0
              ? t.goals.streakEncouragementActive
              : t.goals.streakEncouragementZero}
          </p>
          <p className="text-xs text-muted leading-relaxed">
            <strong className="font-medium text-secondary">{t.goals.streakRuleTitle}:</strong>{' '}
            {t.goals.streakRuleBody}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Create Goal Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 surface-glass rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-primary">
            {t.goals.createTitle}
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="goal-title" className="block text-xs font-medium text-secondary">
              {t.goals.goalTitleLabel}
            </label>
            <input
              id="goal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_GOAL_TITLE_LEN}
              placeholder={t.goals.goalTitlePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="goal-period" className="block text-xs font-medium text-secondary">
                {t.goals.periodLabel}
              </label>
              <select
                id="goal-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as GoalPeriod)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
              >
                <option value="daily">{t.goals.periodDaily}</option>
                <option value="weekly">{t.goals.periodWeekly}</option>
                <option value="monthly">{t.goals.periodMonthly}</option>
                <option value="custom">{t.goals.periodCustom}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="goal-target" className="block text-xs font-medium text-secondary">
                {t.goals.targetLabel}
              </label>
              <input
                id="goal-target"
                type="number"
                min={1}
                max={10000000}
                required
                value={targetCount}
                onChange={(e) => setTargetCount(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary tabular-nums focus:outline-2"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="goal-mantra" className="block text-xs font-medium text-secondary">
              {t.goals.mantraScopeLabel}
            </label>
            <select
              id="goal-mantra"
              value={mantraId}
              onChange={(e) => setMantraId(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
            >
              <option value="all">{t.goals.allMantras}</option>
              {mantras
                .filter((m) => !m.isArchived)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </select>
          </div>

          {period === 'custom' && (
            <div className="space-y-1.5">
              <label htmlFor="goal-end" className="block text-xs font-medium text-secondary">
                {t.goals.endDateLabel}
              </label>
              <input
                id="goal-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary tabular-nums focus:outline-2"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-saffron text-white dark:text-[#160f2d] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.goals.addGoalBtn}</span>
          </button>
        </form>

        {/* Goals List */}
        <section className="lg:col-span-7 surface-glass rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-primary">
            {t.goals.activeGoals}
          </h2>

          {goals.length === 0 ? (
            <p className="py-8 text-center text-sm text-secondary">{t.goals.emptyGoals}</p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {goals.map((g) => {
                const { current, pct, reached } = computeGoalProgress(g, dailyProgress);
                const scopeLabel =
                  g.mantraId === 'all'
                    ? t.goals.allMantras
                    : mantraNameMap.get(g.mantraId) || g.mantraId;

                return (
                  <div key={g.id} className="py-5 first:pt-2 last:pb-1 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-primary">{g.title}</h3>
                        <p className="mt-0.5 text-xs text-muted">
                          {periodLabel(g.period)} · {scopeLabel} ·{' '}
                          <span className={reached ? 'text-gold font-medium' : ''}>
                            {reached ? t.goals.achieved : t.goals.inProgress}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(g.id)}
                        aria-label={t.goals.deleteGoal}
                        className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-hairline text-secondary hover:text-red-500 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-baseline justify-between text-xs tabular-nums">
                        <span className="text-secondary">
                          {current.toLocaleString()} / {g.targetCount.toLocaleString()}
                        </span>
                        <span className="font-semibold text-primary">{pct}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full overflow-hidden surface-subtle border border-hairline">
                        <div
                          className="h-full rounded-full transition-transform duration-200 origin-left"
                          style={{
                            transform: `scaleX(${pct / 100})`,
                            backgroundColor: reached ? 'var(--accent-gold)' : 'var(--accent-saffron)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
