export type MainCategoryId = 'social' | 'science' | 'history' | 'hanmun';

export type SubjectId =
  | 'social-a'
  | 'social-b'
  | 'social-c'
  | 'social-d'
  | 'science-a'
  | 'science-b'
  | 'science-c'
  | 'science-d'
  | 'history'
  | 'hanmun';

export type UnitId = number | string;

export type StudyMode =
  | 'subjects'
  | 'concepts'
  | 'simulators'
  | 'history-flow'
  | 'hanmun-cards'
  | 'practice'
  | 'wrong-notes'
  | 'wrong-review';

export type QuestionDifficulty = '기초' | '심화' | '킬러' | '서술형';

export type AccentDomain = 'ecology' | 'biotech' | 'social' | 'history' | 'hanmun';

export interface TextSegment {
  type: 'text' | 'blank' | 'note' | 'emphasis';
  content: string;
  id?: string;
  hint?: string;
}

export interface BulletPoint {
  id: string;
  segments: TextSegment[];
  subBullets?: {
    id: string;
    segments: TextSegment[];
  }[];
  handwrittenMemo?: string;
}

export interface ComparisonTableData {
  title: string;
  headers: string[];
  rows: {
    label: string;
    cells: TextSegment[][];
  }[];
}

export interface ConceptSection {
  id: string;
  number: string;
  title: string;
  bullets: BulletPoint[];
  table?: ComparisonTableData;
  calloutBox?: {
    title: string;
    segments: TextSegment[];
  };
}

export interface DeepDiveItem {
  id: string;
  title: string;
  summary: string;
  details: string[];
  examTrap: string;
}

