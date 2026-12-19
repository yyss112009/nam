import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Cloud, Download, LogIn, LogOut, RefreshCw, Trash2, Volume2 } from 'lucide-react';
import { MALA_PRESETS, MAX_NAME_LEN } from '../constants';
import type { Translations } from '../i18n';
import type {
  LanguageCode,
  LocalAppState,
  SyncStatus,
  ThemeMode,
  UserPreferences,
} from '../types';
import { isVibrationSupported, playTapChime } from '../utils/feedback';
import { exportHistoryAsCsv, exportHistoryAsJson } from '../utils/stats';
import { ConfirmModal } from './ConfirmModal';

interface SettingsViewProps {
  t: Translations;
  preferences: UserPreferences;
  state: LocalAppState;
  user: User | null;
  syncStatus: SyncStatus;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
  onDeleteAllData: () => void;
}

export function SettingsView({
  t,
  preferences,
  state,
  user,
  syncStatus,
  onUpdatePreferences,
  onSignIn,
  onSignOut,
  onSyncNow,
  onDeleteAllData,
}: SettingsViewProps) {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [customMalaInput, setCustomMalaInput] = useState(String(preferences.malaSize));
  const vibrationSupported = isVibrationSupported();

  const applyCustomMala = () => {
    const num = Math.max(1, Math.min(1000, parseInt(customMalaInput, 10) || 108));
    setCustomMalaInput(String(num));
    onUpdatePreferences({ malaSize: num });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary text-balance">
          {t.settings.title}
        </h1>
        <p className="text-sm text-secondary max-w-2xl">
          {t.settings.subtitle} · {t.settings.savedNote}
        </p>
      </header>

      {/* Account & Cloud Sync */}
      <section className="surface-glass rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-primary flex items-center gap-2">
              <Cloud className="w-5 h-5 text-gold" />
              <span>{t.auth.accountHeading}</span>
            </h2>
            <p className="text-sm text-secondary leading-relaxed max-w-xl">
              {t.auth.accountDesc}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={onSyncNow}
                  disabled={syncStatus.state === 'syncing'}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-hairline text-xs font-semibold text-primary hover:bg-saffron-soft disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncStatus.state === 'syncing' ? 'animate-spin' : ''}`} />
                  <span>{t.auth.syncNow}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-hairline text-xs font-medium text-secondary hover:text-primary cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.auth.signOut}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-saffron text-white dark:text-[#160f2d] text-sm font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.auth.signIn}</span>
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-muted">
          {user
            ? `${user.displayName || user.email || 'Account'} · ${
                syncStatus.state === 'syncing'
                  ? t.auth.syncing
                  : syncStatus.state === 'error'
                    ? t.auth.syncError
                    : t.auth.cloudSynced
              }`
            : t.auth.guestMode}
        </p>
        <p className="text-xs text-muted leading-relaxed border-t border-hairline pt-3">
          {t.auth.privacyNote}
        </p>
      </section>

      {/* Greeting & Language */}
      <section className="surface-glass rounded-3xl p-6 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="pref-name" className="block text-sm font-semibold text-primary">
              {t.settings.displayNameLabel}
            </label>
            <input
              id="pref-name"
              type="text"
              maxLength={MAX_NAME_LEN}
              value={preferences.displayName}
              onChange={(e) => onUpdatePreferences({ displayName: e.target.value })}
              placeholder={t.settings.displayNamePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary focus:outline-2"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-primary">
              {t.settings.languageLabel}
            </span>
            <div className="inline-flex w-full p-1 rounded-2xl surface-subtle border border-hairline gap-1">
              {(
                [
                  { code: 'en', label: 'English' },
                  { code: 'mr', label: 'मराठी' },
                  { code: 'hi', label: 'हिंदी' },
                ] as { code: LanguageCode; label: string }[]
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onUpdatePreferences({ language: lang.code })}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    preferences.language === lang.code
                      ? 'bg-saffron text-white dark:text-[#160f2d]'
                      : 'text-secondary hover:text-primary'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Appearance & Theme */}
      <section className="surface-glass rounded-3xl p-6 sm:p-7 space-y-6">
        <h2 className="font-display text-2xl font-semibold text-primary">
          {t.settings.appearanceTitle}
        </h2>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-secondary">{t.settings.themeLabel}</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'light',
                  label: t.settings.themeLight,
                  swatchBg: '#f8f4ec',
                  swatchAccent: '#c2551a',
                },
                {
                  id: 'dark',
                  label: t.settings.themeDark,
                  swatchBg: '#0c0a18',
                  swatchAccent: '#ee8942',
                },
                {
                  id: 'devotional',
                  label: t.settings.themeDevotional,
                  swatchBg: '#140d28',
                  swatchAccent: '#e6bd62',
                },
              ] as { id: ThemeMode; label: string; swatchBg: string; swatchAccent: string }[]
            ).map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => onUpdatePreferences({ theme: theme.id })}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2.5 ${
                  preferences.theme === theme.id
                    ? 'bg-saffron text-white dark:text-[#140d28] border-transparent shadow-sm'
                    : 'border-hairline text-primary hover:border-gold-soft hover:bg-saffron-soft'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${theme.swatchBg} 50%, ${theme.swatchAccent} 50%)`,
                  }}
                />
                <span>{theme.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="pref-blur" className="font-medium text-secondary">
              {t.settings.bgBlurLabel}
            </label>
            <span className="text-primary font-semibold tabular-nums">
              {preferences.bgBlurLevel}%
            </span>
          </div>
          <input
            id="pref-blur"
            type="range"
            min={0}
            max={100}
            value={preferences.bgBlurLevel}
            onChange={(e) => onUpdatePreferences({ bgBlurLevel: Number(e.target.value) })}
            className="w-full accent-[var(--accent-saffron)] cursor-pointer"
          />
        </div>
      </section>

      {/* Mala & Goal Defaults */}
      <section className="surface-glass rounded-3xl p-6 sm:p-7 space-y-6">
        <h2 className="font-display text-2xl font-semibold text-primary">
          {t.settings.practiceTitle}
        </h2>

        <div className="space-y-3">
          <span className="block text-xs font-medium text-secondary">
            {t.settings.malaSizeLabel}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {MALA_PRESETS.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  setCustomMalaInput(String(size));
                  onUpdatePreferences({ malaSize: size });
                }}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-sm font-semibold tabular-nums cursor-pointer transition-colors ${
                  preferences.malaSize === size
                    ? 'bg-saffron text-white dark:text-[#160f2d] border-transparent'
                    : 'border-hairline text-primary hover:bg-saffron-soft'
                }`}
              >
                {size}
              </button>
            ))}
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={1000}
                value={customMalaInput}
                onChange={(e) => setCustomMalaInput(e.target.value)}
                onBlur={applyCustomMala}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') applyCustomMala();
                }}
                placeholder={t.settings.customMalaPlaceholder}
                aria-label={t.settings.customMalaPlaceholder}
                className="w-28 min-h-[42px] px-3 py-2 rounded-xl border border-hairline surface-subtle text-sm text-primary tabular-nums focus:outline-2"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 max-w-xs">
          <label htmlFor="pref-daily-goal" className="block text-xs font-medium text-secondary">
            {t.settings.dailyGoalLabel}
          </label>
          <input
            id="pref-daily-goal"
            type="number"
            min={1}
            max={1000000}
            value={preferences.dailyGoalDefault}
            onChange={(e) =>
              onUpdatePreferences({
                dailyGoalDefault: Math.max(1, Math.min(1000000, parseInt(e.target.value, 10) || 108)),
              })
            }
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline surface-subtle text-sm text-primary tabular-nums focus:outline-2"
          />
        </div>
      </section>

      {/* Sound & Vibration */}
      <section className="surface-glass rounded-3xl p-6 sm:p-7 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-primary">
          {t.settings.feedbackTitle}
        </h2>

        <div className="flex items-center justify-between gap-4 py-2 border-b border-hairline">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-primary">{t.settings.soundLabel}</p>
            <p className="text-xs text-secondary">{t.settings.soundDesc}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={playTapChime}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-hairline text-xs font-medium text-secondary hover:text-primary cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t.settings.testSound}</span>
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.soundEnabled}
              onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer ${
                preferences.soundEnabled ? 'bg-saffron' : 'surface-subtle border border-hairline'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                  preferences.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-2">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-primary">{t.settings.vibrationLabel}</p>
            <p className="text-xs text-secondary">
              {vibrationSupported ? t.settings.vibrationDesc : t.settings.vibrationUnsupported}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            disabled={!vibrationSupported}
            aria-checked={preferences.vibrationEnabled && vibrationSupported}
            onClick={() =>
              onUpdatePreferences({ vibrationEnabled: !preferences.vibrationEnabled })
            }
            className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer disabled:opacity-40 shrink-0 ${
              preferences.vibrationEnabled && vibrationSupported
                ? 'bg-saffron'
                : 'surface-subtle border border-hairline'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                preferences.vibrationEnabled && vibrationSupported
                  ? 'translate-x-5'
                  : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Data Management */}
      <section className="surface-glass rounded-3xl p-6 sm:p-7 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-primary">
          {t.settings.dataTitle}
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline">
          <p className="text-sm text-secondary">{t.settings.exportTitle}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportHistoryAsCsv(state.dailyProgress, state.mantras)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-hairline text-xs font-medium text-primary hover:bg-saffron-soft cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.history.exportCsv}</span>
            </button>
            <button
              type="button"
              onClick={() => exportHistoryAsJson(state)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-hairline text-xs font-medium text-primary hover:bg-saffron-soft cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.history.exportJson}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-secondary">{t.settings.dangerTitle}</p>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-500/40 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/10 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings.deleteAllBtn}</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmDeleteOpen}
        title={t.settings.deleteAllTitle}
        body={t.settings.deleteAllBody}
        confirmLabel={t.settings.confirmDeleteAll}
        cancelLabel={t.home.cancel}
        destructive
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          onDeleteAllData();
        }}
      />
    </div>
  );
}
