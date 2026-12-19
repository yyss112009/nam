import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from 'recharts';
import { Download } from 'lucide-react';
import type { Translations } from '../i18n';
import type { DailyProgress, LocalAppState, Mantra } from '../types';
import {
  buildChartSeries,
  exportHistoryAsCsv,
  exportHistoryAsJson,
  getCurrentMonthTotal,
  getRangeTotal,
  getTodayTotal,
} from '../utils/stats';

interface HistoryViewProps {
  t: Translations;
  state: LocalAppState;
  dailyProgress: Record<string, DailyProgress>;
  mantras: Mantra[];
  onStartJap: () => void;
}

export function HistoryView({
  t,
  state,
  dailyProgress,
  mantras,
  onStartJap,
}: HistoryViewProps) {
  const [range, setRange] = useState<'7' | '30' | '90' | 'all'>('7');
  const [mantraFilter, setMantraFilter] = useState<string>('all');

  const mantraNameMap = useMemo(() => new Map(mantras.map((m) => [m.id, m.name])), [mantras]);

  const todaySum = useMemo(
    () => getTodayTotal(dailyProgress, mantraFilter),
    [dailyProgress, mantraFilter],
  );
  const weekSum = useMemo(
    () => getRangeTotal(dailyProgress, 7, mantraFilter),
    [dailyProgress, mantraFilter],
  );
  const monthSum = useMemo(
    () => getCurrentMonthTotal(dailyProgress, mantraFilter),
    [dailyProgress, mantraFilter],
  );
  const allTimeSum = useMemo(() => {
    return Object.values(dailyProgress).reduce((sum, entry) => {
      if (mantraFilter !== 'all' && entry.mantraId !== mantraFilter) return sum;
      return sum + entry.totalCount;
    }, 0);
  }, [dailyProgress, mantraFilter]);

  const chartData = useMemo(
    () => buildChartSeries(dailyProgress, range, mantraFilter),
    [dailyProgress, range, mantraFilter],
  );

  const hasAnyData = useMemo(
    () => Object.values(dailyProgress).some((d) => d.totalCount > 0),
    [dailyProgress],
  );

  const filteredRows = useMemo(() => {
    return Object.values(dailyProgress)
      .filter((entry) => entry.totalCount > 0)
      .filter((entry) => (mantraFilter === 'all' ? true : entry.mantraId === mantraFilter))
      .sort((a, b) => b.localDate.localeCompare(a.localDate))
      .slice(0, 60);
  }, [dailyProgress, mantraFilter]);

  const perMantraSummary = useMemo(() => {
    const totals = new Map<string, { count: number; malas: number }>();
    for (const entry of Object.values(dailyProgress)) {
      if (entry.totalCount <= 0) continue;
      const cur = totals.get(entry.mantraId) || { count: 0, malas: 0 };
      totals.set(entry.mantraId, {
        count: cur.count + entry.totalCount,
        malas: cur.malas + entry.completedMalas,
      });
    }
    return Array.from(totals.entries())
      .map(([id, data]) => ({
        id,
        name: mantraNameMap.get(id) || id,
        count: data.count,
        malas: data.malas,
      }))
      .sort((a, b) => b.count - a.count);
  }, [dailyProgress, mantraNameMap]);

  const totalAcrossMantras = Math.max(
    1,
    perMantraSummary.reduce((sum, item) => sum + item.count, 0),
  );

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary text-balance">
            {t.history.title}
          </h1>
          <p className="text-sm text-secondary max-w-2xl">{t.history.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportHistoryAsCsv(dailyProgress, mantras)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl surface-glass text-xs font-medium text-primary hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.history.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={() => exportHistoryAsJson(state)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl surface-glass text-xs font-medium text-primary hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.history.exportJson}</span>
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl surface-glass w-fit">
          {(['7', '30', '90', 'all'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                range === r
                  ? 'bg-saffron text-white dark:text-[#160f2d]'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              {r === '7'
                ? t.history.range7
                : r === '30'
                  ? t.history.range30
                  : r === '90'
                    ? t.history.range90
                    : t.history.rangeAll}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="history-mantra-filter" className="text-xs font-medium text-secondary">
            {t.history.filterMantra}
          </label>
          <select
            id="history-mantra-filter"
            value={mantraFilter}
            onChange={(e) => setMantraFilter(e.target.value)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl surface-glass text-xs font-medium text-primary focus:outline-2"
          >
            <option value="all">{t.history.allMantras}</option>
            {mantras.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Strip */}
      <section className="surface-glass rounded-3xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <p className="text-xs font-medium text-muted">{t.history.today}</p>
          <p className="mt-1 font-display text-3xl font-bold text-primary tabular-nums">
            {todaySum.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted">{t.history.thisWeek}</p>
          <p className="mt-1 font-display text-3xl font-bold text-primary tabular-nums">
            {weekSum.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted">{t.history.thisMonth}</p>
          <p className="mt-1 font-display text-3xl font-bold text-primary tabular-nums">
            {monthSum.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted">{t.history.allTime}</p>
          <p className="mt-1 font-display text-3xl font-bold text-gold tabular-nums">
            {allTimeSum.toLocaleString()}
          </p>
        </div>
      </section>

      {!hasAnyData ? (
        <section className="surface-glass rounded-3xl p-10 text-center space-y-4">
          <h2 className="font-display text-2xl font-semibold text-primary">
            {t.history.emptyTitle}
          </h2>
          <p className="text-sm text-secondary max-w-md mx-auto leading-relaxed">
            {t.history.emptyBody}
          </p>
          <button
            type="button"
            onClick={onStartJap}
            className="mt-2 min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-saffron text-white dark:text-[#160f2d] text-sm font-semibold hover:opacity-90 cursor-pointer"
          >
            {t.history.startJapCta}
          </button>
        </section>
      ) : (
        <>
          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="surface-glass rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-primary">
                {t.history.trendChartTitle}
              </h2>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="saffronGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent-saffron)" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="var(--accent-saffron)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      axisLine={{ stroke: 'var(--border-hairline)' }}
                      tickLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-solid)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: '12px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name={t.history.countCol}
                      stroke="var(--accent-saffron)"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#saffronGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="surface-glass rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-primary">
                {t.history.malaChartTitle}
              </h2>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      axisLine={{ stroke: 'var(--border-hairline)' }}
                      tickLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-solid)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: '12px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="malas"
                      name={t.history.malasCol}
                      fill="var(--accent-gold)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Per-Mantra Breakdown & Date Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 surface-glass rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-primary">
                {t.history.perMantraTitle}
              </h2>
              <div className="space-y-4">
                {perMantraSummary.map((item) => {
                  const pct = Math.round((item.count / totalAcrossMantras) * 100);
                  return (
                    <div key={item.id} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="font-medium text-primary truncate">{item.name}</span>
                        <span className="text-xs text-secondary tabular-nums shrink-0">
                          {item.count.toLocaleString()} · {item.malas} {t.history.totalMalasWord}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full overflow-hidden surface-subtle border border-hairline">
                        <div
                          className="h-full rounded-full bg-saffron origin-left transition-transform duration-200"
                          style={{ transform: `scaleX(${pct / 100})` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="lg:col-span-7 surface-glass rounded-3xl p-6 space-y-4 overflow-hidden">
              <h2 className="font-display text-xl font-semibold text-primary">
                {t.history.dateLogTitle}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-hairline text-xs font-medium text-muted">
                      <th className="py-2.5 pr-4">{t.history.dateCol}</th>
                      <th className="py-2.5 pr-4">{t.history.mantraCol}</th>
                      <th className="py-2.5 pr-4 text-right">{t.history.countCol}</th>
                      <th className="py-2.5 text-right">{t.history.malasCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                    {filteredRows.map((row) => (
                      <tr key={row.id}>
                        <td className="py-3 pr-4 text-secondary tabular-nums whitespace-nowrap">
                          {row.localDate}
                        </td>
                        <td className="py-3 pr-4 text-primary font-medium">
                          {mantraNameMap.get(row.mantraId) || row.mantraId}
                        </td>
                        <td className="py-3 pr-4 text-right text-primary font-semibold tabular-nums">
                          {row.totalCount.toLocaleString()}
                        </td>
                        <td className="py-3 text-right text-gold tabular-nums">
                          {row.completedMalas}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
