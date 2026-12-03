import { SubjectModule } from '../../../types/study';
import { SCIENCE_A_CURRICULUM_UNITS } from './curriculum';
import { SCIENCE_A_UNIT1_QUESTIONS } from './questionsUnit1';
import { SCIENCE_A_UNIT2_QUESTIONS } from './questionsUnit2';

export const SCIENCE_A_MODULE: SubjectModule = {
  meta: {
    id: 'science-a',
    categoryId: 'science',
    shortLabel: '과학 A',
    title: '통합과학 A',
    subtitle: '에너지 효율·신재생 에너지·IoT·인공지능 (2단원 개념 + 80 OX + 50 실전·총합 마스터)',
    accent: 'biotech',
    hasSimulators: false,
    modulePathHint: 'src/data/subjects/science-a',
  },
  units: SCIENCE_A_CURRICULUM_UNITS,
  questions: [...SCIENCE_A_UNIT1_QUESTIONS, ...SCIENCE_A_UNIT2_QUESTIONS],
};
