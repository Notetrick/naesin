import { SubjectModule } from '../../../types/study';

export const HANMUN_MODULE: SubjectModule = {
  meta: {
    id: 'hanmun',
    categoryId: 'hanmun',
    shortLabel: '한문',
    title: '고등학교 한문',
    subtitle: '한자 원리 · 6번 부수 · 고사성어 · 어휘력 클래스카드 암기 전용',
    accent: 'hanmun',
    hasSimulators: false,
    isFlashcardOnly: true,
    modulePathHint: 'src/data/subjects/hanmun',
  },
  units: [],
  questions: [],
};
