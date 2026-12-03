import { SubjectModule } from '../../../types/study';
import { SCIENCE_D_CURRICULUM_UNITS } from './curriculum';
import { SCIENCE_D_UNIT1_QUESTIONS } from './questionsUnit1';
import { SCIENCE_D_UNIT2_QUESTIONS } from './questionsUnit2';
import { SCIENCE_D_UNIT3_QUESTIONS } from './questionsUnit3';
import { SCIENCE_D_EXTRA_OX, SCIENCE_D_MASTERY_QUESTIONS } from './extraMastery';

export const SCIENCE_D_MODULE: SubjectModule = {
  meta: {
    id: 'science-d',
    categoryId: 'science',
    shortLabel: '과학 D',
    title: '통합과학2 D (지구 환경 변화)',
    subtitle: '복사 평형·열수지·온난화·엘니뇨·사막화 (3단원 · 120 OX · 실전+총합 마스터)',
    accent: 'ecology',
    hasSimulators: true,
    modulePathHint: 'src/data/subjects/science-d',
  },
  units: SCIENCE_D_CURRICULUM_UNITS.map((unit) => ({
    ...unit,
    oxChecks: [...unit.oxChecks, ...(SCIENCE_D_EXTRA_OX[String(unit.id)] ?? [])],
  })),
  questions: [
    ...SCIENCE_D_UNIT1_QUESTIONS,
    ...SCIENCE_D_UNIT2_QUESTIONS,
    ...SCIENCE_D_UNIT3_QUESTIONS,
    ...SCIENCE_D_MASTERY_QUESTIONS,
  ],
};
