/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionDefinition, QuestionVariant, QuestionOption } from '../types/game';
import { QUESTIONS_BANK, getQuestionById } from '../data/questionsBank';
import { buildGrade6LessonVariant } from '../data/grade6Lessons';
import { buildGrade7LessonVariant } from '../data/grade7Lessons';
import { buildGrade8LessonVariant } from '../data/grade8Lessons';
import { buildGrade9LessonVariant } from '../data/grade9Lessons';

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomNonZero(min: number, max: number): number {
  let val = 0;
  while (val === 0) {
    val = randomInt(min, max);
  }
  return val;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyFraction(num: number, den: number): { num: number; den: number } {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function formatFractionLatex(num: number, den: number): string {
  const { num: sNum, den: sDen } = simplifyFraction(num, den);
  if (sDen === 1) return `${sNum}`;
  if (sNum < 0) return `-\\dfrac{${Math.abs(sNum)}}{${sDen}}`;
  return `\\dfrac{${sNum}}{${sDen}}`;
}

/**
 * Generates a fresh dynamic variant for any question:
 * - Chapter 1 (W1-S01..W1-S42): draws from the 42 Grade 6 English Math Vocabulary lessons from the HTML bank
 * - Chapter 2 (W2-S01..W2-S35): draws from the 35 Grade 7 English Math Vocabulary lessons from the HTML bank
 * - Chapter 3 (W3-S01..W3-S40): draws from the 40 Grade 8 English Math Vocabulary lessons from the HTML bank
 * - Chapter 4 (W4-S01..W4-S31): draws from the 31 Grade 9 English Math Vocabulary lessons from the HTML bank
 */
export function generateDynamicQuestionVariant(questionId: string): QuestionVariant | null {
  const qDef = getQuestionById(questionId);
  if (!qDef) return null;

  // Chapter 1: 42 Grade 6 English Math Vocabulary Lessons (from HTML bank)
  if (qDef.chapterId === 1) {
    return buildGrade6LessonVariant(qDef.stageId);
  }

  // Chapter 2: 35 Grade 7 English Math Vocabulary Lessons (from HTML bank)
  if (qDef.chapterId === 2) {
    return buildGrade7LessonVariant(qDef.stageId);
  }

  // Chapter 3: 40 Grade 8 English Math Vocabulary Lessons (from HTML bank)
  if (qDef.chapterId === 3) {
    return buildGrade8LessonVariant(qDef.stageId);
  }

  // Chapter 4: 31 Grade 9 English Math Vocabulary Lessons (from HTML bank)
  if (qDef.chapterId === 4) {
    return buildGrade9LessonVariant(qDef.stageId);
  }

  return qDef.variants[randomInt(0, qDef.variants.length - 1)];
}

export function assignQuestionVariantsForCharacter(characterId: string): Record<string, string> {
  const assignments: Record<string, string> = {};

  let hash = 0;
  for (let i = 0; i < characterId.length; i++) {
    hash = (hash << 5) - hash + characterId.charCodeAt(i);
    hash |= 0;
  }

  QUESTIONS_BANK.forEach((q, idx) => {
    if (q.variants.length > 0) {
      const variantIndex = Math.abs(hash + idx) % q.variants.length;
      assignments[q.questionId] = q.variants[variantIndex].variantId;
    }
  });

  return assignments;
}

export function getCharacterVariant(
  questionDef: QuestionDefinition,
  assignedVariantId?: string,
  cachedCustomVariants?: Record<string, QuestionVariant>
): QuestionVariant {
  if (cachedCustomVariants && cachedCustomVariants[questionDef.questionId]) {
    return cachedCustomVariants[questionDef.questionId];
  }

  // Reconstruct deterministic vocab variant if variantId encodes "::word" (used in Parallel World)
  if (questionDef.chapterId === 1 && assignedVariantId && assignedVariantId.includes('::')) {
    const [, fixedWord] = assignedVariantId.split('::');
    const rebuilt = buildGrade6LessonVariant(questionDef.stageId, fixedWord);
    if (rebuilt) return rebuilt;
  }
  if (questionDef.chapterId === 2 && assignedVariantId && assignedVariantId.includes('::')) {
    const [, fixedWord] = assignedVariantId.split('::');
    const rebuilt = buildGrade7LessonVariant(questionDef.stageId, fixedWord);
    if (rebuilt) return rebuilt;
  }
  if (questionDef.chapterId === 3 && assignedVariantId && assignedVariantId.includes('::')) {
    const [, fixedWord] = assignedVariantId.split('::');
    const rebuilt = buildGrade8LessonVariant(questionDef.stageId, fixedWord);
    if (rebuilt) return rebuilt;
  }
  if (questionDef.chapterId === 4 && assignedVariantId && assignedVariantId.includes('::')) {
    const [, fixedWord] = assignedVariantId.split('::');
    const rebuilt = buildGrade9LessonVariant(questionDef.stageId, fixedWord);
    if (rebuilt) return rebuilt;
  }

  if (assignedVariantId) {
    const found = questionDef.variants.find(v => v.variantId === assignedVariantId);
    if (found) return found;
  }

  const dyn = generateDynamicQuestionVariant(questionDef.questionId);
  if (dyn) return dyn;

  return questionDef.variants[0];
}

export function normalizeOptionLatex(latex: string, isVocabOption?: boolean): string {
  if (!latex) return '';
  if (isVocabOption) return latex;
  if (latex.includes('$')) return latex;

  const hasMacro = /\\[a-zA-Z]+/.test(latex);
  if (latex.startsWith('\\text{') || hasMacro) {
    return `$${latex}$`;
  }

  // Leave plain English sentences/phrases untouched
  const wordCount = latex.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount >= 2 && /[a-zA-Z]{3,}/.test(latex)) {
    return latex;
  }

  const hasMathSymbols = /[\^_{}=<>+*/]/.test(latex);
  if (hasMathSymbols) {
    return `$${latex}$`;
  }
  return latex;
}

export function prepareOptionsForDisplay(
  variant: QuestionVariant,
  cardType: 'light' | 'dark'
): { options: QuestionOption[]; correctId: 'A' | 'B' | 'C' | 'D' } {
  const normalizedVariantOptions = variant.options.map(opt => ({
    ...opt,
    latex: normalizeOptionLatex(opt.latex, variant.isVocabQuestion)
  }));
  const correctOption = normalizedVariantOptions.find(o => o.optionId === variant.correctOptionId)!;
  const wrongOptions = normalizedVariantOptions.filter(o => o.optionId !== variant.correctOptionId);

  if (cardType === 'light') {
    const pickedWrong = wrongOptions[Math.floor(Math.random() * wrongOptions.length)] || normalizedVariantOptions[1];
    const twoOptions = [correctOption, pickedWrong];

    if (Math.random() > 0.5) {
      twoOptions.reverse();
    }

    const remapped = twoOptions.map((opt, idx) => ({
      ...opt,
      optionId: (idx === 0 ? 'A' : 'B') as 'A' | 'B'
    }));

    const newCorrect = remapped.find(o => o.latex === correctOption.latex)!.optionId;
    return { options: remapped, correctId: newCorrect };
  } else {
    const shuffled = [...normalizedVariantOptions].sort(() => Math.random() - 0.5);
    const remapped = shuffled.map((opt, idx) => {
      const letters: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
      return {
        ...opt,
        optionId: letters[idx]
      };
    });
    const newCorrect = remapped.find(o => o.latex === correctOption.latex)!.optionId;
    return { options: remapped, correctId: newCorrect };
  }
}
