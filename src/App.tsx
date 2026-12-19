import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { BarChart3, BookOpen, CircleDot, Settings, Target } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ConfirmModal } from './components/ConfirmModal';
import { CounterView } from './components/CounterView';
import { GoalsView } from './components/GoalsView';
import { HistoryView } from './components/HistoryView';
import { MantrasView } from './components/MantrasView';
import { SettingsView } from './components/SettingsView';
import {
  buildDailyProgressId,
  createInitialLocalState,
  createSafeId,
  getLocalDateString,
  STORAGE_KEY,
} from './constants';
import { auth, googleProvider, testFirestoreConnection } from './firebase';
import { TRANSLATIONS } from './i18n';
import {
  deleteAllCloudUserData,
  deleteCloudSubdoc,
  loadCloudState,
  mergeLocalAndCloudStates,
  pushProfileAndEntitiesToCloud,
  saveSessionToCloud,
} from './services/cloudSync';
import type {
  AppView,
  Goal,
  JapSession,
  LocalAppState,
  Mantra,
  SyncStatus,
  UndoEntry,
  UserPreferences,
} from './types';
import {
  playMalaCompleteChord,
  playTapChime,
  triggerGentleVibration,
} from './utils/feedback';
import { calculateStreakStats, getTodayMalas, getTodayTotal } from './utils/stats';

function loadLocalState(): LocalAppState {
  if (typeof window === 'undefined') return createInitialLocalState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialLocalState();
    const parsed = JSON.parse(raw) as Partial<LocalAppState>;
    const base = createInitialLocalState();
    const mantras =
      Array.isArray(parsed.mantras) && parsed.mantras.length > 0 ? parsed.mantras : base.mantras;
    const preferences: UserPreferences = {
      ...base.preferences,
      ...(parsed.preferences || {}),
    };
    const activeValid = mantras.some((m) => m.id === preferences.activeMantraId && !m.isArchived);
    if (!activeValid) {
      const firstActive = mantras.find((m) => !m.isArchived) || mantras[0];
      preferences.activeMantraId = firstActive.id;
    }

    const today = getLocalDateString();
    const prevActiveSession = parsed.activeSession || base.activeSession;
    const activeSession =
      prevActiveSession.localDate === today
        ? { ...prevActiveSession, mantraId: preferences.activeMantraId }
        : {
            id: createSafeId('sess'),
            mantraId: preferences.activeMantraId,
            localDate: today,
            startedAt: new Date().toISOString(),
            count: 0,
            completedMalas: 0,
          };

    return {
      preferences,
      mantras,
      dailyProgress: parsed.dailyProgress || {},
      goals: Array.isArray(parsed.goals) ? parsed.goals : base.goals,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      activeSession,
      allTimeCount: Number(parsed.allTimeCount || 0),
      allTimeCompletedMalas: Number(parsed.allTimeCompletedMalas || 0),
      lastSyncedAt: parsed.lastSyncedAt || null,
    };
  } catch {
    return createInitialLocalState();
  }
}

