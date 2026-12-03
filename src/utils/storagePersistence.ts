import { ALL_SUBJECT_LIST } from '../data/subjects/registry';
import {
  AppPreferences,
  FontScaleOption,
  PaperToneOption,
  PersistedAppState,
  PracticePageSizeOption,
  PracticeViewState,
  StudyProgress,
  SubjectId,
} from '../types/study';

export const LEGACY_STORAGE_KEY = 'integrated-science-2-study-progress-v1';
export const STORAGE_KEY = 'naesin-master-multi-subject-v2';
export const PREFERENCES_STORAGE_KEY = 'naesin-master-preferences-v1';

const IDB_NAME = 'naesin-master-db';
const IDB_STORE = 'app_state';
const IDB_KEY = 'v2';

export const createEmptyProgress = (): StudyProgress => ({
  revealedBlankIds: [],
  masteredBlankIds: [],
  completedUnitIds: [],
  solvedQuestions: {},
  wrongQuestionIds: [],
  wrongReviews: {},
  oxAnswered: {},
  historyFlowProgress: {
    unlockedNodeIds: [],
    cleanFirstTryIds: [],
  },
  hanmunCardProgress: {
    knownCardIds: [],
    unknownCardIds: [],
    bestMatchSecondsByDeck: {},
  },
});

export const createInitialProgressMap = (): Record<SubjectId, StudyProgress> => {
  const map = {} as Record<SubjectId, StudyProgress>;
  for (const mod of ALL_SUBJECT_LIST) {
    map[mod.meta.id] = createEmptyProgress();
  }
  return map;
};

export const createDefaultPracticeState = (): PracticeViewState => ({
  scope: 'unit',
  difficultyFilter: '전체',
  unsolvedOnly: false,
  currentPage: 1,
});

