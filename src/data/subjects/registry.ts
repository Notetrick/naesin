import { MainCategoryMeta, SubjectId, SubjectModule } from '../../types/study';
import { SOCIAL_A_MODULE } from './social-a';
import { SOCIAL_B_MODULE } from './social-b';
import { SOCIAL_C_MODULE } from './social-c';
import { SOCIAL_D_MODULE } from './social-d';
import { SCIENCE_A_MODULE } from './science-a';
import { SCIENCE_B_MODULE } from './science-b';
import { SCIENCE_C_MODULE } from './science-c';
import { SCIENCE_D_MODULE } from './science-d';
import { HISTORY_MODULE } from './history';
import { HANMUN_MODULE } from './hanmun';

export const MAIN_CATEGORIES: MainCategoryMeta[] = [
  {
    id: 'social',
    code: '01',
    title: '사회 (통합사회)',
    subtitle: 'A · B · C · D 세부 영역별 개념 노트 및 내신 대비',
    subjectIds: ['social-a', 'social-b', 'social-c', 'social-d'],
  },
  {
    id: 'science',
    code: '02',
    title: '과학 (통합과학)',
    subtitle: 'A · B · C · D 세부 영역별 개념 노트, 실험 시뮬레이터 및 내신 문제',
    subjectIds: ['science-a', 'science-b', 'science-c', 'science-d'],
  },
  {
    id: 'history',
    code: '03',
    title: '한국사',
    subtitle: '시대별 흐름 정리, 사료 분석 및 고등학교 한국사 내신 문제',
    subjectIds: ['history'],
  },
  {
    id: 'hanmun',
    code: '04',
    title: '한문',
    subtitle: '한자 원리 · 6번 부수 · 사자성어 · 어휘력 클래스카드 암기 전용',
    subjectIds: ['hanmun'],
  },
];

export const SUBJECT_MODULES: Record<SubjectId, SubjectModule> = {
  'social-a': SOCIAL_A_MODULE,
  'social-b': SOCIAL_B_MODULE,
  'social-c': SOCIAL_C_MODULE,
  'social-d': SOCIAL_D_MODULE,
  'science-a': SCIENCE_A_MODULE,
  'science-b': SCIENCE_B_MODULE,
  'science-c': SCIENCE_C_MODULE,
  'science-d': SCIENCE_D_MODULE,
  history: HISTORY_MODULE,
  hanmun: HANMUN_MODULE,
};

export const ALL_SUBJECT_LIST: SubjectModule[] = Object.values(SUBJECT_MODULES);

export function getSubjectModule(id: SubjectId): SubjectModule {
  return SUBJECT_MODULES[id] ?? SCIENCE_C_MODULE;
}
