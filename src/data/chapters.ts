/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChapterDefinition, StageDefinition } from '../types/game';
import { CHAPTER_BG_URI, BOSS_PORTRAITS_URI } from '../assets/svgArt';
import { GRADE6_LESSONS } from './grade6Lessons';
import { GRADE7_LESSONS } from './grade7Lessons';
import { GRADE8_LESSONS } from './grade8Lessons';
import { GRADE9_LESSONS } from './grade9Lessons';

export const CHAPTERS: ChapterDefinition[] = [
  {
    chapterId: 1,
    name: 'Chapter 1: Valley of Crystal Numbers',
    shortName: 'Crystal Valley',
    description: 'A frosty canyon of glowing mathematical crystals covering all 42 Grade 6 English Math Vocabulary lessons.',
    bgImage: CHAPTER_BG_URI[1],
    stagesCount: GRADE6_LESSONS.length,
    storyIntro: [
      'A crisp breeze sweeps across the Valley of Crystal Numbers, where luminous runes of sets, primes, integers, geometry, and probability shimmer above frozen waterfalls.',
      'To unlock the valley\'s 42 crystal sanctuaries, you must decode the precise English math vocabulary hidden within each ancient lesson.',
      'The Guardian of Probability awaits at Stage 42. Choose your destiny card wisely and sharpen your mathematical lexicon!'
    ],
    storyCompletion: [
      'All 42 crystal sanctuaries shine in brilliant harmony! The ancient lexicon of Grade 6 mathematics now illuminates the valley sky.',
      'You have proven true mastery of mathematical vocabulary. The other realms across the world map await your next conquest!'
    ]
  },
  {
    chapterId: 2,
    name: 'Chapter 2: The Abandoned City',
    shortName: 'Abandoned City',
    description: 'A silent metropolis suspended above the clouds, filled with weathered marble arches of parallel lines and sacred angles.',
    bgImage: CHAPTER_BG_URI[2],
    stagesCount: GRADE7_LESSONS.length,
    storyIntro: [
      'Stepping into The Abandoned City, you walk among forgotten stone observatories where golden sunbeams trace vertical angles and parallel avenues.',
      'Every ruined plaza holds a geometric puzzle of supplementary pairs, angle bisectors, and the sacred 180-degree law of triangles.',
      'Only a strategist who deciphers the lost blueprints of geometry can overcome the Sentinel of Angles!'
    ],
    storyCompletion: [
      'The silent city awakens with light as its geometric barriers bow before your sharp reasoning!',
      'Its ancient archives are now yours. Venture onward whenever you are ready to conquer another realm.'
    ]
  },
  {
    chapterId: 3,
    name: 'Chapter 3: Swamp of Whispering Mists',
    shortName: 'Whispering Swamp',
    description: 'An enchanted twilight marshland where ancient scales weigh direct and inverse proportions beneath glowing spores.',
    bgImage: CHAPTER_BG_URI[3],
    stagesCount: GRADE8_LESSONS.length,
    storyIntro: [
      'Violet fog drifts across the Swamp of Whispering Mists. Here, every bridge and waterwheel obeys the strict laws of ratios and proportions.',
      'A single miscalculation in cross-multiplication or proportionality constants could sink the stepping stones beneath the dark surface.',
      'Keep your mind as balanced as the ancient scales to survive the marsh and face the Keeper of Scales!'
    ],
    storyCompletion: [
      'Perfect equilibrium has been restored across the Swamp of Whispering Mists! Bioluminescent waters reveal a gleaming pathway forward.',
      'Your command of ratios and proportions has earned the respect of the marshland spirits!'
    ]
  },
  {
    chapterId: 4,
    name: 'Chapter 4: Labyrinth of Golden Wisdom',
    shortName: 'Golden Labyrinth',
    description: 'A radiant maze of golden libraries and algebraic vaults ruled by the legendary variable x and the Grand Archsage.',
    bgImage: CHAPTER_BG_URI[4],
    stagesCount: GRADE9_LESSONS.length,
    storyIntro: [
      'The Labyrinth of Golden Wisdom rises before you—a majestic maze of endless halls preserving the polynomials of ancient sages.',
      'Within these shifting corridors, you must simplify, add, multiply, divide, and uncover the roots of single-variable polynomials.',
      'At the heart of the labyrinth stands the Grand Archsage, ready to test the full extent of your algebraic mastery!'
    ],
    storyCompletion: [
      'The Grand Archsage smiles and bestows upon you the Eternal Crown of Golden Wisdom!',
      'You have conquered the Labyrinth of Golden Wisdom and etched your name into the Hall of Champions!'
    ]
  }
];

