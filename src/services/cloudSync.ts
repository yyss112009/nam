import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  buildDailyProgressId,
  createInitialLocalState,
  MAX_DESC_LEN,
  MAX_GOAL_TITLE_LEN,
  MAX_NAME_LEN,
  VALID_ID_REGEX,
} from '../constants';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  DailyProgress,
  Goal,
  JapSession,
  LocalAppState,
  Mantra,
  ThemeMode,
  LanguageCode,
} from '../types';

function clampString(val: string, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function safeId(val: string, fallback: string): string {
  if (val && val.length <= 128 && VALID_ID_REGEX.test(val)) return val;
  return fallback;
}

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function loadCloudState(uid: string): Promise<LocalAppState | null> {
  const userPath = `users/${uid}`;
  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (!userSnap.exists()) {
      return null;
    }
    const profile = userSnap.data();

    const [mantrasSnap, progressSnap, goalsSnap, sessionsSnap] = await Promise.all([
      getDocs(query(collection(db, `users/${uid}/mantras`), where('userId', '==', uid), limit(100))),
      getDocs(
        query(collection(db, `users/${uid}/dailyProgress`), where('userId', '==', uid), limit(365)),
      ),
      getDocs(query(collection(db, `users/${uid}/goals`), where('userId', '==', uid), limit(50))),
      getDocs(query(collection(db, `users/${uid}/sessions`), where('userId', '==', uid), limit(100))),
    ]);

    const base = createInitialLocalState();
    const mantras: Mantra[] = mantrasSnap.docs.map((d) => {
      const m = d.data();
      return {
        id: String(m.id || d.id),
        name: String(m.name || 'Mantra'),
        nativeName: String(m.nativeName || ''),
        description: String(m.description || ''),
        isArchived: Boolean(m.isArchived),
        totalCount: Number(m.totalCount || 0),
        completedMalas: Number(m.completedMalas || 0),
        createdAt: tsToIso(m.createdAt),
        updatedAt: tsToIso(m.updatedAt),
      };
    });

    const dailyProgress: Record<string, DailyProgress> = {};
    for (const d of progressSnap.docs) {
      const p = d.data();
      const id = String(p.id || d.id);
      dailyProgress[id] = {
        id,
        mantraId: String(p.mantraId || 'mantra_radha'),
        localDate: String(p.localDate || ''),
        totalCount: Number(p.totalCount || 0),
        completedMalas: Number(p.completedMalas || 0),
        updatedAt: tsToIso(p.updatedAt),
      };
    }

    const goals: Goal[] = goalsSnap.docs.map((d) => {
      const g = d.data();
      return {
        id: String(g.id || d.id),
        mantraId: String(g.mantraId || 'all'),
        title: String(g.title || 'Goal'),
        period: (['daily', 'weekly', 'monthly', 'custom'].includes(g.period)
          ? g.period
          : 'daily') as Goal['period'],
        targetCount: Number(g.targetCount || 108),
        startDate: String(g.startDate || base.activeSession.localDate),
        endDate: String(g.endDate || ''),
        active: Boolean(g.active),
        createdAt: tsToIso(g.createdAt),
        updatedAt: tsToIso(g.updatedAt),
      };
    });

    const sessions: JapSession[] = sessionsSnap.docs
      .map((d) => {
        const s = d.data();
        return {
          id: String(s.id || d.id),
          mantraId: String(s.mantraId || 'mantra_radha'),
          localDate: String(s.localDate || base.activeSession.localDate),
          startedAt: String(s.startedAt || new Date().toISOString()),
          endedAt: String(s.endedAt || new Date().toISOString()),
          count: Number(s.count || 0),
          completedMalas: Number(s.completedMalas || 0),
          createdAt: tsToIso(s.createdAt),
        };
      })
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt));

    const finalMantras = mantras.length > 0 ? mantras : base.mantras;
    const rawActiveId = String(profile.activeMantraId || finalMantras[0].id);
    const activeExists = finalMantras.some((m) => m.id === rawActiveId && !m.isArchived);

    return {
      preferences: {
        displayName: String(profile.displayName || ''),
        theme: (['light', 'dark', 'devotional'].includes(profile.theme)
          ? profile.theme
          : 'devotional') as ThemeMode,
        language: (['en', 'mr', 'hi'].includes(profile.language)
          ? profile.language
          : 'en') as LanguageCode,
        malaSize: clampNumber(Number(profile.malaSize || 108), 1, 1000),
        dailyGoalDefault: clampNumber(Number(profile.dailyGoalDefault || 108), 1, 1000000),
        soundEnabled: Boolean(profile.soundEnabled ?? true),
        vibrationEnabled: Boolean(profile.vibrationEnabled ?? true),
        bgBlurLevel: clampNumber(Number(profile.bgBlurLevel ?? 26), 0, 100),
        activeMantraId: activeExists ? rawActiveId : finalMantras[0].id,
      },
      mantras: finalMantras,
      dailyProgress,
      goals: goals.length > 0 ? goals : base.goals,
      sessions,
      activeSession: {
        ...base.activeSession,
        mantraId: activeExists ? rawActiveId : finalMantras[0].id,
      },
      allTimeCount: Number(profile.allTimeCount || 0),
      allTimeCompletedMalas: Number(profile.completedMalas || 0),
      lastSyncedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
}

