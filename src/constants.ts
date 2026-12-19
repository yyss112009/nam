import type { Goal, LocalAppState, Mantra, UserPreferences } from './types';

export const STORAGE_KEY = 'naam_jap_counter_state_v1';
export const DEFAULT_MALA_SIZE = 108;
export const DEFAULT_DAILY_GOAL = 108;
export const MALA_PRESETS = [27, 54, 108, 216];

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const MAX_NAME_LEN = 60;
export const MAX_DESC_LEN = 200;
export const MAX_GOAL_TITLE_LEN = 80;

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetLocalDate(baseDateStr: string, deltaDays: number): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateString(dt);
}

export function createSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export function buildDailyProgressId(localDate: string, mantraId: string): string {
  const cleanMantra = mantraId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  return `${localDate}_${cleanMantra}`;
}

export function getStarterMantras(): Mantra[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'mantra_radha',
      name: 'Radha',
      nativeName: 'राधा',
      description: 'Calm repetition for focus and peace.',
      isArchived: false,
      totalCount: 0,
      completedMalas: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'mantra_ram',
      name: 'Ram',
      nativeName: 'राम',
      description: 'Steady daily practice.',
      isArchived: false,
      totalCount: 0,
      completedMalas: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'mantra_krishna',
      name: 'Krishna',
      nativeName: 'कृष्ण',
      description: 'Centered devotional chanting.',
      isArchived: false,
      totalCount: 0,
      completedMalas: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'mantra_shiv',
      name: 'Shiv',
      nativeName: 'शिव',
      description: 'Quiet meditation mantra.',
      isArchived: false,
      totalCount: 0,
      completedMalas: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function getDefaultPreferences(): UserPreferences {
  return {
    displayName: '',
    theme: 'devotional',
    language: 'en',
    malaSize: DEFAULT_MALA_SIZE,
    dailyGoalDefault: DEFAULT_DAILY_GOAL,
    soundEnabled: true,
    vibrationEnabled: true,
    bgBlurLevel: 26,
    activeMantraId: 'mantra_radha',
  };
}

export function getDefaultGoals(): Goal[] {
  const now = new Date().toISOString();
  const today = getLocalDateString();
  return [
    {
      id: 'goal_daily_default',
      mantraId: 'all',
      title: 'Daily 108 Jap',
      period: 'daily',
      targetCount: DEFAULT_DAILY_GOAL,
      startDate: today,
      endDate: '',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createInitialLocalState(): LocalAppState {
  const now = new Date().toISOString();
  const today = getLocalDateString();
  return {
    preferences: getDefaultPreferences(),
    mantras: getStarterMantras(),
    dailyProgress: {},
    goals: getDefaultGoals(),
    sessions: [],
    activeSession: {
      id: createSafeId('sess'),
      mantraId: 'mantra_radha',
      localDate: today,
      startedAt: now,
      count: 0,
      completedMalas: 0,
    },
    allTimeCount: 0,
    allTimeCompletedMalas: 0,
    lastSyncedAt: null,
  };
}