const CHAPTER_1_STAGES: StageDefinition[] = GRADE6_LESSONS.map((lesson, idx) => {
  const isBoss = idx === GRADE6_LESSONS.length - 1;
  const stageNum = lesson.id;
  const qId = `W1-S${String(stageNum).padStart(2, '0')}`;
  return {
    stageId: stageNum,
    chapterId: 1,
    title: isBoss
      ? `Stage ${stageNum}: BOSS — ${lesson.en}`
      : `Stage ${stageNum}: ${lesson.en}`,
    subtitle: lesson.categoryLabel,
    description: isBoss
      ? `Final Trial of Crystal Valley! Confront the Guardian of Probability across Lesson ${stageNum}: ${lesson.en}.`
      : `Master Grade 6 math vocabulary from Lesson ${stageNum}: ${lesson.en} (${lesson.vocab.length} core English terms).`,
    isBoss,
    ...(isBoss
      ? {
          bossName: 'Guardian of Probability',
          bossTitle: 'Lord of Crystal Numbers',
          bossImage: BOSS_PORTRAITS_URI[1],
        }
      : {}),
    questionId: qId,
    category: lesson.category,
  };
});

const CHAPTER_2_STAGES: StageDefinition[] = GRADE7_LESSONS.map((lesson, idx) => {
  const isBoss = idx === GRADE7_LESSONS.length - 1;
  const stageNum = lesson.id;
  const qId = `W2-S${String(stageNum).padStart(2, '0')}`;
  return {
    stageId: stageNum,
    chapterId: 2,
    title: isBoss
      ? `Stage ${stageNum}: BOSS — ${lesson.en}`
      : `Stage ${stageNum}: ${lesson.en}`,
    subtitle: lesson.categoryLabel,
    description: isBoss
      ? `Final Trial of The Abandoned City! Confront the Sentinel of Angles across Lesson ${stageNum}: ${lesson.en}.`
      : `Master Grade 7 math vocabulary from Lesson ${stageNum}: ${lesson.en} (${lesson.vocab.length} core English terms).`,
    isBoss,
    ...(isBoss
      ? {
          bossName: 'Sentinel of Angles',
          bossTitle: 'Guardian of Lost Ruins',
          bossImage: BOSS_PORTRAITS_URI[2],
        }
      : {}),
    questionId: qId,
    category: lesson.category,
  };
});

const CHAPTER_3_STAGES: StageDefinition[] = GRADE8_LESSONS.map((lesson, idx) => {
  const isBoss = idx === GRADE8_LESSONS.length - 1;
  const stageNum = lesson.id;
  const qId = `W3-S${String(stageNum).padStart(2, '0')}`;
  return {
    stageId: stageNum,
    chapterId: 3,
    title: isBoss
      ? `Stage ${stageNum}: BOSS — ${lesson.en}`
      : `Stage ${stageNum}: ${lesson.en}`,
    subtitle: lesson.categoryLabel,
    description: isBoss
      ? `Final Trial of Swamp of Whispering Mists! Confront the Keeper of Scales across Lesson ${stageNum}: ${lesson.en}.`
      : `Master Grade 8 math vocabulary from Lesson ${stageNum}: ${lesson.en} (${lesson.vocab.length} core English terms).`,
    isBoss,
    ...(isBoss
      ? {
          bossName: 'Keeper of Scales',
          bossTitle: 'Ancient Master of Balance',
          bossImage: BOSS_PORTRAITS_URI[3],
        }
      : {}),
    questionId: qId,
    category: lesson.category,
  };
});

const CHAPTER_4_STAGES: StageDefinition[] = GRADE9_LESSONS.map((lesson, idx) => {
  const isBoss = idx === GRADE9_LESSONS.length - 1;
  const stageNum = lesson.id;
  const qId = `W4-S${String(stageNum).padStart(2, '0')}`;
  return {
    stageId: stageNum,
    chapterId: 4,
    title: isBoss
      ? `Stage ${stageNum}: BOSS — ${lesson.en}`
      : `Stage ${stageNum}: ${lesson.en}`,
    subtitle: lesson.categoryLabel,
    description: isBoss
      ? `Final Trial of Labyrinth of Golden Wisdom! Confront the Grand Archsage across Lesson ${stageNum}: ${lesson.en}.`
      : `Master Grade 9 math vocabulary from Lesson ${stageNum}: ${lesson.en} (${lesson.vocab.length} core English terms).`,
    isBoss,
    ...(isBoss
      ? {
          bossName: 'Grand Archsage',
          bossTitle: 'Sovereign of Algebra',
          bossImage: BOSS_PORTRAITS_URI[4],
        }
      : {}),
    questionId: qId,
    category: lesson.category,
  };
});

export const STAGES_BY_CHAPTER: Record<number, StageDefinition[]> = {
  1: CHAPTER_1_STAGES,
  2: CHAPTER_2_STAGES,
  3: CHAPTER_3_STAGES,
  4: CHAPTER_4_STAGES,
};

export function getChapterStagesCount(chapterId: number): number {
  return STAGES_BY_CHAPTER[chapterId]?.length || 0;
}

export function getTotalStagesCount(): number {
  return CHAPTERS.reduce((sum, ch) => sum + (STAGES_BY_CHAPTER[ch.chapterId]?.length || 0), 0);
}
