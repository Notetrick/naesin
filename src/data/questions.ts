import { ExamQuestion } from '../types/study';
import { QUESTIONS_UNIT_7 } from './questionsUnit7';
import { QUESTIONS_UNIT_8 } from './questionsUnit8';
import { QUESTIONS_UNIT_9 } from './questionsUnit9';
import { QUESTIONS_UNIT_10 } from './questionsUnit10';
import { QUESTIONS_UNIT_11 } from './questionsUnit11';

export const EXAM_QUESTIONS: ExamQuestion[] = [
  ...QUESTIONS_UNIT_7,
  ...QUESTIONS_UNIT_8,
  ...QUESTIONS_UNIT_9,
  ...QUESTIONS_UNIT_10,
  ...QUESTIONS_UNIT_11,
];