export async function pushProfileAndEntitiesToCloud(
  uid: string,
  state: LocalAppState,
  isInitialCreate: boolean,
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;

  try {
    const existingProfileSnap = await getDoc(userRef);
    const profileExists = existingProfileSnap.exists();
    const batch = writeBatch(db);

    const activeMantraId = safeId(
      state.preferences.activeMantraId,
      state.mantras[0]?.id || 'mantra_radha',
    );

    const profileData = {
      userId: uid,
      displayName: clampString(state.preferences.displayName, MAX_NAME_LEN),
      theme: state.preferences.theme,
      language: state.preferences.language,
      malaSize: clampNumber(state.preferences.malaSize, 1, 1000),
      dailyGoalDefault: clampNumber(state.preferences.dailyGoalDefault, 1, 1000000),
      soundEnabled: Boolean(state.preferences.soundEnabled),
      vibrationEnabled: Boolean(state.preferences.vibrationEnabled),
      bgBlurLevel: clampNumber(state.preferences.bgBlurLevel, 0, 100),
      activeMantraId,
      allTimeCount: clampNumber(state.allTimeCount, 0, 1000000000),
      completedMalas: clampNumber(state.allTimeCompletedMalas, 0, 1000000000),
      updatedAt: serverTimestamp(),
      ...(profileExists ? {} : { createdAt: serverTimestamp() }),
    };

    if (profileExists) {
      batch.update(userRef, profileData);
    } else {
      batch.set(userRef, profileData);
    }

    // Write mantras
    const existingMantrasSnap =
      isInitialCreate || !profileExists
        ? null
        : await getDocs(
            query(collection(db, `users/${uid}/mantras`), where('userId', '==', uid), limit(100)),
          );
    const existingMantraIds = new Set(existingMantrasSnap?.docs.map((d) => d.id) || []);

    for (const m of state.mantras.slice(0, 60)) {
      const mId = safeId(m.id, 'mantra_item');
      const ref = doc(db, `users/${uid}/mantras`, mId);
      const baseFields = {
        id: mId,
        userId: uid,
        name: clampString(m.name || 'Mantra', MAX_NAME_LEN) || 'Mantra',
        nativeName: clampString(m.nativeName || '', MAX_NAME_LEN),
        description: clampString(m.description || '', MAX_DESC_LEN),
        isArchived: Boolean(m.isArchived),
        totalCount: clampNumber(m.totalCount, 0, 1000000000),
        completedMalas: clampNumber(m.completedMalas, 0, 1000000000),
        updatedAt: serverTimestamp(),
      };
      if (existingMantraIds.has(mId)) {
        batch.update(ref, {
          name: baseFields.name,
          nativeName: baseFields.nativeName,
          description: baseFields.description,
          isArchived: baseFields.isArchived,
          totalCount: baseFields.totalCount,
          completedMalas: baseFields.completedMalas,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, { ...baseFields, createdAt: serverTimestamp() });
      }
    }

    // Write recent / active daily progress docs (bounded to keep batches small and under 500 ops)
    const progressList = Object.values(state.dailyProgress)
      .filter((p) => p.totalCount > 0)
      .sort((a, b) => b.localDate.localeCompare(a.localDate))
      .slice(0, 180);

    for (const p of progressList) {
      const pId = buildDailyProgressId(p.localDate, p.mantraId);
      const ref = doc(db, `users/${uid}/dailyProgress`, pId);
      batch.set(ref, {
        id: pId,
        userId: uid,
        mantraId: safeId(p.mantraId, 'mantra_radha'),
        localDate: p.localDate,
        totalCount: clampNumber(p.totalCount, 0, 1000000000),
        completedMalas: clampNumber(p.completedMalas, 0, 1000000000),
        updatedAt: serverTimestamp(),
      });
    }

    // Write goals
    const existingGoalsSnap =
      isInitialCreate || !profileExists
        ? null
        : await getDocs(
            query(collection(db, `users/${uid}/goals`), where('userId', '==', uid), limit(50)),
          );
    const existingGoalIds = new Set(existingGoalsSnap?.docs.map((d) => d.id) || []);

    for (const g of state.goals.slice(0, 30)) {
      const gId = safeId(g.id, 'goal_item');
      const ref = doc(db, `users/${uid}/goals`, gId);
      const fields = {
        id: gId,
        userId: uid,
        mantraId: g.mantraId === 'all' ? 'all' : safeId(g.mantraId, 'all'),
        title: clampString(g.title || 'Goal', MAX_GOAL_TITLE_LEN) || 'Goal',
        period: g.period,
        targetCount: clampNumber(g.targetCount, 1, 10000000),
        startDate: g.startDate,
        endDate: g.endDate || '',
        active: Boolean(g.active),
        updatedAt: serverTimestamp(),
      };
      if (existingGoalIds.has(gId)) {
        batch.update(ref, {
          mantraId: fields.mantraId,
          title: fields.title,
          period: fields.period,
          targetCount: fields.targetCount,
          startDate: fields.startDate,
          endDate: fields.endDate,
          active: fields.active,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, { ...fields, createdAt: serverTimestamp() });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSessionToCloud(uid: string, session: JapSession): Promise<void> {
  const sId = safeId(session.id, 'sess_item');
  const path = `users/${uid}/sessions/${sId}`;
  try {
    const ref = doc(db, `users/${uid}/sessions`, sId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await setDoc(
        ref,
        {
          id: sId,
          userId: uid,
          mantraId: safeId(session.mantraId, 'mantra_radha'),
          localDate: session.localDate,
          startedAt: session.startedAt.slice(0, 40),
          endedAt: session.endedAt.slice(0, 40),
          count: clampNumber(session.count, 0, 1000000000),
          completedMalas: clampNumber(session.completedMalas, 0, 1000000000),
          createdAt: snap.data().createdAt,
        },
      );
    } else {
      await setDoc(ref, {
        id: sId,
        userId: uid,
        mantraId: safeId(session.mantraId, 'mantra_radha'),
        localDate: session.localDate,
        startedAt: session.startedAt.slice(0, 40),
        endedAt: session.endedAt.slice(0, 40),
        count: clampNumber(session.count, 0, 1000000000),
        completedMalas: clampNumber(session.completedMalas, 0, 1000000000),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudSubdoc(
  uid: string,
  subcollection: 'mantras' | 'goals' | 'sessions' | 'dailyProgress',
  docId: string,
): Promise<void> {
  const path = `users/${uid}/${subcollection}/${docId}`;
  try {
    await deleteDoc(doc(db, `users/${uid}/${subcollection}`, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllCloudUserData(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    const subcollections = ['mantras', 'dailyProgress', 'goals', 'sessions'] as const;
    for (const sub of subcollections) {
      const snap = await getDocs(
        query(collection(db, `users/${uid}/${sub}`), where('userId', '==', uid), limit(400)),
      );
      if (snap.empty) continue;
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function mergeLocalAndCloudStates(
  local: LocalAppState,
  cloud: LocalAppState,
): LocalAppState {
  const mantraMap = new Map<string, Mantra>();
  for (const m of cloud.mantras) {
    mantraMap.set(m.id, { ...m });
  }
  for (const m of local.mantras) {
    const existing = mantraMap.get(m.id);
    if (existing) {
      mantraMap.set(m.id, {
        ...existing,
        totalCount: existing.totalCount + m.totalCount,
        completedMalas: existing.completedMalas + m.completedMalas,
        updatedAt: new Date().toISOString(),
      });
    } else {
      mantraMap.set(m.id, { ...m });
    }
  }

  const progressMap: Record<string, DailyProgress> = { ...cloud.dailyProgress };
  for (const [key, lp] of Object.entries(local.dailyProgress)) {
    const existing = progressMap[key];
    if (existing) {
      progressMap[key] = {
        ...existing,
        totalCount: existing.totalCount + lp.totalCount,
        completedMalas: existing.completedMalas + lp.completedMalas,
        updatedAt: new Date().toISOString(),
      };
    } else {
      progressMap[key] = { ...lp };
    }
  }

  const goalMap = new Map<string, Goal>();
  for (const g of cloud.goals) goalMap.set(g.id, g);
  for (const g of local.goals) {
    if (!goalMap.has(g.id)) goalMap.set(g.id, g);
  }

  const sessionMap = new Map<string, JapSession>();
  for (const s of cloud.sessions) sessionMap.set(s.id, s);
  for (const s of local.sessions) {
    if (!sessionMap.has(s.id)) sessionMap.set(s.id, s);
  }

  const mergedMantras = Array.from(mantraMap.values());
  const allTimeCount = Object.values(progressMap).reduce((sum, p) => sum + p.totalCount, 0);
  const allTimeCompletedMalas = Object.values(progressMap).reduce(
    (sum, p) => sum + p.completedMalas,
    0,
  );

  return {
    preferences: {
      ...cloud.preferences,
      displayName: cloud.preferences.displayName || local.preferences.displayName,
    },
    mantras: mergedMantras,
    dailyProgress: progressMap,
    goals: Array.from(goalMap.values()),
    sessions: Array.from(sessionMap.values())
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt))
      .slice(0, 100),
    activeSession: local.activeSession.count > 0 ? local.activeSession : cloud.activeSession,
    allTimeCount: Math.max(allTimeCount, cloud.allTimeCount + local.allTimeCount),
    allTimeCompletedMalas: Math.max(
      allTimeCompletedMalas,
      cloud.allTimeCompletedMalas + local.allTimeCompletedMalas,
    ),
    lastSyncedAt: new Date().toISOString(),
  };
}
