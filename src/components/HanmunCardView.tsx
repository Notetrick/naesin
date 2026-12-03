import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  ListChecks,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import {
  HANMUN_CARDS,
  HANMUN_DECKS,
  HANMUN_LESSONS,
  getHanmunCardLessonId,
  getHanmunLessonSubGroup,
} from '../data/subjects/hanmun/cards';
import {
  HanmunCardProgress,
  HanmunDeckId,
  HanmunFlashcard,
  HanmunLessonId,
} from '../types/study';

type ClassCardTab = 'flashcard' | 'quiz' | 'match' | 'list';
type HanmunGroupingMode = 'deck' | 'lesson';

interface HanmunCardViewProps {
  cardProgress: HanmunCardProgress;
  onMarkCard: (cardId: string, known: boolean) => void;
  onSelectDeck: (deckId: HanmunDeckId) => void;
  onRecordMatchTime: (deckId: string, seconds: number) => void;
  onResetDeckProgress: (cardIds: string[]) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatBackChoiceLabel(card: HanmunFlashcard): string {
  if (card.kind === 'hanja') {
    return card.meaning;
  }
  if (card.kind === 'radical') {
    return `${card.reading} (${card.meaning})`;
  }
  return `${card.reading} · ${card.meaning}`;
}

function getFrontTextSizeClass(front: string): string {
  const len = front.length;
  if (len <= 2) return 'text-5xl sm:text-6xl';
  if (len <= 4) return 'text-4xl sm:text-5xl';
  if (len <= 8) return 'text-2xl sm:text-4xl';
  return 'text-xl sm:text-3xl';
}

export const HanmunCardView: React.FC<HanmunCardViewProps> = ({
  cardProgress,
  onMarkCard,
  onSelectDeck,
  onRecordMatchTime,
  onResetDeckProgress,
}) => {
  const activeDeckId: HanmunDeckId =
    cardProgress.selectedDeckId &&
    HANMUN_DECKS.some((d) => d.id === cardProgress.selectedDeckId)
      ? cardProgress.selectedDeckId
      : 'idioms';

  const [groupingMode, setGroupingMode] = useState<HanmunGroupingMode>('deck');
  const [activeLessonId, setActiveLessonId] = useState<HanmunLessonId>('lesson-1');

  const activeDeckMeta =
    HANMUN_DECKS.find((d) => d.id === activeDeckId) ?? HANMUN_DECKS[0];
  const activeLessonMeta =
    HANMUN_LESSONS.find((l) => l.id === activeLessonId) ?? HANMUN_LESSONS[0];
  const activeScopeMeta = groupingMode === 'deck' ? activeDeckMeta : activeLessonMeta;
  const activeScopeKey = groupingMode === 'deck' ? activeDeckId : activeLessonId;

  const [activeTab, setActiveTab] = useState<ClassCardTab>('list');
  const [isFlashcardFullscreen, setIsFlashcardFullscreen] = useState<boolean>(false);
  const [subGroupFilter, setSubGroupFilter] = useState<string>('전체');

  // Flashcard & List order state
  const [unknownOnly, setUnknownOnly] = useState<boolean>(false);
  const [reverseSide, setReverseSide] = useState<boolean>(false);
  const [isRandomOrder, setIsRandomOrder] = useState<boolean>(false);
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [roundDone, setRoundDone] = useState<boolean>(false);

  // ClassCard interactive drag state (top Hanja fixed, cover card pulled DOWN to reveal meaning, horizontal swipe next/prev)
  const cardStageRef = useRef<HTMLDivElement | null>(null);
  const coverZoneRef = useRef<HTMLDivElement | null>(null);
  const dragAxisRef = useRef<'none' | 'vertical' | 'horizontal'>('none');
  const dragStartRef = useRef<{ x: number; y: number; height: number } | null>(null);
  const peakDownRef = useRef<number>(0);
  const [dragAxis, setDragAxis] = useState<'none' | 'vertical' | 'horizontal'>('none');
  const [dragX, setDragX] = useState<number>(0);
  const [dragDown, setDragDown] = useState<number>(0);
  const [coverZoneHeight, setCoverZoneHeight] = useState<number>(260);
  const [isDraggingCard, setIsDraggingCard] = useState<boolean>(false);
  const [dragCancelTriggered, setDragCancelTriggered] = useState<boolean>(false);
  const [snapCoverInstant, setSnapCoverInstant] = useState<boolean>(false);

  // Quiz state
  const [quizOrder, setQuizOrder] = useState<string[]>([]);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizChoicesByIndex, setQuizChoicesByIndex] = useState<
    Record<number, HanmunFlashcard[]>
  >({});
  const [quizAnswersByIndex, setQuizAnswersByIndex] = useState<Record<number, string>>({});
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  // Match state
  const [matchPairs, setMatchPairs] = useState<HanmunFlashcard[]>([]);
  const [matchLeftIds, setMatchLeftIds] = useState<string[]>([]);
  const [matchRightIds, setMatchRightIds] = useState<string[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState<{
    left: string;
    right: string;
  } | null>(null);
  const [matchMistakes, setMatchMistakes] = useState<number>(0);
  const [matchElapsedMs, setMatchElapsedMs] = useState<number>(0);
  const [matchRunning, setMatchRunning] = useState<boolean>(false);
  const [matchCompleted, setMatchCompleted] = useState<boolean>(false);
  const [matchOffset, setMatchOffset] = useState<number>(0);

  // List state
  const [listSearch, setListSearch] = useState<string>('');
  const [hideListFront, setHideListFront] = useState<boolean>(false);
  const [hideListBack, setHideListBack] = useState<boolean>(false);
  const [peekedRowIds, setPeekedRowIds] = useState<Record<string, boolean>>({});

  const knownSet = useMemo(
    () => new Set(cardProgress.knownCardIds),
    [cardProgress.knownCardIds]
  );
  const unknownSet = useMemo(
    () => new Set(cardProgress.unknownCardIds),
    [cardProgress.unknownCardIds]
  );

  const deckCards = useMemo(() => {
    if (groupingMode === 'deck') {
      return HANMUN_CARDS.filter((c) => c.deckId === activeDeckId);
    }
    return HANMUN_CARDS.filter((c) => getHanmunCardLessonId(c) === activeLessonId);
  }, [groupingMode, activeDeckId, activeLessonId]);

  const getGroupLabel = (card: HanmunFlashcard) =>
    groupingMode === 'deck' ? card.subGroup : getHanmunLessonSubGroup(card);

  const subGroups = useMemo(() => {
    const groups: string[] = [];
    for (const card of deckCards) {
      const label = groupingMode === 'deck' ? card.subGroup : getHanmunLessonSubGroup(card);
      if (!groups.includes(label)) {
        groups.push(label);
      }
    }
    return groups;
  }, [deckCards, groupingMode]);

  const scopedCards = useMemo(() => {
    if (subGroupFilter === '전체') return deckCards;
    return deckCards.filter(
      (c) => (groupingMode === 'deck' ? c.subGroup : getHanmunLessonSubGroup(c)) === subGroupFilter
    );
  }, [deckCards, subGroupFilter, groupingMode]);

  const totalAllCards = HANMUN_CARDS.length;
  const totalAllKnown = useMemo(
    () => HANMUN_CARDS.filter((c) => knownSet.has(c.id)).length,
    [knownSet]
  );

  // Reset subgroup & local state when switching deck/lesson/grouping mode
  useEffect(() => {
    setSubGroupFilter('전체');
    setCardIndex(0);
    setIsFlipped(false);
    setRoundDone(false);
    setListSearch('');
    setPeekedRowIds({});
    setMatchOffset(0);
  }, [groupingMode, activeDeckId, activeLessonId]);

  // Keep random order synced when deck or subgroup changes, without resetting on unknownOnly toggle
  useEffect(() => {
    if (isRandomOrder) {
      setShuffledIds(shuffleArray(scopedCards.map((c) => c.id)));
    } else {
      setShuffledIds(null);
    }
    setCardIndex(0);
    setIsFlipped(false);
    setRoundDone(false);
  }, [activeScopeKey, subGroupFilter, isRandomOrder, scopedCards]);

  // Reset card cursor when unknownOnly toggles (preserve shuffledIds)
  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
    setRoundDone(false);
  }, [unknownOnly]);

  const orderedScopedCards = useMemo(() => {
    if (!isRandomOrder || !shuffledIds) return scopedCards;
    const map = new Map(scopedCards.map((c) => [c.id, c]));
    const ordered: HanmunFlashcard[] = [];
    for (const id of shuffledIds) {
      const card = map.get(id);
      if (card) ordered.push(card);
    }
    for (const card of scopedCards) {
      if (!shuffledIds.includes(card.id)) ordered.push(card);
    }
    return ordered;
  }, [scopedCards, isRandomOrder, shuffledIds]);

  const flashcardPool = useMemo(() => {
    if (!unknownOnly) return orderedScopedCards;
    return orderedScopedCards.filter((c) => !knownSet.has(c.id));
  }, [orderedScopedCards, unknownOnly, knownSet]);

  const safeCardIndex =
    flashcardPool.length > 0 ? Math.min(cardIndex, flashcardPool.length - 1) : 0;
  const currentCard = flashcardPool[safeCardIndex] ?? null;

  // Build quiz choices per question index upfront so Prev/Next navigation preserves choices & answers
  const startNewQuizRound = (onlyIds?: string[]) => {
    const source = onlyIds
      ? scopedCards.filter((c) => onlyIds.includes(c.id))
      : shuffleArray(scopedCards).slice(0, Math.min(15, scopedCards.length));
    const order = source.map((c) => c.id);
    const choicesMap: Record<number, HanmunFlashcard[]> = {};
    source.forEach((card, idx) => {
      const sameKindPool = HANMUN_CARDS.filter(
        (c) => c.id !== card.id && c.kind === card.kind && c.deckId === card.deckId
      );
      const fallbackPool = HANMUN_CARDS.filter(
        (c) => c.id !== card.id && c.kind === card.kind
      );
      const pool = sameKindPool.length >= 3 ? sameKindPool : fallbackPool;
      const distractors = shuffleArray(pool).slice(0, 3);
      choicesMap[idx] = shuffleArray([card, ...distractors]);
    });
    setQuizOrder(order);
    setQuizChoicesByIndex(choicesMap);
    setQuizAnswersByIndex({});
    setQuizIndex(0);
    setQuizFinished(false);
  };

  useEffect(() => {
    if (activeTab === 'quiz') {
      startNewQuizRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeScopeKey, subGroupFilter]);

  const currentQuizCard = useMemo(() => {
    const id = quizOrder[quizIndex];
    return scopedCards.find((c) => c.id === id) ?? null;
  }, [quizOrder, quizIndex, scopedCards]);

  const quizChoices = quizChoicesByIndex[quizIndex] ?? [];
  const selectedChoiceId = quizAnswersByIndex[quizIndex] ?? null;

  const quizScore = useMemo(() => {
    let correct = 0;
    quizOrder.forEach((cardId, idx) => {
      if (quizAnswersByIndex[idx] === cardId) {
        correct += 1;
      }
    });
    return { correct, total: quizOrder.length };
  }, [quizOrder, quizAnswersByIndex]);

  const quizWrongIds = useMemo(
    () =>
      quizOrder.filter(
        (cardId, idx) => quizAnswersByIndex[idx] !== undefined && quizAnswersByIndex[idx] !== cardId
      ),
    [quizOrder, quizAnswersByIndex]
  );

  // Match round setup
  const setupMatchRound = (nextOffset = 0) => {
    if (scopedCards.length === 0) return;
    const ordered = shuffleArray(scopedCards);
    const slice = ordered.slice(0, Math.min(6, ordered.length));
    setMatchPairs(slice);
    setMatchLeftIds(shuffleArray(slice.map((c) => c.id)));
    setMatchRightIds(shuffleArray(slice.map((c) => c.id)));
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds([]);
    setWrongPairFlash(null);
    setMatchMistakes(0);
    setMatchElapsedMs(0);
    setMatchRunning(false);
    setMatchCompleted(false);
    setMatchOffset(nextOffset);
  };

  useEffect(() => {
    if (activeTab === 'match') {
      setupMatchRound(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeScopeKey, subGroupFilter]);

  useEffect(() => {
    if (!matchRunning || matchCompleted) return;
    const startedAt = performance.now() - matchElapsedMs;
    const id = window.setInterval(() => {
      setMatchElapsedMs(performance.now() - startedAt);
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchRunning, matchCompleted]);

  // Lock body scroll while dedicated full-viewport flashcard screen is open
  useEffect(() => {
    if (!(activeTab === 'flashcard' && isFlashcardFullscreen)) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeTab, isFlashcardFullscreen]);

  // Measure cover zone height for responsive curtain pull threshold
  useEffect(() => {
    if (!(activeTab === 'flashcard' && isFlashcardFullscreen)) return;
    const updateSize = () => {
      if (coverZoneRef.current) {
        setCoverZoneHeight(coverZoneRef.current.clientHeight || 260);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [activeTab, isFlashcardFullscreen, currentCard?.id, roundDone]);

  // Keyboard shortcuts in Flashcard & Quiz tabs
  useEffect(() => {
    if (activeTab === 'quiz' && !quizFinished && currentQuizCard) {
      const handleQuizKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable)
        ) {
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrevQuiz();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNextQuiz();
        } else if ((e.key === 'Enter' || e.code === 'Space') && selectedChoiceId !== null) {
          e.preventDefault();
          handleNextQuiz();
        } else if (['1', '2', '3', '4'].includes(e.key) && selectedChoiceId === null) {
          const idx = Number(e.key) - 1;
          const choice = quizChoices[idx];
          if (choice) {
            e.preventDefault();
            handleSelectQuizOption(choice.id);
          }
        }
      };
      window.addEventListener('keydown', handleQuizKey);
      return () => window.removeEventListener('keydown', handleQuizKey);
    }

    if (activeTab !== 'flashcard' || !isFlashcardFullscreen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        setIsFlashcardFullscreen(false);
        setActiveTab('list');
        return;
      }

      if (!currentCard || roundDone) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepCard(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepCard(-1);
      } else if (e.key === '1') {
        e.preventDefault();
        handleJudgeCard(false);
      } else if (e.key === '2' || e.key === 'Enter') {
        e.preventDefault();
        handleJudgeCard(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const resetDragState = (instantCoverSnap = true) => {
    dragAxisRef.current = 'none';
    dragStartRef.current = null;
    peakDownRef.current = 0;
    setDragAxis('none');
    setDragX(0);
    setDragDown(0);
    setIsDraggingCard(false);
    setDragCancelTriggered(false);
    if (instantCoverSnap) {
      setSnapCoverInstant(true);
    }
  };

  const handleStepCard = (delta: number) => {
    if (flashcardPool.length === 0) return;
    const next = safeCardIndex + delta;
    if (next < 0) return;
    if (next >= flashcardPool.length) {
      setRoundDone(true);
      resetDragState(true);
      return;
    }
    setCardIndex(next);
    setIsFlipped(false);
    resetDragState(true);
  };

  const handleJudgeCard = (known: boolean) => {
    if (!currentCard) return;
    const wasLast = safeCardIndex >= flashcardPool.length - 1;
    onMarkCard(currentCard.id, known);
    resetDragState(true);

    if (unknownOnly && known) {
      setIsFlipped(false);
      if (flashcardPool.length <= 1) {
        setRoundDone(true);
      } else if (safeCardIndex >= flashcardPool.length - 1) {
        setCardIndex(Math.max(0, flashcardPool.length - 2));
      }
      return;
    }

    if (wasLast) {
      setRoundDone(true);
      setIsFlipped(false);
    } else {
      setCardIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  };

  const openFlashcardScreen = () => {
    setActiveTab('flashcard');
    setIsFlashcardFullscreen(true);
    setIsFlipped(false);
    resetDragState(true);
  };

  const exitFlashcardScreen = () => {
    setIsFlashcardFullscreen(false);
    setActiveTab('list');
    resetDragState(true);
  };

  const commitDownThreshold = Math.min(92, Math.max(54, Math.round(coverZoneHeight * 0.24)));
  const dynamicCancelFloor = Math.min(104, Math.max(62, Math.round(coverZoneHeight * 0.3)));
  const horizontalSwipeThreshold = 34;

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, select, textarea, a')) return;
    const h = coverZoneRef.current?.clientHeight || coverZoneHeight || 260;
    setCoverZoneHeight(h);
    dragStartRef.current = { x: e.clientX, y: e.clientY, height: h };
    dragAxisRef.current = 'none';
    peakDownRef.current = 0;
    setDragAxis('none');
    setDragX(0);
    setDragDown(0);
    setDragCancelTriggered(false);
    setSnapCoverInstant(false);
    setIsDraggingCard(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (dragAxisRef.current === 'none') {
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absX < 4 && absY < 4) return;
      if (absX >= absY * 0.85) {
        dragAxisRef.current = 'horizontal';
        setDragAxis('horizontal');
      } else if (dy > 0 && absY > absX * 1.15) {
        dragAxisRef.current = 'vertical';
        setDragAxis('vertical');
      } else {
        return;
      }
    }

    if (dragAxisRef.current === 'horizontal') {
      const effectiveDx = safeCardIndex === 0 && dx > 0 ? dx * 0.35 : dx * 1.05;
      setDragX(effectiveDx);
    } else if (dragAxisRef.current === 'vertical') {
      const down = Math.max(0, dy);
      if (down > peakDownRef.current) {
        peakDownRef.current = down;
      }
      // Wide cancel range: pulling back UP >= 22px from peak OR lifting into top ~30% zone cancels
      const pullbackUp = peakDownRef.current - down;
      const localCommit = Math.min(92, Math.max(54, Math.round(start.height * 0.24)));
      const localCancelFloor = Math.min(104, Math.max(62, Math.round(start.height * 0.3)));
      const isCancelled =
        pullbackUp >= 22 ||
        (peakDownRef.current >= localCommit && down < localCancelFloor);
      setDragCancelTriggered(isCancelled);
      setDragDown(down);
    }
  };

  const handleCardPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) {
      resetDragState(true);
      return;
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const dx = e.clientX - start.x;
    const effectiveDx = safeCardIndex === 0 && dx > 0 ? dx * 0.35 : dx * 1.05;
    const axis = dragAxisRef.current;
    if (axis === 'horizontal') {
      if (effectiveDx <= -horizontalSwipeThreshold) {
        handleStepCard(1);
        return;
      }
      if (effectiveDx >= horizontalSwipeThreshold) {
        handleStepCard(-1);
        return;
      }
    } else if (axis === 'vertical') {
      const down = Math.max(0, e.clientY - start.y);
      const pullbackUp = peakDownRef.current - down;
      const localCommit = Math.min(92, Math.max(54, Math.round(start.height * 0.24)));
      const localCancelFloor = Math.min(104, Math.max(62, Math.round(start.height * 0.3)));
      const willCommit =
        down >= localCommit &&
        down >= localCancelFloor &&
        pullbackUp < 22;
      if (willCommit) {
        handleJudgeCard(true);
        return;
      }
    }

    resetDragState(true);
  };

  const handleCardPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    resetDragState();
  };

  // Split-screen study handlers
  const handleToggleRandomOrder = () => {
    if (isRandomOrder) {
      setIsRandomOrder(false);
      setShuffledIds(null);
    } else {
      setIsRandomOrder(true);
      setShuffledIds(shuffleArray(scopedCards.map((c) => c.id)));
    }
    setCardIndex(0);
    setIsFlipped(false);
    setRoundDone(false);
  };

  const handleReshuffle = () => {
    setIsRandomOrder(true);
    setShuffledIds(shuffleArray(scopedCards.map((c) => c.id)));
    setCardIndex(0);
    setIsFlipped(false);
    setRoundDone(false);
  };

  const handleSelectQuizOption = (choiceId: string) => {
    if (!currentQuizCard || selectedChoiceId !== null) return;
    setQuizAnswersByIndex((prev) => ({ ...prev, [quizIndex]: choiceId }));
    if (choiceId !== currentQuizCard.id) {
      onMarkCard(currentQuizCard.id, false);
    }
  };

  const handlePrevQuiz = () => {
    if (quizIndex > 0) {
      setQuizIndex((prev) => prev - 1);
    }
  };

  const handleNextQuiz = () => {
    if (quizIndex + 1 >= quizOrder.length) {
      setQuizFinished(true);
    } else {
      setQuizIndex((prev) => prev + 1);
    }
  };

  const evaluateMatchPair = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      if (nextMatched.length === matchPairs.length) {
        setMatchRunning(false);
        setMatchCompleted(true);
        const seconds = Math.max(0.1, Number((matchElapsedMs / 1000).toFixed(1)));
        onRecordMatchTime(activeScopeKey, seconds);
      }
    } else {
      setMatchMistakes((prev) => prev + 1);
      setWrongPairFlash({ left: leftId, right: rightId });
      window.setTimeout(() => {
        setWrongPairFlash(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
      }, 420);
    }
  };

  const handleTapLeftTile = (id: string) => {
    if (matchedIds.includes(id) || wrongPairFlash) return;
    if (!matchRunning && !matchCompleted) setMatchRunning(true);
    if (selectedLeftId === id) {
      setSelectedLeftId(null);
      return;
    }
    setSelectedLeftId(id);
    if (selectedRightId) {
      evaluateMatchPair(id, selectedRightId);
    }
  };

  const handleTapRightTile = (id: string) => {
    if (matchedIds.includes(id) || wrongPairFlash) return;
    if (!matchRunning && !matchCompleted) setMatchRunning(true);
    if (selectedRightId === id) {
      setSelectedRightId(null);
      return;
    }
    setSelectedRightId(id);
    if (selectedLeftId) {
      evaluateMatchPair(selectedLeftId, id);
    }
  };

  const filteredListCards = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    if (!q) return orderedScopedCards;
    return orderedScopedCards.filter(
      (c) =>
        c.front.toLowerCase().includes(q) ||
        c.reading.toLowerCase().includes(q) ||
        c.meaning.toLowerCase().includes(q) ||
        c.subGroup.toLowerCase().includes(q)
    );
  }, [orderedScopedCards, listSearch]);

  const deckKnownCount = deckCards.filter((c) => knownSet.has(c.id)).length;
  const deckUnknownCount = deckCards.filter((c) => unknownSet.has(c.id)).length;
  const bestMatchSec = cardProgress.bestMatchSecondsByDeck?.[activeScopeKey];

  return (
    <div className="space-y-6">
      {/* Header & Deck / Lesson Switcher */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              한문 시험범위 클래스카드 암기
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              한자 · 부수 · 사자성어 암기실
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* Grouping Toggle: 유형별 분류 vs 과별 학습 */}
            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200/70 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setGroupingMode('deck')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  groupingMode === 'deck'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                유형별 분류
              </button>
              <button
                type="button"
                onClick={() => setGroupingMode('lesson')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  groupingMode === 'lesson'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                과별 학습
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-300 tabular-nums">
              <span>
                전체 암기 <strong className="text-emerald-700 dark:text-emerald-400">{totalAllKnown}</strong> /{' '}
                {totalAllCards}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span>
                현재 세트 <strong className="text-slate-900 dark:text-white">{deckKnownCount}</strong> /{' '}
                {deckCards.length}
              </span>
            </div>
          </div>
        </div>

        {/* Deck Cards (유형별 분류) OR Lesson Cards (과별 학습) */}
        {groupingMode === 'deck' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {HANMUN_DECKS.map((deck) => {
              const items = HANMUN_CARDS.filter((c) => c.deckId === deck.id);
              const known = items.filter((c) => knownSet.has(c.id)).length;
              const pct = items.length > 0 ? Math.round((known / items.length) * 100) : 0;
              const isSelected = deck.id === activeDeckId;
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => onSelectDeck(deck.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-slate-50/70 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold leading-snug">{deck.title}</div>
                    <div
                      className={`text-[11px] mt-1 leading-snug ${
                        isSelected ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {deck.subtitle}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                      <span className={isSelected ? 'text-emerald-300 dark:text-emerald-700' : 'text-emerald-700 dark:text-emerald-400'}>
                        암기 {known}/{items.length}
                      </span>
                      <span className={isSelected ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}>
                        {pct}%
                      </span>
                    </div>
                    <div
                      className={`h-1.5 w-full rounded-full overflow-hidden ${
                        isSelected ? 'bg-slate-700 dark:bg-slate-300' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`h-full transition-all duration-200 ${
                          isSelected ? 'bg-emerald-400 dark:bg-emerald-600' : 'bg-emerald-600 dark:bg-emerald-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {HANMUN_LESSONS.map((lesson) => {
              const items = HANMUN_CARDS.filter((c) => getHanmunCardLessonId(c) === lesson.id);
              const known = items.filter((c) => knownSet.has(c.id)).length;
              const pct = items.length > 0 ? Math.round((known / items.length) * 100) : 0;
              const isSelected = lesson.id === activeLessonId;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-slate-50/70 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold leading-snug">{lesson.title}</div>
                    <div
                      className={`text-[11px] mt-1 leading-snug ${
                        isSelected ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {lesson.subtitle}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                      <span className={isSelected ? 'text-emerald-300 dark:text-emerald-700' : 'text-emerald-700 dark:text-emerald-400'}>
                        암기 {known}/{items.length}
                      </span>
                      <span className={isSelected ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}>
                        {pct}%
                      </span>
                    </div>
                    <div
                      className={`h-1.5 w-full rounded-full overflow-hidden ${
                        isSelected ? 'bg-slate-700 dark:bg-slate-300' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`h-full transition-all duration-200 ${
                          isSelected ? 'bg-emerald-400 dark:bg-emerald-600' : 'bg-emerald-600 dark:bg-emerald-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Scope Rule Notice */}
        {activeScopeMeta.ruleNotice && (
          <div className="px-4 py-2.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/70 text-xs sm:text-sm text-amber-950 dark:text-amber-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
            <span>{activeScopeMeta.ruleNotice}</span>
          </div>
        )}

        {/* Mode Tabs & Subgroup Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          {/* 4 ClassCard Modes */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit max-w-full">
            {(
              [
                { id: 'flashcard', label: '암기 카드 (전체 화면)', icon: Layers },
                { id: 'quiz', label: '리콜 퀴즈', icon: HelpCircle },
                { id: 'match', label: '매칭 게임', icon: Sparkles },
                { id: 'list', label: '전체 목록', icon: ListChecks },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (id === 'flashcard') {
                      openFlashcardScreen();
                    } else {
                      setIsFlashcardFullscreen(false);
                      setActiveTab(id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* SubGroup Filter */}
          {subGroups.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSubGroupFilter('전체')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  subGroupFilter === '전체'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                }`}
              >
                전체 ({deckCards.length})
              </button>
              {subGroups.map((grp) => {
                const cnt = deckCards.filter((c) => getGroupLabel(c) === grp).length;
                const active = subGroupFilter === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setSubGroupFilter(grp)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    {grp} ({cnt})
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* TAB 1: DEDICATED ZERO-SCROLL FULL-VIEWPORT CLASSCARD OVERLAY        */}
      {/* =================================================================== */}
      {activeTab === 'flashcard' && isFlashcardFullscreen && (
        <div
          className="fixed inset-0 z-50 h-dvh w-full max-w-full overflow-hidden overscroll-none touch-none bg-[#F5F4F0] dark:bg-slate-950 flex flex-col select-none"
          role="dialog"
          aria-modal="true"
          aria-label="한문 클래스카드 집중 암기"
        >
          {/* Compact Top Header Bar */}
          <header className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-2.5 sm:px-6 h-12 sm:h-13 flex items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <button
                type="button"
                onClick={exitFlashcardScreen}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>나가기</span>
              </button>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                  {activeScopeMeta.title}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setUnknownOnly((prev) => !prev)}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  unknownOnly
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                미암기 ({scopedCards.filter((c) => !knownSet.has(c.id)).length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setReverseSide((prev) => !prev);
                  setSnapCoverInstant(true);
                  setIsFlipped(false);
                }}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  reverseSide
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {reverseSide ? '뜻먼저' : '한자먼저'}
              </button>
              <button
                type="button"
                onClick={handleToggleRandomOrder}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isRandomOrder
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
                title="순서 섞기"
              >
                <Shuffle className="w-3 h-3" />
                <span className="hidden sm:inline">{isRandomOrder ? '랜덤중' : '섞기'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDeckProgress(deckCards.map((c) => c.id));
                  setCardIndex(0);
                  setIsFlipped(false);
                  setRoundDone(false);
                  resetDragState(true);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                title="세트 초기화"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </header>

          {/* Compact Progress Strip */}
          {flashcardPool.length > 0 && !roundDone && currentCard && (
            <div className="shrink-0 px-3 sm:px-6 pt-2 pb-1 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                <span className="truncate">
                  {currentCard.subGroup} · {currentCard.sourceLabel}
                </span>
                <span className="shrink-0 font-bold text-slate-900 dark:text-slate-100">
                  {safeCardIndex + 1} / {flashcardPool.length}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-slate-900 dark:bg-emerald-400 transition-all duration-200"
                  style={{
                    width: `${Math.round(((safeCardIndex + 1) / flashcardPool.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Main Full-Width Zero-Scroll Card Stage */}
          <div className="flex-1 min-h-0 w-full px-1.5 sm:px-4 py-1.5 flex flex-col">
            {flashcardPool.length === 0 ? (
              <div className="m-auto w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    모르는 카드가 없습니다
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    현재 범위의 모든 카드를 &lsquo;알아요&rsquo;로 암기 완료했습니다.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setUnknownOnly(false)}
                    className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
                  >
                    전체 카드 보기
                  </button>
                  <button
                    type="button"
                    onClick={exitFlashcardScreen}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    목록으로
                  </button>
                </div>
              </div>
            ) : roundDone ? (
              <div className="m-auto w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-7 sm:p-9 text-center space-y-5">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    1회독을 마쳤습니다
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                    암기 완료 {deckKnownCount}장 · 복습 필요 {deckUnknownCount}장 · 전체{' '}
                    {deckCards.length}장
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {scopedCards.some((c) => !knownSet.has(c.id)) && (
                    <button
                      type="button"
                      onClick={() => {
                        setUnknownOnly(true);
                        setCardIndex(0);
                        setRoundDone(false);
                        setIsFlipped(false);
                      }}
                      className="px-4 py-2.5 rounded-lg bg-rose-600 text-xs sm:text-sm font-semibold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      미암기 카드만 ({scopedCards.filter((c) => !knownSet.has(c.id)).length}장)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReshuffle}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    섞어서 다시
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardIndex(0);
                      setRoundDone(false);
                      setIsFlipped(false);
                    }}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    처음부터
                  </button>
                  <button
                    type="button"
                    onClick={exitFlashcardScreen}
                    className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    세트·목록으로
                  </button>
                </div>
              </div>
            ) : currentCard ? (() => {
              const willCommitKnown =
                dragAxis === 'vertical' &&
                dragDown >= commitDownThreshold &&
                dragDown >= dynamicCancelFloor &&
                !dragCancelTriggered;
              const isPullingDown = dragAxis === 'vertical' && dragDown > 6;
              const showUnderlyingAnswer = isPullingDown || isFlipped;
              const coverTranslatePx =
                dragAxis === 'vertical'
                  ? Math.max(0, dragDown * 1.75)
                  : 0;
              const shouldAnimateCover = !isDraggingCard && !snapCoverInstant;

              const horizontalLabel =
                dragAxis === 'horizontal'
                  ? dragX <= -horizontalSwipeThreshold
                    ? '손을 놓으면 다음 카드로 →'
                    : dragX >= horizontalSwipeThreshold
                      ? '← 손을 놓으면 이전 카드로'
                      : dragX < 0
                        ? '더 당기고 놓으면 다음 카드 →'
                        : '← 더 당기고 놓으면 이전 카드'
                  : null;

              return (
                <div className="flex-1 min-h-0 w-full max-w-full overflow-hidden flex items-stretch gap-2.5 sm:gap-4">
                  {/* Tablet+ Left Side Rail: 이전 카드 (Enlarged touch rail) */}
                  <button
                    type="button"
                    onClick={() => handleStepCard(-1)}
                    disabled={safeCardIndex === 0}
                    aria-label="이전 카드"
                    className="hidden sm:flex w-24 md:w-32 lg:w-36 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-500 active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-2.5 cursor-pointer shadow-xs"
                  >
                    <ArrowLeft className="w-8 h-8 md:w-9 md:h-9" />
                    <span className="text-sm md:text-base font-bold">이전</span>
                  </button>

                  {/* Center Interactive Card */}
                  <div
                    ref={cardStageRef}
                    onPointerDown={handleCardPointerDown}
                    onPointerMove={handleCardPointerMove}
                    onPointerUp={handleCardPointerEnd}
                    onPointerCancel={handleCardPointerCancel}
                    style={{
                      transform:
                        dragAxis === 'horizontal'
                          ? `translateX(${dragX}px) rotate(${(dragX * 0.015).toFixed(2)}deg)`
                          : undefined,
                    }}
                    className={`relative flex-1 min-w-0 h-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex flex-col touch-none overscroll-none select-none ${
                      isDraggingCard ? '' : 'transition-transform duration-200 ease-out'
                    }`}
                  >
                    {/* Horizontal Swipe Non-Marking Feedback Pill */}
                    {horizontalLabel && (
                      <div className="absolute top-10 inset-x-0 z-30 flex justify-center pointer-events-none px-4">
                        <div className="px-4 py-1.5 rounded-full bg-slate-900/90 dark:bg-slate-100/95 text-white dark:text-slate-900 text-xs font-bold shadow-md">
                          {horizontalLabel}
                        </div>
                      </div>
                    )}

                    {/* Top Stationary Front Hanja / Prompt Band (~44% height on mobile, ~42% on tablet+) */}
                    <div className="flex-[44] sm:flex-[42] min-h-0 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-8 py-3 sm:py-5 flex flex-col justify-between gap-1.5 pointer-events-none touch-none select-none">
                      <div className="flex items-center justify-between text-xs shrink-0">
                        <span className="text-slate-400 dark:text-slate-500 font-medium">
                          {reverseSide ? '뜻 · 독음 (고정)' : '한자 (고정)'}
                        </span>
                        {knownSet.has(currentCard.id) ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            알아요
                          </span>
                        ) : unknownSet.has(currentCard.id) ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                            <XCircle className="w-3.5 h-3.5" />
                            복습 필요
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">미학습</span>
                        )}
                      </div>

                      <div className="my-auto py-1 sm:py-2 flex flex-col items-center justify-center text-center">
                        {!reverseSide ? (
                          <div className="space-y-1.5 sm:space-y-2">
                            <div
                              className={`${getFrontTextSizeClass(
                                currentCard.front
                              )} font-hanja font-semibold tracking-wider text-slate-900 dark:text-slate-50 leading-tight`}
                            >
                              {currentCard.front}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {currentCard.kind === 'idiom'
                                ? '4글자 성어의 음과 뜻을 떠올려 보세요'
                                : currentCard.kind === 'radical'
                                  ? '부수 명칭과 음훈을 떠올려 보세요'
                                  : '한자의 음과 뜻을 떠올려 보세요'}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5 sm:space-y-2">
                            {currentCard.kind === 'hanja' ? (
                              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                                {currentCard.meaning}
                              </div>
                            ) : currentCard.kind === 'radical' ? (
                              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                                {currentCard.reading} ({currentCard.meaning})
                              </div>
                            ) : (
                              <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-slate-50 max-w-2xl mx-auto leading-relaxed break-keep">
                                {currentCard.meaning}
                              </div>
                            )}
                            <div className="text-xs text-slate-400 dark:text-slate-500">
                              뜻을 보고 해당하는 한자를 떠올려 보세요
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="h-1 shrink-0" />
                    </div>

                    {/* Lower Answer + Cover Curtain Region (~56% height on mobile, ~58% on tablet+), keyed per card so next word ALWAYS starts 100% covered */}
                    <div
                      key={currentCard.id}
                      ref={coverZoneRef}
                      className="relative flex-[56] sm:flex-[58] min-h-0 overflow-hidden bg-[#FAF9F6] dark:bg-slate-950 touch-none select-none"
                    >
                      {/* Underlying Answer Layer (Top-aligned so meaning + every charGloss stay immediately visible when cover slides DOWN) */}
                      <div
                        className={`absolute inset-0 px-2.5 sm:px-6 pt-2.5 sm:pt-4 pb-3 flex flex-col items-center justify-start text-center gap-1.5 sm:gap-2.5 ${
                          showUnderlyingAnswer
                            ? 'opacity-100 transition-opacity duration-150'
                            : 'opacity-0'
                        } ${
                          isFlipped && !isDraggingCard
                            ? 'overflow-y-auto touch-pan-y'
                            : 'overflow-hidden pointer-events-none touch-none'
                        }`}
                      >
                        {!reverseSide ? (
                          <div className="space-y-0.5 sm:space-y-1 w-full">
                            <div className="text-lg sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 leading-tight">
                              {currentCard.kind === 'hanja'
                                ? currentCard.meaning
                                : currentCard.reading}
                            </div>
                            {currentCard.kind !== 'hanja' && (
                              <div className="text-xs sm:text-lg font-semibold text-slate-900 dark:text-slate-100 max-w-2xl mx-auto leading-snug break-keep">
                                {currentCard.meaning}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-0.5 sm:space-y-1 w-full">
                            <div className="text-2xl sm:text-4xl font-hanja font-semibold tracking-wider text-emerald-700 dark:text-emerald-400 leading-tight">
                              {currentCard.front}
                            </div>
                            <div className="text-xs sm:text-lg font-bold text-slate-800 dark:text-slate-200 leading-snug break-keep">
                              {currentCard.kind === 'hanja'
                                ? currentCard.meaning
                                : `${currentCard.reading} · ${currentCard.meaning}`}
                            </div>
                          </div>
                        )}

                        {currentCard.charGlosses && currentCard.charGlosses.length > 0 && (
                          <div
                            className={
                              currentCard.charGlosses.length === 4 || currentCard.charGlosses.length === 8
                                ? 'grid grid-cols-4 gap-1 sm:gap-2 w-full max-w-xl mx-auto'
                                : 'flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 w-full max-w-xl mx-auto'
                            }
                          >
                            {currentCard.charGlosses.map((cg, i) => (
                              <div
                                key={`${currentCard.id}-sheet-cg-${i}`}
                                className={`px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center shadow-xs min-w-0 ${
                                  currentCard.charGlosses &&
                                  currentCard.charGlosses.length !== 4 &&
                                  currentCard.charGlosses.length !== 8
                                    ? 'min-w-[62px] sm:min-w-[78px]'
                                    : ''
                                }`}
                              >
                                <div className="text-sm sm:text-lg font-hanja font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                                  {cg.char}
                                </div>
                                <div className="text-[10px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 mt-0.5 leading-tight break-keep">
                                  {cg.gloss}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {currentCard.hint && (
                          <div className="pt-1 sm:pt-1.5 border-t border-slate-200/80 dark:border-slate-800 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-snug break-keep">
                            {currentCard.hint}
                          </div>
                        )}
                      </div>

                      {/* Cover Extra Card (Touchable & Draggable directly!) */}
                      <div
                        style={{
                          transform: isFlipped && dragAxis !== 'vertical'
                            ? 'translateY(100%)'
                            : `translateY(${coverTranslatePx}px)`,
                        }}
                        className={`absolute inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-6 border-t shadow-[0_8px_24px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] touch-none select-none ${
                          isFlipped && dragAxis !== 'vertical'
                            ? 'pointer-events-none'
                            : 'cursor-grab active:cursor-grabbing'
                        } ${
                          willCommitKnown
                            ? 'bg-emerald-50 dark:bg-emerald-950/95 border-emerald-400 dark:border-emerald-600'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        } ${shouldAnimateCover ? 'transition-transform duration-150 ease-out' : ''}`}
                      >
                        <div className="flex flex-col items-center gap-1.5 sm:gap-2 text-center pointer-events-none">
                          <div
                            className={`w-10 h-1 rounded-full ${
                              willCommitKnown ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-slate-300 dark:bg-slate-600'
                            }`}
                          />
                          <div
                            className={`text-[11px] sm:text-sm font-bold px-2.5 sm:px-3 py-1 rounded-full ${
                              willCommitKnown
                                ? 'bg-emerald-100 dark:bg-emerald-900/80 text-emerald-900 dark:text-emerald-100'
                                : isPullingDown && dragCancelTriggered
                                  ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100'
                                  : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {willCommitKnown
                              ? "✓ 놓으면 '알아요'로 표시하고 다음 카드 (위로 올리면 취소)"
                              : isPullingDown
                                ? dragCancelTriggered
                                  ? '↑ 위로 올리는 중 — 놓으면 취소 (기록 안 함)'
                                  : "▼ 더 내려 유지 · 놓으면 '알아요' (위로 올리면 취소)"
                                : "▼ 가림막을 아래로 내리면 뜻 · 한자 풀이 (내린 채로 놓으면 '알아요')"}
                          </div>
                        </div>

                        <div className="my-auto text-center space-y-1.5 px-3 pointer-events-none">
                          <div className="text-sm sm:text-base font-semibold text-slate-500 dark:text-slate-300">
                            아래로 끌어내려 정답 확인하기
                          </div>
                          <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-400">
                            위로 되돌리면 취소 · 좌우로 밀면 기록 없이 이동
                          </div>
                        </div>

                        <div className="h-1 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Tablet+ Right Side Rail: 다음 카드 (Enlarged touch rail) */}
                  <button
                    type="button"
                    onClick={() => handleStepCard(1)}
                    aria-label="다음 카드"
                    className="hidden sm:flex w-24 md:w-32 lg:w-36 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] transition-all flex-col items-center justify-center gap-2.5 cursor-pointer shadow-xs"
                  >
                    <ArrowRight className="w-8 h-8 md:w-9 md:h-9" />
                    <span className="text-sm md:text-base font-bold">다음</span>
                  </button>
                </div>
              );
            })() : null}
          </div>

          {/* Bottom Action Bar (Always reachable inside 100dvh, zero scroll) */}
          {flashcardPool.length > 0 && !roundDone && currentCard && (
            <footer className="shrink-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 sm:px-6 py-2">
              <div className="w-full flex items-center justify-between gap-1.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => handleStepCard(-1)}
                  disabled={safeCardIndex === 0}
                  aria-label="이전 카드"
                  className="sm:hidden py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>이전</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleJudgeCard(false)}
                  className="flex-1 py-2.5 px-1.5 sm:px-2 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-1 transition-colors cursor-pointer min-w-0"
                >
                  <X className="w-4 h-4 shrink-0" />
                  <span>몰라요</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSnapCoverInstant(false);
                    setIsFlipped((prev) => !prev);
                  }}
                  className="py-2.5 px-3 sm:px-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  {isFlipped ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{isFlipped ? '가리기' : '뜻 보기'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleJudgeCard(true)}
                  className="flex-1 py-2.5 px-1.5 sm:px-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1 transition-colors cursor-pointer min-w-0"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>알아요</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStepCard(1)}
                  aria-label="다음 카드"
                  className="sm:hidden py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer shrink-0"
                >
                  <span>다음</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </footer>
          )}
        </div>
      )}

      {/* Fallback Inline Card if activeTab === 'flashcard' and fullscreen closed */}
      {activeTab === 'flashcard' && !isFlashcardFullscreen && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-4">
          <Layers className="w-10 h-10 text-slate-700 dark:text-slate-300 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {activeScopeMeta.title} · 클래스카드 집중 학습
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              스크롤 없이 한 화면을 가득 채워 카드를 아래로 당기며 뜻·한자를 확인하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={openFlashcardScreen}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>암기 카드 전체 화면 시작 ({flashcardPool.length}장)</span>
          </button>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 2: RECALL QUIZ (리콜 4지선다 퀴즈)                               */}
      {/* =================================================================== */}
      {activeTab === 'quiz' && (
        <section className="max-w-3xl sm:max-w-5xl mx-auto">
          {quizFinished ? (
            <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 text-center space-y-5">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">리콜 퀴즈 완료</h2>
                <p className="text-base font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                  정답 {quizScore.correct} / {quizScore.total} (
                  {quizScore.total > 0
                    ? Math.round((quizScore.correct / quizScore.total) * 100)
                    : 0}
                  %)
                </p>
                {quizWrongIds.length > 0 && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    틀린 {quizWrongIds.length}개 카드는 자동으로 &lsquo;복습 필요&rsquo;에 표시되었습니다.
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {quizWrongIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startNewQuizRound(quizWrongIds)}
                    className="px-4 py-2.5 rounded-lg bg-rose-600 text-xs sm:text-sm font-semibold text-white hover:bg-rose-700 cursor-pointer"
                  >
                    틀린 문제만 다시 풀기 ({quizWrongIds.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startNewQuizRound()}
                  className="px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
                >
                  새 퀴즈 세트 시작
                </button>
              </div>
            </div>
          ) : currentQuizCard ? (
            <div className="flex items-stretch gap-3">
              {/* Tablet+ Only Left Rail: 이전 문제 (Enlarged) */}
              <button
                type="button"
                onClick={handlePrevQuiz}
                disabled={quizIndex === 0}
                aria-label="이전 문제"
                className="hidden sm:flex w-24 md:w-32 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-500 active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <ArrowLeft className="w-7 h-7 md:w-8 md:h-8" />
                <span className="text-sm font-bold">이전</span>
              </button>

              {/* Center: Recall Quiz Card */}
              <div className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {currentQuizCard.subGroup} · {currentQuizCard.sourceLabel}
                  </span>
                  <span>
                    문제 {quizIndex + 1} / {quizOrder.length} · 점수 {quizScore.correct}
                  </span>
                </div>

                <div className="py-5 sm:py-6 text-center border-y border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {currentQuizCard.kind === 'idiom'
                      ? '다음 성어의 독음과 뜻으로 알맞은 것은?'
                      : currentQuizCard.kind === 'radical'
                        ? '다음 부수 변형의 명칭과 원래 부수는?'
                        : '다음 한자(어)의 음과 뜻으로 알맞은 것은?'}
                  </div>
                  <div
                    className={`${getFrontTextSizeClass(
                      currentQuizCard.front
                    )} font-hanja font-semibold tracking-wider text-slate-900 dark:text-slate-50 py-2`}
                  >
                    {currentQuizCard.front}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {quizChoices.map((choice, idx) => {
                    const isSelected = selectedChoiceId === choice.id;
                    const isAnswer = choice.id === currentQuizCard.id;
                    const revealed = selectedChoiceId !== null;

                    let btnStyle =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800';
                    if (revealed) {
                      if (isAnswer) {
                        btnStyle =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100 font-semibold';
                      } else if (isSelected) {
                        btnStyle = 'border-rose-400 bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200';
                      } else {
                        btnStyle = 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-400 dark:text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={revealed}
                        onClick={() => handleSelectQuizOption(choice.id)}
                        className={`w-full text-left px-3.5 sm:px-4 py-3 sm:py-3.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${
                          revealed ? 'cursor-default' : 'cursor-pointer'
                        } ${btnStyle}`}
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 shrink-0">
                            {idx + 1}.
                          </span>
                          <span
                            className={`leading-snug ${
                              choice.kind === 'radical' ? 'font-hanja' : ''
                            }`}
                          >
                            {formatBackChoiceLabel(choice)}
                          </span>
                          {revealed && (
                            <span className="font-hanja text-xs font-semibold text-slate-500 dark:text-slate-400">
                              ({choice.front})
                            </span>
                          )}
                        </div>
                        {revealed && isAnswer && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                        {revealed && isSelected && !isAnswer && (
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedChoiceId !== null && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 rounded-lg px-3.5 py-3 border border-slate-200/70 dark:border-slate-700 space-y-2.5">
                      {currentQuizCard.charGlosses && currentQuizCard.charGlosses.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          {currentQuizCard.charGlosses.map((cg, i) => (
                            <div
                              key={`${currentQuizCard.id}-quiz-cg-${i}`}
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center min-w-[56px]"
                            >
                              <div className="text-base font-hanja font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                                {cg.char}
                              </div>
                              <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                                {cg.gloss}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <div>
                        {currentQuizCard.hint ? (
                          <span>참고: {currentQuizCard.hint}</span>
                        ) : (
                          <span>
                            정답:{' '}
                            <strong className="text-slate-900 dark:text-white">
                              <span className="font-hanja">{currentQuizCard.front}</span> ·{' '}
                              {formatBackChoiceLabel(currentQuizCard)}
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="sm:hidden w-full min-h-13 px-6 py-3.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-sm font-bold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>{quizIndex + 1 >= quizOrder.length ? '결과 보기' : '다음 문제'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Tablet+ Only Right Rail: 다음 문제 / 결과 보기 (Enlarged) */}
              <button
                type="button"
                onClick={handleNextQuiz}
                aria-label={quizIndex + 1 >= quizOrder.length ? '결과 보기' : '다음 문제'}
                className={`hidden sm:flex w-24 md:w-32 shrink-0 rounded-2xl border active:scale-[0.98] transition-all flex-col items-center justify-center gap-2 cursor-pointer shadow-xs ${
                  selectedChoiceId !== null
                    ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                <ArrowRight className="w-7 h-7 md:w-8 md:h-8" />
                <span className="text-sm font-bold leading-tight text-center">
                  {quizIndex + 1 >= quizOrder.length ? '결과 보기' : '다음'}
                </span>
              </button>
            </div>
          ) : null}
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 3: MATCH GAME (매칭 게임)                                        */}
      {/* =================================================================== */}
      {activeTab === 'match' && (
        <section className="max-w-4xl mx-auto space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs sm:text-sm font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                <Timer className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                {(matchElapsedMs / 1000).toFixed(1)}초
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                완료 {matchedIds.length}/{matchPairs.length}쌍
              </span>
              <span className="text-rose-600 dark:text-rose-400">실수 {matchMistakes}회</span>
              {bestMatchSec !== undefined && (
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  최고 {bestMatchSec.toFixed(1)}초
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setupMatchRound(matchOffset + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              새 6쌍 뽑기
            </button>
          </div>

          {matchCompleted ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 text-center space-y-4">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">매칭 클리어!</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                  기록 {(matchElapsedMs / 1000).toFixed(1)}초 · 실수 {matchMistakes}회
                </p>
              </div>
              <button
                type="button"
                onClick={() => setupMatchRound(matchOffset + 1)}
                className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
              >
                다음 6쌍 계속하기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column: Hanja / Radical / Idiom */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                  한자 · 성어 · 부수
                </div>
                {matchLeftIds.map((id) => {
                  const card = matchPairs.find((c) => c.id === id);
                  if (!card) return null;
                  const isMatched = matchedIds.includes(id);
                  const isSelected = selectedLeftId === id;
                  const isWrong = wrongPairFlash?.left === id;
                  return (
                    <button
                      key={`L-${id}`}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleTapLeftTile(id)}
                      className={`w-full min-h-[64px] px-4 py-3 rounded-xl border text-center transition-all flex items-center justify-center ${
                        isMatched
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 opacity-35 cursor-default'
                          : isWrong
                            ? 'bg-rose-50 dark:bg-rose-950/70 border-rose-500 text-rose-900 dark:text-rose-200'
                            : isSelected
                              ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-slate-400 dark:hover:border-slate-500 cursor-pointer'
                      }`}
                    >
                      <span
                        className={`font-hanja font-semibold tracking-wider ${
                          card.front.length > 6 ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
                        }`}
                      >
                        {card.front}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Reading + Meaning */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                  독음 · 뜻
                </div>
                {matchRightIds.map((id) => {
                  const card = matchPairs.find((c) => c.id === id);
                  if (!card) return null;
                  const isMatched = matchedIds.includes(id);
                  const isSelected = selectedRightId === id;
                  const isWrong = wrongPairFlash?.right === id;
                  return (
                    <button
                      key={`R-${id}`}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleTapRightTile(id)}
                      className={`w-full min-h-[64px] px-4 py-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                        isMatched
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 opacity-35 cursor-default'
                          : isWrong
                            ? 'bg-rose-50 dark:bg-rose-950/70 border-rose-500 text-rose-900 dark:text-rose-200'
                            : isSelected
                              ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 cursor-pointer'
                      }`}
                    >
                      <span
                        className={`text-xs sm:text-sm font-medium leading-snug ${
                          card.kind === 'radical' ? 'font-hanja' : ''
                        }`}
                      >
                        {formatBackChoiceLabel(card)}
                      </span>
                      {isMatched && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 4: LIST VIEW (전체 목록 + 가리기)                                */}
      {/* =================================================================== */}
      {activeTab === 'list' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-800/40">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="한자, 독음, 뜻 검색..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleRandomOrder}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  isRandomOrder
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                {isRandomOrder ? '랜덤 순서 중' : '순서 섞기'}
              </button>
              {isRandomOrder && (
                <button
                  type="button"
                  onClick={handleReshuffle}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  다시 섞기
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setHideListFront((prev) => !prev);
                  setPeekedRowIds({});
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  hideListFront
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {hideListFront ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                한자 가리기
              </button>
              <button
                type="button"
                onClick={() => {
                  setHideListBack((prev) => !prev);
                  setPeekedRowIds({});
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  hideListBack
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {hideListBack ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                뜻·독음 가리기
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredListCards.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                검색 조건에 맞는 항목이 없습니다.
              </div>
            ) : (
              filteredListCards.map((card, index) => {
                const isKnown = knownSet.has(card.id);
                const isUnknown = unknownSet.has(card.id);
                const frontHidden = hideListFront && !peekedRowIds[`F-${card.id}`];
                const backHidden = hideListBack && !peekedRowIds[`B-${card.id}`];

                return (
                  <div
                    key={card.id}
                    className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-2.5 sm:gap-4 min-w-0 flex-1">
                      <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums w-6 shrink-0 pt-1 sm:pt-0">
                        {index + 1}
                      </span>

                      {/* Front cell */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!hideListFront) return;
                          setPeekedRowIds((prev) => ({
                            ...prev,
                            [`F-${card.id}`]: !prev[`F-${card.id}`],
                          }));
                        }}
                        className={`min-w-[88px] sm:min-w-[155px] text-left shrink-0 ${
                          hideListFront ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        {frontHidden ? (
                          <span className="inline-block px-3 py-1 rounded bg-slate-200 dark:bg-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                            터치하여 확인
                          </span>
                        ) : (
                          <span className="text-lg sm:text-xl font-hanja font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                            {card.front}
                          </span>
                        )}
                      </button>

                      {/* Back cell */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!hideListBack) return;
                          setPeekedRowIds((prev) => ({
                            ...prev,
                            [`B-${card.id}`]: !prev[`B-${card.id}`],
                          }));
                        }}
                        className={`text-left flex-1 min-w-0 ${
                          hideListBack ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        {backHidden ? (
                          <span className="inline-block px-3 py-1 rounded bg-slate-200 dark:bg-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                            터치하여 확인
                          </span>
                        ) : (
                          <div className="space-y-1">
                            <div
                              className={`text-sm font-semibold text-slate-900 dark:text-slate-100 ${
                                card.kind === 'radical' ? 'font-hanja' : ''
                              }`}
                            >
                              {formatBackChoiceLabel(card)}
                            </div>
                            {card.charGlosses && card.charGlosses.length > 0 && (
                              <div className="text-xs font-medium text-slate-700 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                {card.charGlosses.map((cg, idx) => (
                                  <span key={`${card.id}-list-cg-${idx}`}>
                                    <span className="font-hanja font-semibold text-sm text-slate-900 dark:text-slate-100">
                                      {cg.char}
                                    </span>
                                    <span>({cg.gloss})</span>
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {card.subGroup}
                              {card.hint ? ` · ${card.hint}` : ''}
                            </div>
                          </div>
                        )}
                      </button>
                    </div>

                    {/* Known / Unknown Toggle */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => onMarkCard(card.id, !isKnown)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          isKnown
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                            : isUnknown
                              ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:border-emerald-300 dark:hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-300'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        {isKnown ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            암기 완료
                          </>
                        ) : isUnknown ? (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                            복습 필요
                          </>
                        ) : (
                          <span>암기 체크</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}
    </div>
  );
};
