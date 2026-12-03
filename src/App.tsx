import { useEffect, useMemo, useRef, useState } from 'react';
import { getSubjectModule } from './data/subjects/registry';
import {
  AppPreferences,
  HanmunDeckId,
  PersistedAppState,
  PracticeScrollAnchor,
  PracticeViewState,
  StudyMode,
  StudyProgress,
  SubjectId,
  UnitId,
} from './types/study';
import { TopBar } from './components/TopBar';
import { SubjectHubView } from './components/SubjectHubView';
import { SubjectContextBar } from './components/SubjectContextBar';
import { LessonSidebar } from './components/LessonSidebar';
import { ConceptNoteView } from './components/ConceptNoteView';
import { SimulatorLabView } from './components/SimulatorLabView';
import { HistoryFlowView } from './components/HistoryFlowView';
import { HanmunCardView } from './components/HanmunCardView';
import { ExamPracticeView } from './components/ExamPracticeView';
import { EmptySubjectState } from './components/EmptySubjectState';
import { SettingsBackupModal, SettingsModalTab } from './components/SettingsBackupModal';
import { ProfileSelectorModal } from './components/ProfileSelectorModal';
import {
  STORAGE_KEY,
  computeExamDday,
  countProgressTotals,
  createDefaultPracticeState,
  createDefaultPreferences,
  createEmptyProgress,
  createInitialProgressMap,
  loadMultiProfileFromIndexedDb,
  loadMultiProfileFromPreviewServerWithStatus,
  loadMultiProfileStore,
  loadPreferencesFromLocalStorage,
  normalizePersistedState,
  saveMultiProfileStoreToLocalStorage,
  saveMultiProfileToIndexedDb,
  saveMultiProfileToPreviewServer,
  savePreferencesToLocalStorage,
  saveToIndexedDb,
  saveToPreviewServer,
} from './utils/storagePersistence';

