import { getLocalDateString, offsetLocalDate } from '../constants';
import type { DailyProgress, Goal, LocalAppState, Mantra } from '../types';

export interface StreakStats {
  currentStreak: number;
  bestStreak: number;
  totalActiveDays: number;
  practicedToday: boolean;
}

export function getDateTotalsMap(
  dailyProgress: Record<string, DailyProgress>,
  mantraFilter: string = 'all',
): Record<string, { count: number; malas: number }> {
  const map: Record<string, { count: number; malas: number }> = {};
  for (const entry of Object.values(dailyProgress)) {
    if (entry.totalCount <= 0) continue;
    if (mantraFilter !== 'all' && entry.mantraId !== mantraFilter) continue;
    if (!map[entry.localDate]) {
      map[entry.localDate] = { count: 0, malas: 0 };
    }
    map[entry.localDate].count += entry.totalCount;
    map[entry.localDate].malas += entry.completedMalas;
  }
  return map;
}

export function calculateStreakStats(dailyProgress: Record<string, DailyProgress>): StreakStats {
  const totalsByDate = getDateTotalsMap(dailyProgress, 'all');
  const activeDates = Object.keys(totalsByDate)
    .filter((d) => totalsByDate[d].count > 0)
    .sort();

  if (activeDates.length === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      totalActiveDays: 0,
      practicedToday: false,
    };
  }

  const today = getLocalDateString();
  const yesterday = offsetLocalDate(today, -1);
  const activeSet = new Set(activeDates);
  const practicedToday = activeSet.has(today);

  // Current streak: start from today if practiced, otherwise yesterday if practiced (keeps run alive calmly until day ends)
  let currentStreak = 0;
  let cursor = practicedToday ? today : activeSet.has(yesterday) ? yesterday : '';
  while (cursor && activeSet.has(cursor)) {
    currentStreak += 1;
    cursor = offsetLocalDate(cursor, -1);
  }

  // Best consecutive streak
  let bestStreak = 0;
  let running = 0;
  let prev = '';
  for (const d of activeDates) {
    if (prev && offsetLocalDate(prev, 1) === d) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > bestStreak) bestStreak = running;
    prev = d;
  }

  return {
    currentStreak,
    bestStreak,
    totalActiveDays: activeDates.length,
    practicedToday,
  };
}

export function getTodayTotal(
  dailyProgress: Record<string, DailyProgress>,
  mantraId: string = 'all',
  today: string = getLocalDateString(),
): number {
  let sum = 0;
  for (const entry of Object.values(dailyProgress)) {
    if (entry.localDate !== today) continue;
    if (mantraId !== 'all' && entry.mantraId !== mantraId) continue;
    sum += entry.totalCount;
  }
  return sum;
}

export function getTodayMalas(
  dailyProgress: Record<string, DailyProgress>,
  mantraId: string = 'all',
  today: string = getLocalDateString(),
): number {
  let sum = 0;
  for (const entry of Object.values(dailyProgress)) {
    if (entry.localDate !== today) continue;
    if (mantraId !== 'all' && entry.mantraId !== mantraId) continue;
    sum += entry.completedMalas;
  }
  return sum;
}

export function getRangeTotal(
  dailyProgress: Record<string, DailyProgress>,
  daysBack: number,
  mantraId: string = 'all',
): number {
  const today = getLocalDateString();
  const cutoff = offsetLocalDate(today, -(daysBack - 1));
  let sum = 0;
  for (const entry of Object.values(dailyProgress)) {
    if (entry.localDate < cutoff || entry.localDate > today) continue;
    if (mantraId !== 'all' && entry.mantraId !== mantraId) continue;
    sum += entry.totalCount;
  }
  return sum;
}

export function getCurrentMonthTotal(
  dailyProgress: Record<string, DailyProgress>,
  mantraId: string = 'all',
): number {
  const today = getLocalDateString();
  const prefix = today.slice(0, 7); // YYYY-MM
  let sum = 0;
  for (const entry of Object.values(dailyProgress)) {
    if (!entry.localDate.startsWith(prefix)) continue;
    if (mantraId !== 'all' && entry.mantraId !== mantraId) continue;
    sum += entry.totalCount;
  }
  return sum;
}

export function computeGoalProgress(
  goal: Goal,
  dailyProgress: Record<string, DailyProgress>,
): { current: number; pct: number; reached: boolean } {
  const today = getLocalDateString();
  let current = 0;

  if (goal.period === 'daily') {
    current = getTodayTotal(dailyProgress, goal.mantraId, today);
  } else if (goal.period === 'weekly') {
    current = getRangeTotal(dailyProgress, 7, goal.mantraId);
  } else if (goal.period === 'monthly') {
    current = getCurrentMonthTotal(dailyProgress, goal.mantraId);
  } else {
    for (const entry of Object.values(dailyProgress)) {
      if (goal.mantraId !== 'all' && entry.mantraId !== goal.mantraId) continue;
      if (entry.localDate < goal.startDate) continue;
      if (goal.endDate && entry.localDate > goal.endDate) continue;
      current += entry.totalCount;
    }
  }

  const pct = Math.min(100, Math.round((current / Math.max(1, goal.targetCount)) * 100));
  return { current, pct, reached: current >= goal.targetCount };
}

export interface ChartPoint {
  date: string;
  label: string;
  count: number;
  malas: number;
}

export function buildChartSeries(
  dailyProgress: Record<string, DailyProgress>,
  range: '7' | '30' | '90' | 'all',
  mantraFilter: string,
): ChartPoint[] {
  const today = getLocalDateString();
  const totalsMap = getDateTotalsMap(dailyProgress, mantraFilter);

  const formatShort = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  if (range === 'all') {
    const keys = Object.keys(totalsMap).sort();
    if (keys.length === 0) return [];
    return keys.map((date) => ({
      date,
      label: formatShort(date),
      count: totalsMap[date].count,
      malas: totalsMap[date].malas,
    }));
  }

  const numDays = Number(range);
  const series: ChartPoint[] = [];
  for (let i = numDays - 1; i >= 0; i -= 1) {
    const d = offsetLocalDate(today, -i);
    const entry = totalsMap[d] || { count: 0, malas: 0 };
    series.push({
      date: d,
      label: formatShort(d),
      count: entry.count,
      malas: entry.malas,
    });
  }
  return series;
}

export function exportHistoryAsJson(state: LocalAppState): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    preferences: state.preferences,
    allTimeCount: state.allTimeCount,
    allTimeCompletedMalas: state.allTimeCompletedMalas,
    mantras: state.mantras,
    goals: state.goals,
    dailyProgress: Object.values(state.dailyProgress).sort((a, b) =>
      b.localDate.localeCompare(a.localDate),
    ),
    sessions: state.sessions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `naam-jap-history-${getLocalDateString()}.json`);
}

export function exportHistoryAsCsv(
  dailyProgress: Record<string, DailyProgress>,
  mantras: Mantra[],
): void {
  const mantraMap = new Map(mantras.map((m) => [m.id, m.name]));
  const rows = Object.values(dailyProgress)
    .filter((entry) => entry.totalCount > 0)
    .sort((a, b) => b.localDate.localeCompare(a.localDate));

  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const lines = [
    ['Date', 'Mantra', 'Count', 'CompletedMalas'].join(','),
    ...rows.map((r) =>
      [
        r.localDate,
        escapeCsv(mantraMap.get(r.mantraId) || r.mantraId),
        String(r.totalCount),
        String(r.completedMalas),
      ].join(','),
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `naam-jap-history-${getLocalDateString()}.csv`);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
