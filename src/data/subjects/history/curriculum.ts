import { CurriculumUnit } from '../../../types/study';
import { HISTORY_UNITS_PART1 } from './curriculumPart1';
import { HISTORY_UNITS_PART2 } from './curriculumPart2';
import { HISTORY_UNITS_PART3 } from './curriculumPart3';

export const HISTORY_CURRICULUM_UNITS: CurriculumUnit[] = [
  ...HISTORY_UNITS_PART1,
  ...HISTORY_UNITS_PART2,
  ...HISTORY_UNITS_PART3,
];