export default function App() {
  const initialStoreRef = useRef<import('./types/study').MultiProfileStore | null>(null);
  if (!initialStoreRef.current) {
    initialStoreRef.current = loadMultiProfileStore();
  }
  const initialPrefsRef = useRef<AppPreferences | null>(null);
  if (!initialPrefsRef.current) {
    initialPrefsRef.current = loadPreferencesFromLocalStorage();
  }

  const [multiProfileStore, setMultiProfileStore] = useState<import('./types/study').MultiProfileStore>(
    () => initialStoreRef.current!
  );
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [preferences, setPreferences] = useState<AppPreferences>(
    () => initialPrefsRef.current!
  );

  const activeProfileId = multiProfileStore.activeProfileId;
  const activeProfile =
    multiProfileStore.profiles.find((p) => p.id === activeProfileId) ??
    multiProfileStore.profiles[0];
  const persisted =
    multiProfileStore.statesByProfileId[activeProfileId] ??
    normalizePersistedState(null);

  const setPersisted = (updater: PersistedAppState | ((prev: PersistedAppState) => PersistedAppState)) => {
    setMultiProfileStore((prevStore) => {
      const curState = prevStore.statesByProfileId[prevStore.activeProfileId] ?? normalizePersistedState(null);
      const nextState = typeof updater === 'function' ? updater(curState) : updater;
      return {
        ...prevStore,
        statesByProfileId: {
          ...prevStore.statesByProfileId,
          [prevStore.activeProfileId]: nextState,
        },
      };
    });
  };

  const [activeMode, setActiveMode] = useState<StudyMode>(() => {
    if (initialPrefsRef.current?.openLastSubjectOnStart) {
      return persisted.activeSubjectId === 'hanmun' ? 'hanmun-cards' : 'concepts';
    }
    return 'subjects';
  });
  const [hideBlanks, setHideBlanks] = useState<boolean>(
    () => initialPrefsRef.current?.defaultHideBlanks ?? false
  );
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [settingsModalTab, setSettingsModalTab] = useState<SettingsModalTab>('general');
  const [serverBackupActive, setServerBackupActive] = useState<boolean>(false);
  const [recoveryNotice, setRecoveryNotice] = useState<string | null>(null);
  const [practiceScrollBySubject, setPracticeScrollBySubject] = useState<
    Partial<Record<SubjectId, PracticeScrollAnchor>>
  >({});

  const storeRef = useRef(multiProfileStore);
  storeRef.current = multiProfileStore;
  const hydrationDoneRef = useRef(false);
  const serverReachableRef = useRef(false);

  // Sync display & readability preferences to document root and localStorage
  useEffect(() => {
    savePreferencesToLocalStorage(preferences);
    const root = document.documentElement;
    root.classList.toggle('dark', preferences.darkMode);
    root.dataset.fontScale = preferences.fontScale;
    root.dataset.paperTone = preferences.paperTone;
    root.classList.toggle('reduce-motion', preferences.reduceMotion);
  }, [preferences]);

  const examDday = useMemo(
    () => computeExamDday(preferences.examTitle, preferences.examDate),
    [preferences.examTitle, preferences.examDate]
  );

  const handleUpdatePreferences = (updater: (prev: AppPreferences) => AppPreferences) => {
    setPreferences((prev) => updater(prev));
  };

  const handleResetPreferences = () => {
    setPreferences(createDefaultPreferences());
  };

  // Hydrate from IndexedDB & Preview Server backup on startup
  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      const [idbStore, serverRes] = await Promise.all([
        loadMultiProfileFromIndexedDb(),
        loadMultiProfileFromPreviewServerWithStatus(),
      ]);

      if (cancelled) return;

      serverReachableRef.current = serverRes.reachable;
      setServerBackupActive(serverRes.reachable);

      const currentStore = storeRef.current;
      const curState = currentStore.statesByProfileId[currentStore.activeProfileId];
      const localTotals = countProgressTotals(curState);

      const candidates = [idbStore, serverRes.store].filter(
        (s): s is import('./types/study').MultiProfileStore => Boolean(s)
      );

      let chosenStore: import('./types/study').MultiProfileStore | null = null;
      for (const cand of candidates) {
        const candState = cand.statesByProfileId[cand.activeProfileId];
        const candTotals = candState ? countProgressTotals(candState) : { totalScore: 0 };
        const candUpdatedAt = candState?.updatedAt ?? 0;
        const curUpdatedAt = curState?.updatedAt ?? 0;

        if (localTotals.totalScore === 0) {
          if (candTotals.totalScore > 0) {
            if (!chosenStore || candUpdatedAt > (chosenStore.statesByProfileId[chosenStore.activeProfileId]?.updatedAt ?? 0)) {
              chosenStore = cand;
            }
          }
        } else if (candUpdatedAt > curUpdatedAt) {
          if (!chosenStore || candUpdatedAt > (chosenStore.statesByProfileId[chosenStore.activeProfileId]?.updatedAt ?? 0)) {
            chosenStore = cand;
          }
        }
      }

      hydrationDoneRef.current = true;

      if (chosenStore) {
        const recoveredState = chosenStore.statesByProfileId[chosenStore.activeProfileId];
        const recoveredTotals = recoveredState ? countProgressTotals(recoveredState) : { solved: 0, reviews: 0 };
        setMultiProfileStore(chosenStore);
        saveMultiProfileStoreToLocalStorage(chosenStore);
        await saveMultiProfileToIndexedDb(chosenStore);
        if (serverRes.reachable) {
          await saveMultiProfileToPreviewServer(chosenStore);
        }
        if (localTotals.totalScore === 0 && recoveredTotals.solved > 0) {
          setRecoveryNotice(
            `저장된 백업에서 학습 기록(풀이 ${recoveredTotals.solved}문항 · 오답정리 ${recoveredTotals.reviews}건)을 자동으로 복구했습니다.`
          );
        }
      } else {
        if (localTotals.totalScore > 0) {
          await saveMultiProfileToIndexedDb(currentStore);
          if (serverRes.reachable) {
            await saveMultiProfileToPreviewServer(currentStore);
          }
        }
      }
    };

    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  // Multi-layer auto persistence
  useEffect(() => {
    saveMultiProfileStoreToLocalStorage(multiProfileStore);

    if (!hydrationDoneRef.current) return;

    saveMultiProfileToIndexedDb(multiProfileStore);

    if (!serverReachableRef.current) return;
    const timer = window.setTimeout(() => {
      saveMultiProfileToPreviewServer(multiProfileStore);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [multiProfileStore]);

  // Flush backup to preview server when leaving or hiding tab
  useEffect(() => {
    const flushBackup = () => {
      if (hydrationDoneRef.current && serverReachableRef.current) {
        saveMultiProfileToPreviewServer(storeRef.current, true);
      }
    };
    window.addEventListener('pagehide', flushBackup);
    window.addEventListener('beforeunload', flushBackup);
    return () => {
      window.removeEventListener('pagehide', flushBackup);
      window.removeEventListener('beforeunload', flushBackup);
    };
  }, []);

  const activeSubjectId = persisted.activeSubjectId;
  const activeSubject = getSubjectModule(activeSubjectId);
  const activeProgress = persisted.progressBySubject[activeSubjectId] ?? createEmptyProgress();
  const units = activeSubject.units;
  const questions = activeSubject.questions;

  const savedUnitId = persisted.activeUnitBySubject[activeSubjectId];
  const activeUnit = units.find((u) => u.id === savedUnitId) ?? units[0];
  const activeUnitId: UnitId = activeUnit?.id ?? '';

  const updateActiveProgress = (updater: (prev: StudyProgress) => StudyProgress) => {
    setPersisted((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      progressBySubject: {
        ...prev.progressBySubject,
        [activeSubjectId]: updater(
          prev.progressBySubject[activeSubjectId] ?? createEmptyProgress()
        ),
      },
    }));
  };

  const activePracticeState: PracticeViewState = {
    ...createDefaultPracticeState(),
    ...(persisted.practiceViewBySubject?.[activeSubjectId] ?? {}),
  };

  const updateActivePracticeState = (updater: (prev: PracticeViewState) => PracticeViewState) => {
    setPersisted((prev) => {
      const current: PracticeViewState = {
        ...createDefaultPracticeState(),
        ...(prev.practiceViewBySubject?.[activeSubjectId] ?? {}),
      };
      return {
        ...prev,
        updatedAt: Date.now(),
        practiceViewBySubject: {
          ...(prev.practiceViewBySubject ?? {}),
          [activeSubjectId]: updater(current),
        },
      };
    });
  };

  const capturePracticeScrollAnchor = (subjectId: SubjectId) => {
    const scrollY = window.scrollY;
    const topBound = 72;
    const bottomBound = window.innerHeight;
    const cards = document.querySelectorAll<HTMLElement>('[data-question-id]');

    let bestCard: { questionId: string; offsetTop: number; visibleHeight: number } | null = null;

    cards.forEach((el) => {
      const id = el.dataset.questionId;
      if (!id) return;
      const rect = el.getBoundingClientRect();
      const visibleTop = Math.max(rect.top, topBound);
      const visibleBottom = Math.min(rect.bottom, bottomBound);
      const visibleHeight = Math.max(0, visibleBottom - visibleTop);
      if (visibleHeight > 0 && (!bestCard || visibleHeight > bestCard.visibleHeight)) {
        bestCard = {
          questionId: id,
          offsetTop: rect.top,
          visibleHeight,
        };
      }
    });

    const anchor: PracticeScrollAnchor = bestCard
      ? {
          scrollY,
          questionId: (bestCard as { questionId: string; offsetTop: number }).questionId,
          offsetTop: (bestCard as { questionId: string; offsetTop: number }).offsetTop,
        }
      : { scrollY };

    setPracticeScrollBySubject((prev) => ({
      ...prev,
      [subjectId]: anchor,
    }));
  };

  const clearPracticeScrollAnchor = (subjectId: SubjectId) => {
    setPracticeScrollBySubject((prev) => {
      if (!prev[subjectId]) return prev;
      const next = { ...prev };
      delete next[subjectId];
      return next;
    });
  };

  const navigateMode = (nextMode: StudyMode) => {
    if (activeMode === 'practice' && nextMode !== 'practice') {
      capturePracticeScrollAnchor(activeSubjectId);
    }
    setActiveMode(nextMode);
    if (nextMode !== 'practice') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleSelectUnit = (unitId: UnitId) => {
    const isUnitChanged = unitId !== activeUnitId;
    if (isUnitChanged) {
      clearPracticeScrollAnchor(activeSubjectId);
      if (activeMode === 'practice') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
    setPersisted((prev) => {
      const currentPractice: PracticeViewState = {
        ...createDefaultPracticeState(),
        ...(prev.practiceViewBySubject?.[activeSubjectId] ?? {}),
      };
      return {
        ...prev,
        updatedAt: Date.now(),
        activeUnitBySubject: {
          ...prev.activeUnitBySubject,
          [activeSubjectId]: unitId,
        },
        practiceViewBySubject: isUnitChanged
          ? {
              ...(prev.practiceViewBySubject ?? {}),
              [activeSubjectId]: {
                ...currentPractice,
                scope: 'unit',
                currentPage: 1,
              },
            }
          : prev.practiceViewBySubject,
      };
    });
    if (
      activeMode === 'wrong-notes' ||
      activeMode === 'wrong-review' ||
      activeMode === 'subjects'
    ) {
      navigateMode('concepts');
    }
  };

  const handleSelectSubject = (subjectId: SubjectId, switchToStudyMode = true) => {
    if (activeMode === 'practice' && subjectId !== activeSubjectId) {
      capturePracticeScrollAnchor(activeSubjectId);
    }
    setPersisted((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      activeSubjectId: subjectId,
    }));
    setHideBlanks(preferences.defaultHideBlanks);
    if (subjectId === 'hanmun') {
      setActiveMode('hanmun-cards');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (
      switchToStudyMode ||
      (activeMode === 'history-flow' && subjectId !== 'history') ||
      activeMode === 'hanmun-cards'
    ) {
      setActiveMode('concepts');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (activeMode !== 'practice') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleToggleBlank = (blankId: string) => {
    if (!hideBlanks) {
      setHideBlanks(true);
    }
    updateActiveProgress((prev) => {
      const exists = prev.revealedBlankIds.includes(blankId);
      return {
        ...prev,
        revealedBlankIds: exists
          ? prev.revealedBlankIds.filter((id) => id !== blankId)
          : [...prev.revealedBlankIds, blankId],
      };
    });
  };

  const handleToggleHideBlanks = () => {
    setHideBlanks((prev) => {
      const next = !prev;
      if (next) {
        updateActiveProgress((p) => ({ ...p, revealedBlankIds: [] }));
      }
      return next;
    });
  };

  const handleToggleUnitComplete = () => {
    if (!activeUnit) return;
    updateActiveProgress((prev) => {
      const isDone = prev.completedUnitIds.includes(activeUnit.id);
      return {
        ...prev,
        completedUnitIds: isDone
          ? prev.completedUnitIds.filter((id) => id !== activeUnit.id)
          : [...prev.completedUnitIds, activeUnit.id],
      };
    });
  };

  const handleAnswerOx = (oxId: string, selectedTrue: boolean) => {
    updateActiveProgress((prev) => ({
      ...prev,
      oxAnswered: { ...prev.oxAnswered, [oxId]: selectedTrue },
    }));
  };

  const handleRecordAnswer = (
    questionId: string,
    isCorrect: boolean,
    selectedIndex?: number,
    essayText?: string,
    earnedScore?: number
  ) => {
    updateActiveProgress((prev) => {
      const nextWrong = isCorrect
        ? prev.wrongQuestionIds
        : prev.wrongQuestionIds.includes(questionId)
          ? prev.wrongQuestionIds
          : [...prev.wrongQuestionIds, questionId];

      return {
        ...prev,
        solvedQuestions: {
          ...prev.solvedQuestions,
          [questionId]: { isCorrect, selectedIndex, essayText, earnedScore },
        },
        wrongQuestionIds: nextWrong,
      };
    });
  };

  const handleClearWrongQuestion = (questionId: string) => {
    updateActiveProgress((prev) => ({
      ...prev,
      wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId),
    }));
  };

  const handleSaveWrongReview = (questionId: string, memo: string) => {
    const trimmed = memo.trim();
    if (!trimmed) return;
    updateActiveProgress((prev) => ({
      ...prev,
      wrongReviews: {
        ...(prev.wrongReviews ?? {}),
        [questionId]: {
          questionId,
          memo: trimmed,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const handleDeleteWrongReview = (questionId: string) => {
    updateActiveProgress((prev) => {
      const next = { ...(prev.wrongReviews ?? {}) };
      delete next[questionId];
      return {
        ...prev,
        wrongReviews: next,
      };
    });
  };

  const handleStartFullMock = () => {
    if (questions.length === 0) return;
    clearPracticeScrollAnchor(activeSubjectId);
    updateActivePracticeState(() => ({
      scope: 'all',
      difficultyFilter: '전체',
      unsolvedOnly: false,
      currentPage: 1,
    }));
    setActiveMode('practice');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectMode = (mode: StudyMode) => {
    navigateMode(mode);
  };

  const handleConfirmReset = () => {
    updateActiveProgress(() => createEmptyProgress());
    updateActivePracticeState(() => createDefaultPracticeState());
    clearPracticeScrollAnchor(activeSubjectId);
    setHideBlanks(preferences.defaultHideBlanks);
    setShowResetConfirm(false);
    if (activeMode === 'practice') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleResetAllProgress = () => {
    const fresh: PersistedAppState = {
      activeSubjectId: persisted.activeSubjectId,
      activeUnitBySubject: {},
      progressBySubject: createInitialProgressMap(),
      practiceViewBySubject: {},
      updatedAt: Date.now(),
    };
    setPersisted(fresh);
    setPracticeScrollBySubject({});
    setHideBlanks(preferences.defaultHideBlanks);
    saveToIndexedDb(fresh);
    if (serverReachableRef.current) {
      saveToPreviewServer(fresh);
    }
  };

  const openSettingsModal = (tab: SettingsModalTab = 'general') => {
    setSettingsModalTab(tab);
    setSettingsModalOpen(true);
  };

  const handleApplyImportedState = (nextState: PersistedAppState, modeLabel: string) => {
    const stamped = { ...nextState, updatedAt: Date.now() };
    setPersisted(stamped);
    saveToIndexedDb(stamped);
    if (serverReachableRef.current) {
      saveToPreviewServer(stamped);
    }
    setRecoveryNotice(modeLabel);
  };

  const handleUnlockHistoryFlowNode = (nodeId: string, cleanFirstTry: boolean) => {
    updateActiveProgress((prev) => {
      const current = prev.historyFlowProgress ?? {
        unlockedNodeIds: [],
        cleanFirstTryIds: [],
      };
      const unlockedNodeIds = current.unlockedNodeIds.includes(nodeId)
        ? current.unlockedNodeIds
        : [...current.unlockedNodeIds, nodeId];
      const cleanFirstTryIds =
        cleanFirstTry && !current.cleanFirstTryIds.includes(nodeId)
          ? [...current.cleanFirstTryIds, nodeId]
          : current.cleanFirstTryIds;

      return {
        ...prev,
        historyFlowProgress: {
          ...current,
          unlockedNodeIds,
          cleanFirstTryIds,
          selectedNodeId: nodeId,
        },
      };
    });
  };

  const handleSelectProfile = (profileId: string) => {
    setMultiProfileStore((prev) => {
      if (!prev.profiles.some((p) => p.id === profileId)) return prev;
      return {
        ...prev,
        activeProfileId: profileId,
      };
    });
    setHideBlanks(preferences.defaultHideBlanks);
    setPracticeScrollBySubject({});
  };

  const handleCreateProfile = (name: string, avatarColor: string, avatarEmoji: string) => {
    const newId = `profile-${Date.now()}`;
    const newProfile: import('./types/study').UserProfile = {
      id: newId,
      name,
      avatarColor,
      avatarEmoji,
      createdAt: Date.now(),
    };
    const newState = normalizePersistedState(null);
    setMultiProfileStore((prev) => ({
      ...prev,
      profiles: [...prev.profiles, newProfile],
      activeProfileId: newId,
      statesByProfileId: {
        ...prev.statesByProfileId,
        [newId]: newState,
      },
    }));
    setHideBlanks(preferences.defaultHideBlanks);
    setPracticeScrollBySubject({});
  };

  const handleUpdateProfile = (profileId: string, name: string, avatarColor: string, avatarEmoji: string) => {
    setMultiProfileStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === profileId ? { ...p, name, avatarColor, avatarEmoji } : p
      ),
    }));
  };

  const handleDeleteProfile = (profileId: string) => {
    setMultiProfileStore((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const nextProfiles = prev.profiles.filter((p) => p.id !== profileId);
      const nextStates = { ...prev.statesByProfileId };
      delete nextStates[profileId];
      const nextActiveId =
        prev.activeProfileId === profileId ? nextProfiles[0].id : prev.activeProfileId;
      return {
        ...prev,
        profiles: nextProfiles,
        activeProfileId: nextActiveId,
        statesByProfileId: nextStates,
      };
    });
  };
  const handleUnlockHistoryFlowNodes = (nodeIds: string[], selectedNodeId?: string) => {
    updateActiveProgress((prev) => {
      const current = prev.historyFlowProgress ?? {
        unlockedNodeIds: [],
        cleanFirstTryIds: [],
      };
      const merged = new Set(current.unlockedNodeIds);
      for (const id of nodeIds) {
        merged.add(id);
      }

      return {
        ...prev,
        historyFlowProgress: {
          ...current,
          unlockedNodeIds: Array.from(merged),
          selectedNodeId: selectedNodeId ?? current.selectedNodeId,
        },
      };
    });
  };

  const handleSelectHistoryFlowNode = (nodeId: string) => {
    updateActiveProgress((prev) => {
      const current = prev.historyFlowProgress ?? {
        unlockedNodeIds: [],
        cleanFirstTryIds: [],
      };
      return {
        ...prev,
        historyFlowProgress: {
          ...current,
          selectedNodeId: nodeId,
        },
      };
    });
  };

  const handleResetHistoryFlow = () => {
    updateActiveProgress((prev) => ({
      ...prev,
      historyFlowProgress: {
        unlockedNodeIds: [],
        cleanFirstTryIds: [],
        selectedNodeId: 'f-liberation',
      },
    }));
  };

  const handleMarkHanmunCard = (cardId: string, known: boolean) => {
    updateActiveProgress((prev) => {
      const current = prev.hanmunCardProgress ?? {
        knownCardIds: [],
        unknownCardIds: [],
        bestMatchSecondsByDeck: {},
      };
      const knownCardIds = known
        ? current.knownCardIds.includes(cardId)
          ? current.knownCardIds
          : [...current.knownCardIds, cardId]
        : current.knownCardIds.filter((id) => id !== cardId);
      const unknownCardIds = known
        ? current.unknownCardIds.filter((id) => id !== cardId)
        : current.unknownCardIds.includes(cardId)
          ? current.unknownCardIds
          : [...current.unknownCardIds, cardId];
      return {
        ...prev,
        hanmunCardProgress: {
          ...current,
          knownCardIds,
          unknownCardIds,
        },
      };
    });
  };

  const handleSelectHanmunDeck = (deckId: HanmunDeckId) => {
    updateActiveProgress((prev) => {
      const current = prev.hanmunCardProgress ?? {
        knownCardIds: [],
        unknownCardIds: [],
        bestMatchSecondsByDeck: {},
      };
      return {
        ...prev,
        hanmunCardProgress: {
          ...current,
          selectedDeckId: deckId,
        },
      };
    });
  };

  const handleRecordHanmunMatchTime = (deckKey: string, seconds: number) => {
    updateActiveProgress((prev) => {
      const current = prev.hanmunCardProgress ?? {
        knownCardIds: [],
        unknownCardIds: [],
        bestMatchSecondsByDeck: {},
      };
      const prevBest = current.bestMatchSecondsByDeck?.[deckKey];
      const nextBest = prevBest === undefined || seconds < prevBest ? seconds : prevBest;
      return {
        ...prev,
        hanmunCardProgress: {
          ...current,
          bestMatchSecondsByDeck: {
            ...(current.bestMatchSecondsByDeck ?? {}),
            [deckKey]: nextBest,
          },
        },
      };
    });
  };

  const handleResetHanmunDeckProgress = (cardIds: string[]) => {
    const targetSet = new Set(cardIds);
    updateActiveProgress((prev) => {
      const current = prev.hanmunCardProgress ?? {
        knownCardIds: [],
        unknownCardIds: [],
        bestMatchSecondsByDeck: {},
      };
      return {
        ...prev,
        hanmunCardProgress: {
          ...current,
          knownCardIds: current.knownCardIds.filter((id) => !targetSet.has(id)),
          unknownCardIds: current.unknownCardIds.filter((id) => !targetSet.has(id)),
        },
      };
    });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[var(--app-bg)] text-slate-900 dark:text-slate-100">
      <TopBar
        activeMode={activeMode}
        onSelectMode={handleSelectMode}
        showHistoryFlowTab={activeSubjectId === 'history'}
        isHanmunOnly={activeSubjectId === 'hanmun'}
        wrongCount={activeProgress.wrongQuestionIds.length}
        wrongReviewCount={Object.keys(activeProgress.wrongReviews ?? {}).length}
        hasQuestions={questions.length > 0}
        examDday={examDday}
        activeProfile={activeProfile}
        darkMode={preferences.darkMode}
        onToggleDarkMode={() =>
          handleUpdatePreferences((prev) => ({ ...prev, darkMode: !prev.darkMode }))
        }
        onOpenProfiles={() => setProfileModalOpen(true)}
        onStartFullMock={handleStartFullMock}
        onOpenSettings={() => openSettingsModal('general')}
      />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 overflow-x-clip print:hidden">
        {recoveryNotice && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100">
            <span className="font-medium">{recoveryNotice}</span>
            <button
              type="button"
              onClick={() => setRecoveryNotice(null)}
              className="px-2.5 py-1 rounded border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-slate-700 cursor-pointer shrink-0"
            >
              확인
            </button>
          </div>
        )}

        {activeMode === 'subjects' ? (
          <SubjectHubView
            activeSubjectId={activeSubjectId}
            progressBySubject={persisted.progressBySubject}
            examDday={examDday}
            activeProfile={activeProfile}
            onOpenProfiles={() => setProfileModalOpen(true)}
            onOpenSubject={(id) => handleSelectSubject(id, true)}
            onOpenSettings={() => openSettingsModal('general')}
          />
        ) : (
          <>
            <SubjectContextBar
              activeSubjectId={activeSubjectId}
              onSelectSubject={(id) => handleSelectSubject(id, false)}
              onOpenHub={() => navigateMode('subjects')}
            />

            {activeMode === 'history-flow' && activeSubjectId === 'history' ? (
              <HistoryFlowView
                flowProgress={
                  activeProgress.historyFlowProgress ?? {
                    unlockedNodeIds: [],
                    cleanFirstTryIds: [],
                  }
                }
                onUnlockNode={handleUnlockHistoryFlowNode}
                onUnlockNodes={handleUnlockHistoryFlowNodes}
                onSelectNode={handleSelectHistoryFlowNode}
                onResetFlow={handleResetHistoryFlow}
                onReturnToConcepts={() => navigateMode('concepts')}
              />
            ) : activeSubjectId === 'hanmun' ? (
              <HanmunCardView
                cardProgress={
                  activeProgress.hanmunCardProgress ?? {
                    knownCardIds: [],
                    unknownCardIds: [],
                    bestMatchSecondsByDeck: {},
                  }
                }
                onMarkCard={handleMarkHanmunCard}
                onSelectDeck={handleSelectHanmunDeck}
                onRecordMatchTime={handleRecordHanmunMatchTime}
                onResetDeckProgress={handleResetHanmunDeckProgress}
              />
            ) : (
              <div className="flex flex-col lg:flex-row gap-8 items-start">
                <LessonSidebar
                  subjectMeta={activeSubject.meta}
                  units={units}
                  totalQuestions={questions.length}
                  activeUnitId={activeUnitId}
                  onSelectUnit={handleSelectUnit}
                  progress={activeProgress}
                  onResetProgress={() => setShowResetConfirm(true)}
                />

                <div className="flex-1 min-w-0 w-full">
                  {units.length === 0 && activeMode !== 'simulators' ? (
                    <EmptySubjectState
                      subjectMeta={activeSubject.meta}
                      onOpenHub={() => navigateMode('subjects')}
                      onSwitchSubject={(id) => handleSelectSubject(id, true)}
                    />
                  ) : (
                    <>
                      {activeMode === 'concepts' && activeUnit && (
                        <ConceptNoteView
                          key={`${activeSubjectId}-${String(activeUnit.id)}`}
                          unit={activeUnit}
                          allUnits={units}
                          hasSimulators={Boolean(activeSubject.meta.hasSimulators)}
                          hideBlanks={hideBlanks}
                          onToggleHideBlanks={handleToggleHideBlanks}
                          revealedBlankIds={activeProgress.revealedBlankIds}
                          onToggleBlank={handleToggleBlank}
                          isCompleted={activeProgress.completedUnitIds.includes(activeUnit.id)}
                          onToggleComplete={handleToggleUnitComplete}
                          oxAnswered={activeProgress.oxAnswered}
                          onAnswerOx={handleAnswerOx}
                          onNavigateMode={handleSelectMode}
                          onSelectUnit={handleSelectUnit}
                        />
                      )}

                      {activeMode === 'simulators' && (
                        <SimulatorLabView
                          subjectMeta={activeSubject.meta}
                          activeUnitId={activeUnitId}
                          onSwitchSubject={(id) => {
                            handleSelectSubject(id, false);
                            navigateMode('simulators');
                          }}
                          onReturnToConcepts={() => navigateMode('concepts')}
                        />
                      )}

                      {(activeMode === 'practice' ||
                        activeMode === 'wrong-notes' ||
                        activeMode === 'wrong-review') && (
                        <ExamPracticeView
                          key={`${activeSubjectId}-${activeMode}`}
                          mode={activeMode}
                          subjectMeta={activeSubject.meta}
                          units={units}
                          questions={questions}
                          activeUnitId={activeUnitId}
                          practiceState={activePracticeState}
                          onUpdatePracticeState={updateActivePracticeState}
                          savedScrollAnchor={
                            activeMode === 'practice'
                              ? practiceScrollBySubject[activeSubjectId]
                              : undefined
                          }
                          onClearScrollAnchor={() => clearPracticeScrollAnchor(activeSubjectId)}
                          progress={activeProgress}
                          onRecordAnswer={handleRecordAnswer}
                          onClearWrongQuestion={handleClearWrongQuestion}
                          onSaveWrongReview={handleSaveWrongReview}
                          onDeleteWrongReview={handleDeleteWrongReview}
                          onOpenWrongNotesTab={() => navigateMode('wrong-notes')}
                          onOpenWrongReviewTab={() => navigateMode('wrong-review')}
                          onReturnToConcepts={() => navigateMode('concepts')}
                          onOpenReviewPreview={() => openSettingsModal('review-preview')}
                          onOpenImportBackup={() => openSettingsModal('import')}
                          pageSize={preferences.practicePageSize}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <SettingsBackupModal
        isOpen={settingsModalOpen}
        initialTab={settingsModalTab}
        activeSubjectId={activeSubjectId}
        persistedState={persisted}
        serverBackupActive={serverBackupActive}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
        onResetPreferences={handleResetPreferences}
        onResetActiveSubject={handleConfirmReset}
        onResetAllProgress={handleResetAllProgress}
        onClose={() => setSettingsModalOpen(false)}
        onApplyImportedState={handleApplyImportedState}
      />

      <ProfileSelectorModal
        isOpen={profileModalOpen}
        profiles={multiProfileStore.profiles}
        activeProfileId={activeProfileId}
        statesByProfileId={multiProfileStore.statesByProfileId}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
        onUpdateProfile={handleUpdateProfile}
        onDeleteProfile={handleDeleteProfile}
        onClose={() => setProfileModalOpen(false)}
      />

      {/* Clean Reset Confirmation Modal (no window.confirm) */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl max-w-sm w-full p-6 space-y-4 shadow-lg">
            <h2 id="reset-dialog-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
              {activeSubject.meta.title} 기록을 초기화할까요?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              선택한 과목의 완료 단원 표시, 문제 풀이 기록, 오답노트 내역만 초기화됩니다. 다른 과목의 기록은 그대로 유지됩니다.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                초기화 실행
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
