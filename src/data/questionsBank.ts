/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionDefinition } from '../types/game';
import { GRADE6_LESSONS, buildGrade6LessonVariant } from './grade6Lessons';
import { GRADE7_LESSONS, buildGrade7LessonVariant } from './grade7Lessons';
import { GRADE8_LESSONS, buildGrade8LessonVariant } from './grade8Lessons';
import { GRADE9_LESSONS, buildGrade9LessonVariant } from './grade9Lessons';

// Dynamically build Chapter 1 (42 lessons = 42 stages) from the Grade 6 HTML vocabulary bank
const CHAPTER_1_QUESTIONS: QuestionDefinition[] = GRADE6_LESSONS.map((lesson) => {
  const stageNum = lesson.id;
  const qId = `W1-S${String(stageNum).padStart(2, '0')}`;
  const isBoss = stageNum === GRADE6_LESSONS.length;
  const defaultVariant = buildGrade6LessonVariant(lesson.id, lesson.vocab[0]?.word);
  return {
    questionId: qId,
    chapterId: 1,
    stageId: stageNum,
    topic: `Lesson ${lesson.id}: ${lesson.en}`,
    difficulty: isBoss ? 3 : stageNum > 28 ? 2 : 1,
    isBoss,
    variants: defaultVariant ? [defaultVariant] : [],
  };
});

// Dynamically build Chapter 2 (35 lessons = 35 stages) from the Grade 7 HTML vocabulary bank
const CHAPTER_2_QUESTIONS: QuestionDefinition[] = GRADE7_LESSONS.map((lesson) => {
  const stageNum = lesson.id;
  const qId = `W2-S${String(stageNum).padStart(2, '0')}`;
  const isBoss = stageNum === GRADE7_LESSONS.length;
  const defaultVariant = buildGrade7LessonVariant(lesson.id, lesson.vocab[0]?.word);
  return {
    questionId: qId,
    chapterId: 2,
    stageId: stageNum,
    topic: `Lesson ${lesson.id}: ${lesson.en}`,
    difficulty: isBoss ? 3 : stageNum > 24 ? 2 : 1,
    isBoss,
    variants: defaultVariant ? [defaultVariant] : [],
  };
});

// Dynamically build Chapter 3 (40 lessons = 40 stages) from the Grade 8 HTML vocabulary bank
const CHAPTER_3_QUESTIONS: QuestionDefinition[] = GRADE8_LESSONS.map((lesson) => {
  const stageNum = lesson.id;
  const qId = `W3-S${String(stageNum).padStart(2, '0')}`;
  const isBoss = stageNum === GRADE8_LESSONS.length;
  const defaultVariant = buildGrade8LessonVariant(lesson.id, lesson.vocab[0]?.word);
  return {
    questionId: qId,
    chapterId: 3,
    stageId: stageNum,
    topic: `Lesson ${lesson.id}: ${lesson.en}`,
    difficulty: isBoss ? 3 : stageNum > 28 ? 2 : 1,
    isBoss,
    variants: defaultVariant ? [defaultVariant] : [],
  };
});

// Dynamically build Chapter 4 (31 lessons = 31 stages) from the Grade 9 HTML vocabulary bank
const CHAPTER_4_QUESTIONS: QuestionDefinition[] = GRADE9_LESSONS.map((lesson) => {
  const stageNum = lesson.id;
  const qId = `W4-S${String(stageNum).padStart(2, '0')}`;
  const isBoss = stageNum === GRADE9_LESSONS.length;
  const defaultVariant = buildGrade9LessonVariant(lesson.id, lesson.vocab[0]?.word);
  return {
    questionId: qId,
    chapterId: 4,
    stageId: stageNum,
    topic: `Lesson ${lesson.id}: ${lesson.en}`,
    difficulty: isBoss ? 3 : stageNum > 20 ? 2 : 1,
    isBoss,
    variants: defaultVariant ? [defaultVariant] : [],
  };
});

export const QUESTIONS_BANK: QuestionDefinition[] = [
  // ================= CHAPTER 1: VALLEY OF CRYSTAL NUMBERS (42 LESSONS FROM HTML) =================
  ...CHAPTER_1_QUESTIONS,

  // ================= CHAPTER 2: THE ABANDONED CITY (35 LESSONS FROM HTML) =================
  ...CHAPTER_2_QUESTIONS,

  // ================= CHAPTER 3: SWAMP OF WHISPERING MISTS (40 LESSONS FROM HTML) =================
  ...CHAPTER_3_QUESTIONS,

  // ================= CHAPTER 4: LABYRINTH OF GOLDEN WISDOM (31 LESSONS FROM HTML) =================
  ...CHAPTER_4_QUESTIONS,
];

export function getQuestionById(questionId: string): QuestionDefinition | undefined {
  return QUESTIONS_BANK.find(q => q.questionId === questionId);
}