export function normalizePersistedState(raw: unknown): PersistedAppState {
  const defaultMap = createInitialProgressMap();
  if (!raw || typeof raw !== 'object') {
    return {
      activeSubjectId: 'science-c',
      activeUnitBySubject: {},
      progressBySubject: defaultMap,
      practiceViewBySubject: {},
    };
  }

  const parsed = raw as Partial<PersistedAppState>;
  const mergedMap = { ...defaultMap };
  const validSubjectIds = new Set<string>(ALL_SUBJECT_LIST.map((m) => m.meta.id));

  if (parsed.progressBySubject && typeof parsed.progressBySubject === 'object') {
    for (const mod of ALL_SUBJECT_LIST) {
      const id = mod.meta.id;
      const incoming = parsed.progressBySubject[id];
      if (incoming && typeof incoming === 'object') {
        mergedMap[id] = {
          ...createEmptyProgress(),
          ...incoming,
          revealedBlankIds: Array.isArray(incoming.revealedBlankIds)
            ? incoming.revealedBlankIds
            : [],
          masteredBlankIds: Array.isArray(incoming.masteredBlankIds)
            ? incoming.masteredBlankIds
            : [],
          completedUnitIds: Array.isArray(incoming.completedUnitIds)
            ? incoming.completedUnitIds
            : [],
          solvedQuestions:
            incoming.solvedQuestions && typeof incoming.solvedQuestions === 'object'
              ? incoming.solvedQuestions
              : {},
          wrongQuestionIds: Array.isArray(incoming.wrongQuestionIds)
            ? incoming.wrongQuestionIds
            : [],
          wrongReviews:
            incoming.wrongReviews && typeof incoming.wrongReviews === 'object'
              ? incoming.wrongReviews
              : {},
          oxAnswered:
            incoming.oxAnswered && typeof incoming.oxAnswered === 'object'
              ? incoming.oxAnswered
              : {},
          historyFlowProgress:
            incoming.historyFlowProgress && typeof incoming.historyFlowProgress === 'object'
              ? {
                  unlockedNodeIds: Array.isArray(incoming.historyFlowProgress.unlockedNodeIds)
                    ? incoming.historyFlowProgress.unlockedNodeIds
                    : [],
                  cleanFirstTryIds: Array.isArray(incoming.historyFlowProgress.cleanFirstTryIds)
                    ? incoming.historyFlowProgress.cleanFirstTryIds
                    : [],
                  selectedNodeId:
                    typeof incoming.historyFlowProgress.selectedNodeId === 'string'
                      ? incoming.historyFlowProgress.selectedNodeId
                      : undefined,
                }
              : { unlockedNodeIds: [], cleanFirstTryIds: [] },
          hanmunCardProgress:
            incoming.hanmunCardProgress && typeof incoming.hanmunCardProgress === 'object'
              ? {
                  knownCardIds: Array.isArray(incoming.hanmunCardProgress.knownCardIds)
                    ? incoming.hanmunCardProgress.knownCardIds
                    : [],
                  unknownCardIds: Array.isArray(incoming.hanmunCardProgress.unknownCardIds)
                    ? incoming.hanmunCardProgress.unknownCardIds
                    : [],
                  selectedDeckId:
                    typeof incoming.hanmunCardProgress.selectedDeckId === 'string'
                      ? incoming.hanmunCardProgress.selectedDeckId
                      : undefined,
                  bestMatchSecondsByDeck:
                    incoming.hanmunCardProgress.bestMatchSecondsByDeck &&
                    typeof incoming.hanmunCardProgress.bestMatchSecondsByDeck === 'object'
                      ? incoming.hanmunCardProgress.bestMatchSecondsByDeck
                      : {},
                }
              : { knownCardIds: [], unknownCardIds: [], bestMatchSecondsByDeck: {} },
        };
      }
    }
  }

  const activeSubjectId =
    parsed.activeSubjectId && validSubjectIds.has(parsed.activeSubjectId)
      ? parsed.activeSubjectId
      : 'science-c';

  return {
    activeSubjectId,
    activeUnitBySubject:
      parsed.activeUnitBySubject && typeof parsed.activeUnitBySubject === 'object'
        ? parsed.activeUnitBySubject
        : {},
    progressBySubject: mergedMap,
    practiceViewBySubject:
      parsed.practiceViewBySubject && typeof parsed.practiceViewBySubject === 'object'
        ? parsed.practiceViewBySubject
        : {},
    updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : undefined,
  };
}

export function loadFromLocalStorage(): { state: PersistedAppState; hadSavedV2: boolean } {
  try {
    const savedV2 = localStorage.getItem(STORAGE_KEY);
    if (savedV2) {
      const parsed = JSON.parse(savedV2);
      return { state: normalizePersistedState(parsed), hadSavedV2: true };
    }

    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const defaultMap = createInitialProgressMap();
      defaultMap['science-c'] = { ...createEmptyProgress(), ...JSON.parse(legacyRaw) };
      return {
        state: normalizePersistedState({
          activeSubjectId: 'science-c',
          progressBySubject: defaultMap,
        }),
        hadSavedV2: false,
      };
    }
  } catch {
    // Ignore storage parsing errors
  }

  return {
    state: normalizePersistedState(null),
    hadSavedV2: false,
  };
}

export function countProgressTotals(state: PersistedAppState): {
  solved: number;
  wrong: number;
  reviews: number;
  completed: number;
  blanks: number;
  ox: number;
  totalScore: number;
} {
  let solved = 0;
  let wrong = 0;
  let reviews = 0;
  let completed = 0;
  let blanks = 0;
  let ox = 0;
  let flowNodes = 0;
  let hanmunKnown = 0;

  for (const mod of ALL_SUBJECT_LIST) {
    const p = state.progressBySubject[mod.meta.id];
    if (!p) continue;
    solved += Object.keys(p.solvedQuestions ?? {}).length;
    wrong += (p.wrongQuestionIds ?? []).length;
    reviews += Object.keys(p.wrongReviews ?? {}).length;
    completed += (p.completedUnitIds ?? []).length;
    blanks += (p.revealedBlankIds ?? []).length;
    ox += Object.keys(p.oxAnswered ?? {}).length;
    flowNodes += (p.historyFlowProgress?.unlockedNodeIds ?? []).length;
    hanmunKnown += (p.hanmunCardProgress?.knownCardIds ?? []).length;
  }

  const totalScore =
    reviews * 5 + solved + completed * 2 + ox + blanks + flowNodes * 2 + hanmunKnown;
  return { solved, wrong, reviews, completed, blanks, ox, totalScore };
}

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

