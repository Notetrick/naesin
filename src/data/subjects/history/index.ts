import { SubjectModule } from '../../../types/study';
import { HISTORY_CURRICULUM_UNITS } from './curriculum';
import { HISTORY_QUESTIONS_PART1 } from './questionsPart1';
import { HISTORY_QUESTIONS_PART2 } from './questionsPart2';
import { HISTORY_QUESTIONS_PART3 } from './questionsPart3';
import { HISTORY_EXTRA_OX, HISTORY_MASTERY_QUESTIONS } from './extraMastery';

export const HISTORY_MODULE: SubjectModule = {
  meta: {
    id: 'history',
    categoryId: 'history',
    shortLabel: '한국사',
    title: '고등학교 한국사2 (주제13~25)',
    subtitle: '광복·정부 수립·6·25·민주화·산업화·외환 위기·통일 노력 (13단원 · 455 OX · 실전+총합 마스터)',
    accent: 'history',
    hasSimulators: true,
    modulePathHint: 'src/data/subjects/history',
  },
  units: HISTORY_CURRICULUM_UNITS.map((unit) => ({
    ...unit,
    oxChecks: [...unit.oxChecks, ...(HISTORY_EXTRA_OX[String(unit.id)] ?? [])],
  })),
  questions: [
    ...HISTORY_QUESTIONS_PART1,
    ...HISTORY_QUESTIONS_PART2,
    ...HISTORY_QUESTIONS_PART3,
    ...HISTORY_MASTERY_QUESTIONS,
  ],
};
