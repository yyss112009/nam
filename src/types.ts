export type ThemeMode = 'light' | 'dark' | 'devotional';
export type LanguageCode = 'en' | 'mr' | 'hi';
export type AppView = 'counter' | 'history' | 'goals' | 'mantras' | 'settings';
export type GoalPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface Mantra {
  id: string;
  name: string;
  nativeName: string;
  description: string;
  isArchived: boolean;
  totalCount: number;
  completedMalas: number;
  createdAt: string;
  updatedAt: string;
}

export interface DailyProgress {
  id: string; // `${localDate}_${mantraId}`
  mantraId: string;
  localDate: string; // YYYY-MM-DD in user's local timezone
  totalCount: number;
  completedMalas: number;
  updatedAt: string;
}

export interface Goal {
  id: string;
  mantraId: string; // 'all' or specific mantra id
  title: string;
  period: GoalPeriod;
  targetCount: number;
  startDate: string;
  endDate: string; // '' when open-ended
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JapSession {
  id: string;
  mantraId: string;
  localDate: string;
  startedAt: string;
  endedAt: string;
  count: number;
  completedMalas: number;
  createdAt: string;
}

export interface UserPreferences {
  displayName: string;
  theme: ThemeMode;
  language: LanguageCode;
  malaSize: number;
  dailyGoalDefault: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  bgBlurLevel: number; // 0 to 100
  activeMantraId: string;
}

export interface UndoEntry {
  mantraId: string;
  localDate: string;
  previousSessionCount: number;
  malaCompleted: boolean;
}

export interface LocalAppState {
  preferences: UserPreferences;
  mantras: Mantra[];
  dailyProgress: Record<string, DailyProgress>;
  goals: Goal[];
  sessions: JapSession[];
  activeSession: {
    id: string;
    mantraId: string;
    localDate: string;
    startedAt: string;
    count: number;
    completedMalas: number;
  };
  allTimeCount: number;
  allTimeCompletedMalas: number;
  lastSyncedAt: string | null;
}

export interface SyncStatus {
  state: 'guest' | 'syncing' | 'synced' | 'error';
  message?: string;
}
