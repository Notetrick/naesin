import { CURRICULUM_UNITS } from '../../curriculum';
import { EXAM_QUESTIONS } from '../../questions';
import { SubjectModule } from '../../../types/study';
import { SCIENCE_C_EXTRA_OX, SCIENCE_C_MASTERY_QUESTIONS } from './extraMastery';

export const SCIENCE_C_MODULE: SubjectModule = {
  meta: {
    id: 'science-c',
    categoryId: 'science',
    shortLabel: '과학 C',
    title: '통합과학2 C',
    subtitle: '생태계 평형·환경 변화·감염병 진단 (5단원 · 175 OX · 실전+총합 마스터)',
    accent: 'ecology',
    hasSimulators: true,
    modulePathHint: 'src/data/subjects/science-c',
  },
  units: CURRICULUM_UNITS.map((unit) => ({
    ...unit,
    groupLabel:
      unit.accentDomain === 'ecology'
        ? 'II. 환경과 에너지 · 생태계 평형'
        : 'III. 과학과 미래사회 · 감염병과 과학',
    oxChecks: [...unit.oxChecks, ...(SCIENCE_C_EXTRA_OX[Number(unit.id)] ?? [])],
  })),
  questions: [...EXAM_QUESTIONS, ...SCIENCE_C_MASTERY_QUESTIONS],
};
