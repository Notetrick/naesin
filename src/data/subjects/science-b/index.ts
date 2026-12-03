import { SubjectModule } from '../../../types/study';
import { SCIENCE_B_CURRICULUM_UNITS } from './curriculum';
import { SCIENCE_B_UNIT1_QUESTIONS } from './questionsUnit1';
import { SCIENCE_B_UNIT2_QUESTIONS } from './questionsUnit2';
import { SCIENCE_B_UNIT3_QUESTIONS } from './questionsUnit3';
import { SCIENCE_B_EXTRA_OX, SCIENCE_B_MASTERY_QUESTIONS } from './extraMastery';

export const SCIENCE_B_MODULE: SubjectModule = {
  meta: {
    id: 'science-b',
    categoryId: 'science',
    shortLabel: '과학 B',
    title: '통합과학2 B',
    subtitle: '산과 염기·중화 반응 및 물질 변화와 에너지 (3단원 · 120 OX · 실전+총합 마스터)',
    accent: 'biotech',
    hasSimulators: true,
    modulePathHint: 'src/data/subjects/science-b',
  },
  units: SCIENCE_B_CURRICULUM_UNITS.map((unit) => ({
    ...unit,
    oxChecks: [...unit.oxChecks, ...(SCIENCE_B_EXTRA_OX[String(unit.id)] ?? [])],
  })),
  questions: [
    ...SCIENCE_B_UNIT1_QUESTIONS,
    ...SCIENCE_B_UNIT2_QUESTIONS,
    ...SCIENCE_B_UNIT3_QUESTIONS,
    ...SCIENCE_B_MASTERY_QUESTIONS,
  ],
};