export async function saveToIndexedDb(state: PersistedAppState): Promise<void> {
  try {
    const db = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(state, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
    });
    db.close();
  } catch {
    // Ignore IndexedDB quota/private-mode errors
  }
}

export async function loadFromIndexedDb(): Promise<PersistedAppState | null> {
  try {
    const db = await openIdb();
    const result = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
    });
    db.close();
    if (!result || typeof result !== 'object') return null;
    return normalizePersistedState(result);
  } catch {
    return null;
  }
}

export async function saveToPreviewServer(
  state: PersistedAppState,
  keepalive = false
): Promise<boolean> {
  try {
    const res = await fetch('/api/progress-backup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state }),
      keepalive,
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loadFromPreviewServerWithStatus(): Promise<{
  reachable: boolean;
  state: PersistedAppState | null;
}> {
  try {
    const res = await fetch('/api/progress-backup', { cache: 'no-store' });
    if (!res.ok) return { reachable: false, state: null };
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { reachable: false, state: null };
    }
    const payload = (await res.json()) as { exists?: boolean; state?: unknown };
    if (!payload?.exists || !payload.state) {
      return { reachable: true, state: null };
    }
    return { reachable: true, state: normalizePersistedState(payload.state) };
  } catch {
    return { reachable: false, state: null };
  }
}

export const MULTI_PROFILE_STORAGE_KEY = 'naesin-master-profiles-v2';
const IDB_PROFILES_KEY = 'v3_profiles';

export const createDefaultMultiProfileStore = (): import('../types/study').MultiProfileStore => {
  const defaultProfileId = 'profile-1';
  const defaultState = normalizePersistedState(null);
  return {
    profiles: [
      {
        id: defaultProfileId,
        name: '내신 마스터',
        avatarColor: 'bg-emerald-600',
        avatarEmoji: '🧑‍🎓',
        createdAt: Date.now(),
      },
    ],
    activeProfileId: defaultProfileId,
    statesByProfileId: {
      [defaultProfileId]: defaultState,
    },
  };
};

export function normalizeMultiProfileStore(raw: unknown): import('../types/study').MultiProfileStore {
  const defaults = createDefaultMultiProfileStore();
  if (!raw || typeof raw !== 'object') {
    // Try loading single state from old STORAGE_KEY
    const singleLoad = loadFromLocalStorage();
    if (singleLoad.hadSavedV2) {
      return {
        profiles: [
          {
            id: 'profile-1',
            name: '내신 마스터',
            avatarColor: 'bg-emerald-600',
            avatarEmoji: '🧑‍🎓',
            createdAt: Date.now(),
          },
        ],
        activeProfileId: 'profile-1',
        statesByProfileId: {
          'profile-1': singleLoad.state,
        },
      };
    }
    return defaults;
  }

  const parsed = raw as Partial<import('../types/study').MultiProfileStore>;
  const profiles = Array.isArray(parsed.profiles) && parsed.profiles.length > 0
    ? parsed.profiles.map((p, idx) => ({
        id: typeof p.id === 'string' && p.id ? p.id : `profile-${idx + 1}`,
        name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : `프로필 ${idx + 1}`,
        avatarColor: typeof p.avatarColor === 'string' ? p.avatarColor : 'bg-emerald-600',
        avatarEmoji: typeof p.avatarEmoji === 'string' ? p.avatarEmoji : '🧑‍🎓',
        createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now(),
      }))
    : defaults.profiles;

  const validProfileIds = new Set(profiles.map((p) => p.id));
  const activeProfileId = parsed.activeProfileId && validProfileIds.has(parsed.activeProfileId)
    ? parsed.activeProfileId
    : profiles[0].id;

  const rawStates = parsed.statesByProfileId && typeof parsed.statesByProfileId === 'object'
    ? parsed.statesByProfileId
    : {};

  const statesByProfileId: Record<string, PersistedAppState> = {};
  for (const p of profiles) {
    statesByProfileId[p.id] = normalizePersistedState(rawStates[p.id]);
  }

  return {
    profiles,
    activeProfileId,
    statesByProfileId,
  };
}

export function loadMultiProfileStore(): import('../types/study').MultiProfileStore {
  try {
    const raw = localStorage.getItem(MULTI_PROFILE_STORAGE_KEY);
    if (raw) {
      return normalizeMultiProfileStore(JSON.parse(raw));
    }
    // Check old single STORAGE_KEY
    const singleLoad = loadFromLocalStorage();
    if (singleLoad.hadSavedV2) {
      const store: import('../types/study').MultiProfileStore = {
        profiles: [
          {
            id: 'profile-1',
            name: '내신 마스터',
            avatarColor: 'bg-emerald-600',
            avatarEmoji: '🧑‍🎓',
            createdAt: Date.now(),
          },
        ],
        activeProfileId: 'profile-1',
        statesByProfileId: {
          'profile-1': singleLoad.state,
        },
      };
      saveMultiProfileStoreToLocalStorage(store);
      return store;
    }
  } catch {
    // Ignore error
  }
  return createDefaultMultiProfileStore();
}

export function saveMultiProfileStoreToLocalStorage(store: import('../types/study').MultiProfileStore): void {
  try {
    localStorage.setItem(MULTI_PROFILE_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export async function saveMultiProfileToIndexedDb(store: import('../types/study').MultiProfileStore): Promise<void> {
  try {
    const db = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const storeRef = tx.objectStore(IDB_STORE);
      storeRef.put(store, IDB_PROFILES_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB profiles write failed'));
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function loadMultiProfileFromIndexedDb(): Promise<import('../types/study').MultiProfileStore | null> {
  try {
    const db = await openIdb();
    const result = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_PROFILES_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB profiles read failed'));
    });
    db.close();
    if (!result || typeof result !== 'object') return null;
    return normalizeMultiProfileStore(result);
  } catch {
    return null;
  }
}

export async function saveMultiProfileToPreviewServer(
  store: import('../types/study').MultiProfileStore,
  keepalive = false
): Promise<boolean> {
  try {
    const res = await fetch('/api/progress-backup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ multiProfileStore: store, state: store.statesByProfileId[store.activeProfileId] }),
      keepalive,
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loadMultiProfileFromPreviewServerWithStatus(): Promise<{
  reachable: boolean;
  store: import('../types/study').MultiProfileStore | null;
}> {
  try {
    const res = await fetch('/api/progress-backup', { cache: 'no-store' });
    if (!res.ok) return { reachable: false, store: null };
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { reachable: false, store: null };
    }
    const payload = (await res.json()) as { exists?: boolean; multiProfileStore?: unknown; state?: unknown };
    if (!payload?.exists) {
      return { reachable: true, store: null };
    }
    if (payload.multiProfileStore) {
      return { reachable: true, store: normalizeMultiProfileStore(payload.multiProfileStore) };
    }
    if (payload.state) {
      const singleState = normalizePersistedState(payload.state);
      return {
        reachable: true,
        store: {
          profiles: [
            {
              id: 'profile-1',
              name: '내신 마스터',
              avatarColor: 'bg-emerald-600',
              avatarEmoji: '🧑‍🎓',
              createdAt: Date.now(),
            },
          ],
          activeProfileId: 'profile-1',
          statesByProfileId: { 'profile-1': singleState },
        },
      };
    }
    return { reachable: true, store: null };
  } catch {
    return { reachable: false, store: null };
  }
}

export async function loadFromPreviewServer(): Promise<PersistedAppState | null> {
  const { store } = await loadMultiProfileFromPreviewServerWithStatus();
  if (!store) return null;
  return store.statesByProfileId[store.activeProfileId];
}


export const createDefaultPreferences = (): AppPreferences => ({
  darkMode: false,
  fontScale: 'md',
  paperTone: 'warm',
  reduceMotion: false,
  examTitle: '기말고사',
  examDate: '',
  defaultHideBlanks: false,
  openLastSubjectOnStart: false,
  practicePageSize: 10,
  hanmunSwipeAutoKnownDefault: true,
});

export function normalizePreferences(raw: unknown): AppPreferences {
  const defaults = createDefaultPreferences();
  if (!raw || typeof raw !== 'object') return defaults;
  const parsed = raw as Partial<AppPreferences>;

  const validScales: FontScaleOption[] = ['sm', 'md', 'lg'];
  const validTones: PaperToneOption[] = ['warm', 'white', 'cream'];
  const validPageSizes: PracticePageSizeOption[] = [5, 10, 15, 20];

  return {
    darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : defaults.darkMode,
    fontScale: validScales.includes(parsed.fontScale as FontScaleOption)
      ? (parsed.fontScale as FontScaleOption)
      : defaults.fontScale,
    paperTone: validTones.includes(parsed.paperTone as PaperToneOption)
      ? (parsed.paperTone as PaperToneOption)
      : defaults.paperTone,
    reduceMotion:
      typeof parsed.reduceMotion === 'boolean' ? parsed.reduceMotion : defaults.reduceMotion,
    examTitle:
      typeof parsed.examTitle === 'string' && parsed.examTitle.trim().length > 0
        ? parsed.examTitle.trim().slice(0, 24)
        : defaults.examTitle,
    examDate:
      typeof parsed.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.examDate)
        ? parsed.examDate
        : '',
    defaultHideBlanks:
      typeof parsed.defaultHideBlanks === 'boolean'
        ? parsed.defaultHideBlanks
        : defaults.defaultHideBlanks,
    openLastSubjectOnStart:
      typeof parsed.openLastSubjectOnStart === 'boolean'
        ? parsed.openLastSubjectOnStart
        : defaults.openLastSubjectOnStart,
    practicePageSize: validPageSizes.includes(parsed.practicePageSize as PracticePageSizeOption)
      ? (parsed.practicePageSize as PracticePageSizeOption)
      : defaults.practicePageSize,
    hanmunSwipeAutoKnownDefault:
      typeof parsed.hanmunSwipeAutoKnownDefault === 'boolean'
        ? parsed.hanmunSwipeAutoKnownDefault
        : defaults.hanmunSwipeAutoKnownDefault,
  };
}

export function loadPreferencesFromLocalStorage(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return createDefaultPreferences();
    return normalizePreferences(JSON.parse(raw));
  } catch {
    return createDefaultPreferences();
  }
}

export function savePreferencesToLocalStorage(prefs: AppPreferences): void {
  try {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export interface ExamDdayInfo {
  title: string;
  date: string;
  daysLeft: number;
  badgeText: string;
}

export function computeExamDday(examTitle: string, examDate: string): ExamDdayInfo | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examDate)) return null;
  const [y, m, d] = examDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  if (Number.isNaN(target.getTime())) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const badgeText =
    diffDays > 0 ? `D-${diffDays}` : diffDays === 0 ? 'D-DAY' : `D+${Math.abs(diffDays)}`;

  return {
    title: examTitle.trim() || '시험',
    date: examDate,
    daysLeft: diffDays,
    badgeText,
  };
}