export interface OxQuestion {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface CurriculumUnit {
  id: UnitId;
  groupLabel?: string;
  chapterCode: string;
  chapterPath: string;
  title: string;
  subtitle: string;
  textbookPages: string;
  worksheetPages: string;
  accentDomain: AccentDomain;
  learningObjectives: string[];
  sections: ConceptSection[];
  deepDives: DeepDiveItem[];
  oxChecks: OxQuestion[];
  specialDiagram?:
    | 'food-pyramid'
    | 'lynx-hare'
    | 'ecosystem-recovery'
    | 'covid-structure'
    | 'well-plate'
    | 'future-matrix'
    | 'neutral-ions'
    | 'neutral-lab-graph'
    | 'energy-transfer'
    | 'history-liberation-timeline'
    | 'history-democratization'
    | 'history-unification-docs'
    | 'earth-heat-budget'
    | 'global-warming-cycle'
    | 'elnino-enso';
}

export interface ExamQuestion {
  id: string;
  unitId: UnitId;
  conceptTag?: string;
  difficulty: QuestionDifficulty;
  type: 'multiple-choice' | 'essay';
  questionNumberLabel: string;
  stem: string;
  bogiItems?: { label: string; text: string }[];
  diagramId?:
    | 'pyramid-calc'
    | 'lynx-hare-graph'
    | 'recovery-steps'
    | 'well-plate-test'
    | 'pcr-vs-antigen'
    | 'neutral-ions-graph'
    | 'neutral-temp-graph'
    | 'well-plate-neutral'
    | 'energy-exchange-table'
    | 'heat-budget-chart'
    | 'greenhouse-gas-pie'
    | 'enso-cross-section'
    | 'desert-belt-map'
    | 'science-a-efficiency-table'
    | 'science-a-car-flow';
  options?: string[];
  correctOptionIndex?: number;
  optionExplanations?: string[];
  explanation: string;
  modelAnswer?: string;
  requiredKeywords?: {
    word: string;
    synonyms?: string[];
    points: number;
  }[];
  scoringGuide?: string[];
}

export interface WrongReviewEntry {
  questionId: string;
  memo: string;
  updatedAt: string;
}

export interface PracticeViewState {
  scope: 'unit' | 'all';
  difficultyFilter: '전체' | QuestionDifficulty;
  unsolvedOnly: boolean;
  currentPage: number;
}

export interface PracticeScrollAnchor {
  scrollY: number;
  questionId?: string;
  offsetTop?: number;
}

export interface HistoryFlowProgress {
  unlockedNodeIds: string[];
  cleanFirstTryIds: string[];
  selectedNodeId?: string;
}

export type HanmunDeckId =
  | 'idioms'
  | 'radicals-6'
  | 'principle-hanja'
  | 'vocab-words';

export type HanmunLessonId =
  | 'lesson-1'
  | 'lesson-2'
  | 'lesson-3'
  | 'lesson-4'
  | 'lesson-5'
  | 'lesson-6'
  | 'lesson-7';

export type HanmunCardKind = 'idiom' | 'radical' | 'hanja' | 'vocab' | 'phrase';

export interface HanmunFlashcard {
  id: string;
  deckId: HanmunDeckId;
  kind: HanmunCardKind;
  subGroup: string;
  sourceLabel: string;
  front: string;
  reading: string;
  meaning: string;
  charGlosses?: { char: string; gloss: string }[];
  hint?: string;
}

export interface HanmunDeckMeta {
  id: HanmunDeckId;
  title: string;
  subtitle: string;
  ruleNotice?: string;
}

export interface HanmunLessonMeta {
  id: HanmunLessonId;
  title: string;
  subtitle: string;
  ruleNotice?: string;
}

export interface HanmunCardProgress {
  knownCardIds: string[];
  unknownCardIds: string[];
  selectedDeckId?: HanmunDeckId;
  bestMatchSecondsByDeck?: Record<string, number>;
}

export type HistoryFlowEraId =
  | 'liberation'
  | 'war-first-rep'
  | 'yushin-industrial'
  | 'democratization-80s'
  | 'modern-peace';

export interface HistoryFlowEraMeta {
  id: HistoryFlowEraId;
  code: string;
  title: string;
  period: string;
}

export interface HistoryFlowOption {
  id: string;
  label: string;
  isCorrect: boolean;
  causalityFeedback: string;
}

export interface HistoryFlowNode {
  id: string;
  eraId: HistoryFlowEraId;
  unitCode: string;
  categoryLabel: string;
  periodLabel: string;
  title: string;
  shortSubtitle: string;
  row: number;
  lane: 'left' | 'center' | 'right';
  prereqIds: string[];
  situationBrief: string;
  causalPrompt: string;
  options: HistoryFlowOption[];
  keyTerms: string[];
  detailedExplanation: string;
  focusEffects: string[];
  examTip: string;
  causalChain: {
    cause: string;
    event: string;
    effect: string;
  };
}

export interface StudyProgress {
  revealedBlankIds: string[];
  masteredBlankIds: string[];
  completedUnitIds: UnitId[];
  solvedQuestions: Record<
    string,
    { isCorrect: boolean; selectedIndex?: number; essayText?: string; earnedScore?: number }
  >;
  wrongQuestionIds: string[];
  wrongReviews?: Record<string, WrongReviewEntry>;
  oxAnswered: Record<string, boolean>;
  historyFlowProgress?: HistoryFlowProgress;
  hanmunCardProgress?: HanmunCardProgress;
}

export interface MainCategoryMeta {
  id: MainCategoryId;
  code: string;
  title: string;
  subtitle: string;
  subjectIds: SubjectId[];
}

export interface SubjectMeta {
  id: SubjectId;
  categoryId: MainCategoryId;
  shortLabel: string;
  title: string;
  subtitle: string;
  accent: AccentDomain;
  hasSimulators?: boolean;
  isFlashcardOnly?: boolean;
  modulePathHint: string;
}

export interface SubjectModule {
  meta: SubjectMeta;
  units: CurriculumUnit[];
  questions: ExamQuestion[];
}

export type FontScaleOption = 'sm' | 'md' | 'lg';
export type PaperToneOption = 'warm' | 'white' | 'cream';
export type PracticePageSizeOption = 5 | 10 | 15 | 20;

export interface AppPreferences {
  darkMode: boolean;
  fontScale: FontScaleOption;
  paperTone: PaperToneOption;
  reduceMotion: boolean;
  examTitle: string;
  examDate: string;
  defaultHideBlanks: boolean;
  openLastSubjectOnStart: boolean;
  practicePageSize: PracticePageSizeOption;
  hanmunSwipeAutoKnownDefault: boolean;
}

export interface PersistedAppState {
  activeSubjectId: SubjectId;
  activeUnitBySubject: Partial<Record<SubjectId, UnitId>>;
  progressBySubject: Record<SubjectId, StudyProgress>;
  practiceViewBySubject?: Partial<Record<SubjectId, PracticeViewState>>;
  updatedAt?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarColor: string;
  avatarEmoji: string;
  createdAt: number;
}

export interface MultiProfileStore {
  profiles: UserProfile[];
  activeProfileId: string;
  statesByProfileId: Record<string, PersistedAppState>;
}