export default function App() {
  const [state, setState] = useState<LocalAppState>(() => loadLocalState());
  const [view, setView] = useState<AppView>('counter');
  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [haloKey, setHaloKey] = useState(0);
  const [completionNotice, setCompletionNotice] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({ state: 'guest' });
  const [pendingMergeCloud, setPendingMergeCloud] = useState<LocalAppState | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const syncTimerRef = useRef<number | null>(null);
  const hydratedForUidRef = useRef<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[state.preferences.language] || TRANSLATIONS.en;

  // Apply theme classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-devotional');
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else if (state.preferences.theme === 'devotional') {
      root.classList.add('dark', 'theme-devotional');
    }
    root.lang = state.preferences.language;
  }, [state.preferences.theme, state.preferences.language]);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
  }, [state]);

  // Startup Firestore connection check & auth listener
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        hydratedForUidRef.current = null;
        setSyncStatus({ state: 'guest' });
      }
    });
    return () => unsub();
  }, []);

  // Load cloud state once when user signs in
  useEffect(() => {
    if (!authReady || !user) return;
    if (hydratedForUidRef.current === user.uid) return;
    hydratedForUidRef.current = user.uid;

    let cancelled = false;
    setSyncStatus({ state: 'syncing' });

    loadCloudState(user.uid)
      .then(async (cloud) => {
        if (cancelled) return;
        const local = stateRef.current;

        if (!cloud) {
          await pushProfileAndEntitiesToCloud(user.uid, local, true);
          if (!cancelled) {
            setState((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
            setSyncStatus({ state: 'synced' });
          }
          return;
        }

        if (local.allTimeCount > 0 && cloud.allTimeCount > 0 && !local.lastSyncedAt) {
          setPendingMergeCloud(cloud);
          setSyncStatus({ state: 'synced' });
          return;
        }

        if (local.allTimeCount > 0 && cloud.allTimeCount === 0) {
          const merged = mergeLocalAndCloudStates(local, cloud);
          setState(merged);
          await pushProfileAndEntitiesToCloud(user.uid, merged, false);
          if (!cancelled) setSyncStatus({ state: 'synced' });
          return;
        }

        setState(cloud);
        setSyncStatus({ state: 'synced' });
      })
      .catch(() => {
        if (!cancelled) setSyncStatus({ state: 'error' });
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Debounced cloud backup on state changes (prevents write-per-tap quota burn)
  const scheduleCloudSync = useCallback((uid: string) => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    setSyncStatus({ state: 'syncing' });
    syncTimerRef.current = window.setTimeout(() => {
      pushProfileAndEntitiesToCloud(uid, stateRef.current, false)
        .then(() => {
          setState((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
          setSyncStatus({ state: 'synced' });
        })
        .catch(() => {
          setSyncStatus({ state: 'error' });
        });
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const showTransientNotice = useCallback((msg: string, isCompletion = false) => {
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    if (isCompletion) {
      setCompletionNotice(msg);
      setStatusNotice(null);
    } else {
      setStatusNotice(msg);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setCompletionNotice(null);
      setStatusNotice(null);
    }, isCompletion ? 3600 : 2400);
  }, []);

  const activeMantras = useMemo(
    () => state.mantras.filter((m) => !m.isArchived),
    [state.mantras],
  );

  const activeMantra = useMemo(() => {
    return (
      activeMantras.find((m) => m.id === state.preferences.activeMantraId) ||
      activeMantras[0] ||
      state.mantras[0]
    );
  }, [activeMantras, state.mantras, state.preferences.activeMantraId]);

  const streakStats = useMemo(
    () => calculateStreakStats(state.dailyProgress),
    [state.dailyProgress],
  );

  const todayTotal = useMemo(
    () => getTodayTotal(state.dailyProgress, 'all'),
    [state.dailyProgress],
  );

  const todayMalas = useMemo(
    () => getTodayMalas(state.dailyProgress, 'all'),
    [state.dailyProgress],
  );

  const activeDailyGoalTarget = useMemo(() => {
    const dailyGoal = state.goals.find((g) => g.active && g.period === 'daily' && g.mantraId === 'all');
    return dailyGoal ? dailyGoal.targetCount : state.preferences.dailyGoalDefault;
  }, [state.goals, state.preferences.dailyGoalDefault]);

  // Core Tap Handler — increments by exactly 1 immediately with zero network wait
  const handleTap = useCallback(() => {
    const prev = stateRef.current;
    const now = new Date().toISOString();
    const today = getLocalDateString();
    const mSize = Math.max(1, prev.preferences.malaSize);
    const targetMantra =
      prev.mantras.find((m) => m.id === prev.preferences.activeMantraId && !m.isArchived) ||
      prev.mantras.find((m) => !m.isArchived) ||
      prev.mantras[0];

    const isSameSession =
      prev.activeSession.localDate === today && prev.activeSession.mantraId === targetMantra.id;
    const prevSessionCount = isSameSession ? prev.activeSession.count : 0;
    const prevSessionMalas = isSameSession ? prev.activeSession.completedMalas : 0;
    const nextSessionCount = prevSessionCount + 1;
    const malaCompleted = nextSessionCount % mSize === 0;

    const dpKey = buildDailyProgressId(today, targetMantra.id);
    const existingDp = prev.dailyProgress[dpKey] || {
      id: dpKey,
      mantraId: targetMantra.id,
      localDate: today,
      totalCount: 0,
      completedMalas: 0,
      updatedAt: now,
    };

    const nextState: LocalAppState = {
      ...prev,
      mantras: prev.mantras.map((m) =>
        m.id === targetMantra.id
          ? {
              ...m,
              totalCount: m.totalCount + 1,
              completedMalas: m.completedMalas + (malaCompleted ? 1 : 0),
              updatedAt: now,
            }
          : m,
      ),
      dailyProgress: {
        ...prev.dailyProgress,
        [dpKey]: {
          ...existingDp,
          totalCount: existingDp.totalCount + 1,
          completedMalas: existingDp.completedMalas + (malaCompleted ? 1 : 0),
          updatedAt: now,
        },
      },
      activeSession: {
        id: isSameSession ? prev.activeSession.id : createSafeId('sess'),
        mantraId: targetMantra.id,
        localDate: today,
        startedAt: isSameSession ? prev.activeSession.startedAt : now,
        count: nextSessionCount,
        completedMalas: prevSessionMalas + (malaCompleted ? 1 : 0),
      },
      allTimeCount: prev.allTimeCount + 1,
      allTimeCompletedMalas: prev.allTimeCompletedMalas + (malaCompleted ? 1 : 0),
    };

    stateRef.current = nextState;
    setState(nextState);
    setUndoStack((stack) => [
      ...stack.slice(-39),
      {
        mantraId: targetMantra.id,
        localDate: today,
        previousSessionCount: prevSessionCount,
        malaCompleted,
      },
    ]);

    const prefs = prev.preferences;
    if (malaCompleted) {
      setHaloKey((k) => k + 1);
      if (prefs.soundEnabled) playMalaCompleteChord();
      if (prefs.vibrationEnabled) triggerGentleVibration([24, 50, 24]);
      const msg = t.home.malaCompleteBody
        .replace('{size}', String(mSize))
        .replace('{mantra}', targetMantra.name);
      showTransientNotice(`${t.home.malaCompleteTitle} · ${msg}`, true);
    } else {
      if (prefs.soundEnabled) playTapChime();
      if (prefs.vibrationEnabled) triggerGentleVibration(12);
    }

    if (user && !pendingMergeCloud) {
      scheduleCloudSync(user.uid);
    }
  }, [scheduleCloudSync, showTransientNotice, t.home.malaCompleteBody, t.home.malaCompleteTitle, user, pendingMergeCloud]);

  // Undo latest valid tap
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    const now = new Date().toISOString();

    setState((prev) => {
      const dpKey = buildDailyProgressId(last.localDate, last.mantraId);
      const existingDp = prev.dailyProgress[dpKey];
      const nextDailyProgress = { ...prev.dailyProgress };
      if (existingDp) {
        const nextCount = Math.max(0, existingDp.totalCount - 1);
        const nextMalas = Math.max(0, existingDp.completedMalas - (last.malaCompleted ? 1 : 0));
        if (nextCount === 0) {
          delete nextDailyProgress[dpKey];
        } else {
          nextDailyProgress[dpKey] = {
            ...existingDp,
            totalCount: nextCount,
            completedMalas: nextMalas,
            updatedAt: now,
          };
        }
      }

      const nextMantras = prev.mantras.map((m) =>
        m.id === last.mantraId
          ? {
              ...m,
              totalCount: Math.max(0, m.totalCount - 1),
              completedMalas: Math.max(0, m.completedMalas - (last.malaCompleted ? 1 : 0)),
              updatedAt: now,
            }
          : m,
      );

      const isCurrentSession =
        prev.activeSession.mantraId === last.mantraId &&
        prev.activeSession.localDate === last.localDate;

      return {
        ...prev,
        mantras: nextMantras,
        dailyProgress: nextDailyProgress,
        activeSession: isCurrentSession
          ? {
              ...prev.activeSession,
              count: Math.max(0, prev.activeSession.count - 1),
              completedMalas: Math.max(
                0,
                prev.activeSession.completedMalas - (last.malaCompleted ? 1 : 0),
              ),
            }
          : prev.activeSession,
        allTimeCount: Math.max(0, prev.allTimeCount - 1),
        allTimeCompletedMalas: Math.max(
          0,
          prev.allTimeCompletedMalas - (last.malaCompleted ? 1 : 0),
        ),
      };
    });

    if (user && !pendingMergeCloud) {
      scheduleCloudSync(user.uid);
    }
  }, [scheduleCloudSync, undoStack, user, pendingMergeCloud]);

  // Save current session snapshot to sessions history and start fresh session
  const handleSaveSession = useCallback(() => {
    const cur = stateRef.current.activeSession;
    if (cur.count <= 0) {
      showTransientNotice(t.home.nothingToSave);
      return;
    }
    const now = new Date().toISOString();
    const record: JapSession = {
      id: cur.id,
      mantraId: cur.mantraId,
      localDate: cur.localDate,
      startedAt: cur.startedAt,
      endedAt: now,
      count: cur.count,
      completedMalas: cur.completedMalas,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      sessions: [record, ...prev.sessions.filter((s) => s.id !== record.id)].slice(0, 100),
      activeSession: {
        id: createSafeId('sess'),
        mantraId: prev.preferences.activeMantraId,
        localDate: getLocalDateString(),
        startedAt: now,
        count: 0,
        completedMalas: 0,
      },
    }));
    setUndoStack([]);
    showTransientNotice(t.home.sessionSaved);

    if (user && !pendingMergeCloud) {
      saveSessionToCloud(user.uid, record).catch(() => {
        setSyncStatus({ state: 'error' });
      });
    }
  }, [showTransientNotice, t.home.nothingToSave, t.home.sessionSaved, user, pendingMergeCloud]);

  // Reset only current session display (preserves daily/all-time history)
  const handleResetSession = useCallback(() => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      activeSession: {
        id: createSafeId('sess'),
        mantraId: prev.preferences.activeMantraId,
        localDate: getLocalDateString(),
        startedAt: now,
        count: 0,
        completedMalas: 0,
      },
    }));
    setUndoStack([]);
  }, []);

  const handleSelectMantra = useCallback(
    (mantraId: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        if (prev.preferences.activeMantraId === mantraId) return prev;
        return {
          ...prev,
          preferences: { ...prev.preferences, activeMantraId: mantraId },
          activeSession: {
            id: createSafeId('sess'),
            mantraId,
            localDate: getLocalDateString(),
            startedAt: now,
            count: 0,
            completedMalas: 0,
          },
        };
      });
      setUndoStack([]);
      if (user && !pendingMergeCloud) scheduleCloudSync(user.uid);
    },
    [scheduleCloudSync, user, pendingMergeCloud],
  );

  const handleAddMantra = useCallback(
    (name: string, nativeName: string, description: string) => {
      const now = new Date().toISOString();
      const newMantra: Mantra = {
        id: createSafeId('mantra'),
        name,
        nativeName,
        description,
        isArchived: false,
        totalCount: 0,
        completedMalas: 0,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        mantras: [...prev.mantras, newMantra],
      }));
      if (user && !pendingMergeCloud) scheduleCloudSync(user.uid);
    },
    [scheduleCloudSync, user, pendingMergeCloud],
  );

  const handleUpdateMantra = useCallback(
    (id: string, name: string, nativeName: string, description: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        mantras: prev.mantras.map((m) =>
          m.id === id ? { ...m, name, nativeName, description, updatedAt: now } : m,
        ),
      }));
      if (user && !pendingMergeCloud) scheduleCloudSync(user.uid);
    },
    [scheduleCloudSync, user, pendingMergeCloud],
  );

  const handleToggleArchiveMantra = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const nextMantras = prev.mantras.map((m) =>
          m.id === id ? { ...m, isArchived: !m.isArchived, updatedAt: now } : m,
        );
        let nextActive = prev.preferences.activeMantraId;
        if (nextActive === id) {
          const replacement = nextMantras.find((m) => !m.isArchived);
          if (replacement) nextActive = replacement.id;
        }
        return {
          ...prev,
          mantras: nextMantras,
          preferences: { ...prev.preferences, activeMantraId: nextActive },
        };
      });
      if (user && !pendingMergeCloud) scheduleCloudSync(user.uid);
    },
    [scheduleCloudSync, user, pendingMergeCloud],
  );

  const handleDeleteMantra = useCallback(
    (id: string) => {
      setState((prev) => {
        const remaining = prev.mantras.filter((m) => m.id !== id);
        const finalMantras = remaining.length > 0 ? remaining : prev.mantras;
        let nextActive = prev.preferences.activeMantraId;
        if (nextActive === id) {
          const first = finalMantras.find((m) => !m.isArchived) || finalMantras[0];
          nextActive = first.id;
        }
        return {
          ...prev,
          mantras: finalMantras,
          preferences: { ...prev.preferences, activeMantraId: nextActive },
        };
      });
      if (user && !pendingMergeCloud) {
        deleteCloudSubdoc(user.uid, 'mantras', id).catch(() => {
          setSyncStatus({ state: 'error' });
        });
      }
    },
    [user, pendingMergeCloud],
  );

  const handleAddGoal = useCallback(
    (input: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newGoal: Goal = {
        ...input,
        id: createSafeId('goal'),
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        goals: [newGoal, ...prev.goals],
      }));
      if (user && !pendingMergeCloud) scheduleCloudSync(user.uid);
    },
    [scheduleCloudSync, user, pendingMergeCloud],
  );

  const handleDeleteGoal = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
      if (user && !pendingMergeCloud) {
        deleteCloudSubdoc(user.uid, 'goals', id).catch(() => {
          setSyncStatus({ state: 'error' });
        });
      }
    },
    [user, pendingMergeCloud],
  );

  const handleUpdatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      }));
      if (user && !pendingMergeCloud) scheduleCloudSync(user.uid);
    },
    [scheduleCloudSync, user, pendingMergeCloud],
  );

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      /* user cancelled or blocked popup */
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
    try {
      await signOut(auth);
      hydratedForUidRef.current = null;
      setSyncStatus({ state: 'guest' });
    } catch {
      /* ignore */
    }
  }, []);

  const handleSyncNow = useCallback(async () => {
    if (!user) return;
    setSyncStatus({ state: 'syncing' });
    try {
      await pushProfileAndEntitiesToCloud(user.uid, stateRef.current, false);
      setState((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
      setSyncStatus({ state: 'synced' });
    } catch {
      setSyncStatus({ state: 'error' });
    }
  }, [user]);

  const handleMergeConfirm = useCallback(async () => {
    if (!user || !pendingMergeCloud) return;
    const merged = mergeLocalAndCloudStates(stateRef.current, pendingMergeCloud);
    setPendingMergeCloud(null);
    setState(merged);
    setSyncStatus({ state: 'syncing' });
    try {
      await pushProfileAndEntitiesToCloud(user.uid, merged, false);
      setSyncStatus({ state: 'synced' });
    } catch {
      setSyncStatus({ state: 'error' });
    }
  }, [pendingMergeCloud, user]);

  const handleKeepCloudOnly = useCallback(() => {
    if (!pendingMergeCloud) return;
    setState(pendingMergeCloud);
    setPendingMergeCloud(null);
    setSyncStatus({ state: 'synced' });
  }, [pendingMergeCloud]);

  const handleDeleteAllData = useCallback(async () => {
    if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
    const fresh = createInitialLocalState();
    setState((prev) => ({
      ...fresh,
      preferences: {
        ...fresh.preferences,
        language: prev.preferences.language,
        theme: prev.preferences.theme,
      },
    }));
    setUndoStack([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (user) {
      setSyncStatus({ state: 'syncing' });
      try {
        await deleteAllCloudUserData(user.uid);
        setSyncStatus({ state: 'synced' });
      } catch {
        setSyncStatus({ state: 'error' });
      }
    }
  }, [user]);

  const navItems: { id: AppView; label: string; icon: typeof CircleDot }[] = [
    { id: 'counter', label: t.nav.counter, icon: CircleDot },
    { id: 'history', label: t.nav.history, icon: BarChart3 },
    { id: 'goals', label: t.nav.goals, icon: Target },
    { id: 'mantras', label: t.nav.mantras, icon: BookOpen },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col text-primary">
        <AmbientBackdrop blurLevel={state.preferences.bgBlurLevel} />

        {/* Desktop & Mobile Top Navigation Bar (Strict 3-zone contract) */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 surface-glass border-x-0 border-t-0">
          <div className="max-w-6xl h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand wordmark */}
            <button
              type="button"
              onClick={() => setView('counter')}
              className="font-display text-2xl font-bold tracking-tight text-primary whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.appName}
            </button>

            {/* Zone 2: Concise single-line nav links (desktop) */}
            <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
              {navItems.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                      active
                        ? 'text-primary border-[var(--accent-saffron)]'
                        : 'text-secondary border-transparent hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single primary action */}
            <div className="flex items-center shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={() => setView('settings')}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl border border-hairline text-xs font-semibold text-primary hover:bg-saffron-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {user.displayName?.split(' ')[0] || t.auth.cloudSynced}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-saffron text-white dark:text-[#160f2d] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.auth.signIn}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main View Area */}
        <main className="flex-1 pb-20 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {view === 'counter' && (
                <CounterView
                  t={t}
                  displayName={state.preferences.displayName}
                  activeMantras={activeMantras}
                  activeMantra={activeMantra}
                  sessionCount={state.activeSession.count}
                  sessionMalas={state.activeSession.completedMalas}
                  todayTotal={todayTotal}
                  todayMalas={todayMalas}
                  allTimeTotal={state.allTimeCount}
                  allTimeMalas={state.allTimeCompletedMalas}
                  malaSize={state.preferences.malaSize}
                  dailyGoalTarget={activeDailyGoalTarget}
                  currentStreak={streakStats.currentStreak}
                  canUndo={undoStack.length > 0}
                  haloKey={haloKey}
                  completionNotice={completionNotice}
                  statusNotice={statusNotice}
                  onTap={handleTap}
                  onUndo={handleUndo}
                  onResetSession={handleResetSession}
                  onSaveSession={handleSaveSession}
                  onSelectMantra={handleSelectMantra}
                  onNavigate={setView}
                />
              )}

              {view === 'history' && (
                <HistoryView
                  t={t}
                  state={state}
                  dailyProgress={state.dailyProgress}
                  mantras={state.mantras}
                  onStartJap={() => setView('counter')}
                />
              )}

              {view === 'goals' && (
                <GoalsView
                  t={t}
                  goals={state.goals}
                  mantras={state.mantras}
                  dailyProgress={state.dailyProgress}
                  streakStats={streakStats}
                  onAddGoal={handleAddGoal}
                  onDeleteGoal={handleDeleteGoal}
                />
              )}

              {view === 'mantras' && (
                <MantrasView
                  t={t}
                  mantras={state.mantras}
                  activeMantraId={state.preferences.activeMantraId}
                  onSelectMantra={(id) => {
                    handleSelectMantra(id);
                    setView('counter');
                  }}
                  onAddMantra={handleAddMantra}
                  onUpdateMantra={handleUpdateMantra}
                  onToggleArchive={handleToggleArchiveMantra}
                  onDeleteMantra={handleDeleteMantra}
                />
              )}

              {view === 'settings' && (
                <SettingsView
                  t={t}
                  preferences={state.preferences}
                  state={state}
                  user={user}
                  syncStatus={syncStatus}
                  onUpdatePreferences={handleUpdatePreferences}
                  onSignIn={handleSignIn}
                  onSignOut={handleSignOut}
                  onSyncNow={handleSyncNow}
                  onDeleteAllData={handleDeleteAllData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile Fixed Bottom Navigation (compact h-14, keeps combined sticky height ≤ 15%) */}
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 surface-glass border-x-0 border-b-0"
          aria-label="Mobile navigation"
        >
          <div className="grid grid-cols-5 h-full items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`flex flex-col items-center justify-center h-full gap-0.5 cursor-pointer transition-colors ${
                    active ? 'text-saffron' : 'text-muted hover:text-primary'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium truncate max-w-[64px]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Merge Local + Cloud Confirmation Modal */}
        <ConfirmModal
          open={Boolean(pendingMergeCloud)}
          title={t.auth.mergePromptTitle}
          body={t.auth.mergePromptBody}
          confirmLabel={t.auth.mergeCombine}
          cancelLabel={t.auth.mergeKeepCloud}
          onConfirm={handleMergeConfirm}
          onCancel={handleKeepCloudOnly}
        />
      </div>
    </MotionConfig>
  );
}
