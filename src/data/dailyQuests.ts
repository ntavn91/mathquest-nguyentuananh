/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DailyQuestState, GameMode, QuestionVariant } from '../types/game';
import { CHAPTERS } from './chapters';
import { GRADE6_LESSONS, buildGrade6LessonVariant } from './grade6Lessons';
import { GRADE7_LESSONS, buildGrade7LessonVariant } from './grade7Lessons';
import { GRADE8_LESSONS, buildGrade8LessonVariant } from './grade8Lessons';
import { GRADE9_LESSONS, buildGrade9LessonVariant } from './grade9Lessons';

export type DailyQuestKind =
  | 'chapter_explore'
  | 'correct_answers'
  | 'streak_run'
  | 'challenge_mode'
  | 'multi_realm'
  | 'daily_riddle';

export interface DailyQuestDefinition {
  id: string;
  kind: DailyQuestKind;
  title: string;
  description: string;
  target: number;
  goldReward: number;
  expReward: number;
  targetChapterId?: number;
}

export const DAILY_BONUS_CHEST_GOLD = 300;
export const DAILY_BONUS_CHEST_EXP = 100;
export const DAILY_ACTIVITY_SURGE_BONUS = 0.1; // +10% extra Gold once active today

export interface DailyStreakTier {
  day: number;
  multiplier: number;
  title: string;
}

export const DAILY_STREAK_TIERS: DailyStreakTier[] = [
  { day: 1, multiplier: 1.0, title: 'Day 1 Check-In' },
  { day: 2, multiplier: 1.15, title: 'Kindled Flame' },
  { day: 3, multiplier: 1.25, title: 'Blazing Scholar' },
  { day: 4, multiplier: 1.4, title: 'Arcane Momentum' },
  { day: 5, multiplier: 1.55, title: 'Solar Devotion' },
  { day: 6, multiplier: 1.75, title: 'Astral Vanguard' },
  { day: 7, multiplier: 2.0, title: 'Odyssey Legend' },
];

export interface DailyStreakMultiplierInfo {
  loginStreak: number;
  bestLoginStreak: number;
  baseMultiplier: number;
  activityBonus: number;
  effectiveMultiplier: number;
  bonusPercent: number;
  isActiveToday: boolean;
  tierTitle: string;
  nextTier: DailyStreakTier | null;
  isMaxTier: boolean;
}

/** Returns local calendar YYYY-MM-DD key so quests rotate daily at midnight */
export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Computes exact local calendar-day difference between two YYYY-MM-DD keys */
export function getCalendarDayDiff(fromDateKey: string, toDateKey: string): number {
  const parseLocal = (key: string): Date | null => {
    const parts = key.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  };
  const fromDate = parseLocal(fromDateKey);
  const toDate = parseLocal(toDateKey);
  if (!fromDate || !toDate) return 0;
  return Math.round((toDate.getTime() - fromDate.getTime()) / 86400000);
}

/** Checks if the player has logged gameplay activity today */
export function hasDailyActivityToday(state: DailyQuestState): boolean {
  if (state.correctToday > 0 || state.dailyChallengeSolved || state.chaptersClearedToday.length > 0) {
    return true;
  }
  return Object.values(state.quests || {}).some((q) => q.progress > 0 || q.claimed);
}

/** Computes the active streak Gold multiplier from consecutive login days + today's activity */
export function getDailyStreakMultiplierInfo(state: DailyQuestState): DailyStreakMultiplierInfo {
  const loginStreak = Math.max(1, state.loginStreak || 1);
  const bestLoginStreak = Math.max(loginStreak, state.bestLoginStreak || loginStreak);
  const tierIndex = Math.min(loginStreak, DAILY_STREAK_TIERS.length) - 1;
  const currentTier = DAILY_STREAK_TIERS[tierIndex];
  const nextTier =
    tierIndex + 1 < DAILY_STREAK_TIERS.length ? DAILY_STREAK_TIERS[tierIndex + 1] : null;
  const isActiveToday = hasDailyActivityToday(state);
  const activityBonus = isActiveToday ? DAILY_ACTIVITY_SURGE_BONUS : 0;
  const effectiveMultiplier = Math.round((currentTier.multiplier + activityBonus) * 100) / 100;
  const bonusPercent = Math.round((effectiveMultiplier - 1) * 100);

  return {
    loginStreak,
    bestLoginStreak,
    baseMultiplier: currentTier.multiplier,
    activityBonus,
    effectiveMultiplier,
    bonusPercent,
    isActiveToday,
    tierTitle: currentTier.title,
    nextTier,
    isMaxTier: nextTier === null,
  };
}

/** Applies the player's daily streak multiplier to any base Gold reward */
export function calculateDailyGoldWithStreak(
  baseGold: number,
  state: DailyQuestState
): { baseGold: number; bonusGold: number; totalGold: number; multiplier: number } {
  const info = getDailyStreakMultiplierInfo(state);
  const totalGold = Math.round(baseGold * info.effectiveMultiplier);
  return {
    baseGold,
    bonusGold: Math.max(0, totalGold - baseGold),
    totalGold,
    multiplier: info.effectiveMultiplier,
  };
}

/** Deterministic integer hash for a YYYY-MM-DD string */
function hashDateKey(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/** Human-readable countdown until next local midnight reset */
export function getTimeUntilDailyReset(now: Date = new Date()): string {
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const hours = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hours}h ${String(mins).padStart(2, '0')}m`;
}

/** Generates today's 3 rotating daily quests */
export function getDailyQuestsForDate(dateKey: string = getTodayDateKey()): DailyQuestDefinition[] {
  const seed = hashDateKey(dateKey);

  // Quest 1: Rotating Realm Expedition (cycles across all 4 chapters)
  const featuredChapterId = (seed % 4) + 1;
  const featuredChapter = CHAPTERS.find((c) => c.chapterId === featuredChapterId) || CHAPTERS[0];
  const exploreTarget = 2 + (seed % 2); // 2 or 3 stages

  const quest1: DailyQuestDefinition = {
    id: `dq_explore_${dateKey}`,
    kind: 'chapter_explore',
    title: `${featuredChapter.shortName} Expedition`,
    description: `Clear ${exploreTarget} stages in Chapter ${featuredChapterId}: ${featuredChapter.shortName} today.`,
    target: exploreTarget,
    goldReward: exploreTarget === 3 ? 220 : 160,
    expReward: 60,
    targetChapterId: featuredChapterId,
  };

  // Quest 2: Rotating Mastery Goal
  const masteryPool: Omit<DailyQuestDefinition, 'id'>[] = [
    {
      kind: 'correct_answers',
      title: 'Sharp Scholar',
      description: 'Answer 4 math questions correctly across any realm today.',
      target: 4,
      goldReward: 150,
      expReward: 50,
    },
    {
      kind: 'streak_run',
      title: 'Unbroken Focus',
      description: 'Reach a streak of 3 consecutive correct answers today.',
      target: 3,
      goldReward: 180,
      expReward: 65,
    },
    {
      kind: 'challenge_mode',
      title: 'Challenge Seeker',
      description: 'Complete 2 stages in Challenge Mode (2x rewards) today.',
      target: 2,
      goldReward: 240,
      expReward: 80,
    },
    {
      kind: 'multi_realm',
      title: 'World Wanderer',
      description: 'Clear at least 1 stage in 2 different chapters today.',
      target: 2,
      goldReward: 200,
      expReward: 70,
    },
  ];
  const pickedMastery = masteryPool[Math.floor(seed / 7) % masteryPool.length];
  const quest2: DailyQuestDefinition = {
    id: `dq_mastery_${dateKey}`,
    ...pickedMastery,
  };

  // Quest 3: Daily Featured Math Riddle (interactive quick-solve challenge inside Daily Quests!)
  const riddleChapterId = ((seed + 2) % 4) + 1;
  const riddleChapter = CHAPTERS.find((c) => c.chapterId === riddleChapterId) || CHAPTERS[0];
  const quest3: DailyQuestDefinition = {
    id: `dq_riddle_${dateKey}`,
    kind: 'daily_riddle',
    title: 'Daily Math Riddle',
    description: `Solve today's rotating math challenge from ${riddleChapter.shortName}.`,
    target: 1,
    goldReward: 250,
    expReward: 90,
    targetChapterId: riddleChapterId,
  };

  return [quest1, quest2, quest3];
}

/** Deterministic daily rotating math challenge question for Quest 3 */
export function getDailyChallengeVariant(
  dateKey: string = getTodayDateKey()
): { variant: QuestionVariant; chapterId: number; chapterShortName: string; lessonTitle: string } | null {
  const seed = hashDateKey(dateKey);
  const chapterId = ((seed + 2) % 4) + 1;
  const chapter = CHAPTERS.find((c) => c.chapterId === chapterId) || CHAPTERS[0];

  if (chapterId === 1) {
    const lesson = GRADE6_LESSONS[seed % GRADE6_LESSONS.length];
    const word = lesson.vocab[Math.floor(seed / 13) % lesson.vocab.length]?.word;
    const variant = buildGrade6LessonVariant(lesson.id, word);
    if (variant) {
      return { variant, chapterId, chapterShortName: chapter.shortName, lessonTitle: lesson.en };
    }
  } else if (chapterId === 2) {
    const lesson = GRADE7_LESSONS[seed % GRADE7_LESSONS.length];
    const word = lesson.vocab[Math.floor(seed / 13) % lesson.vocab.length]?.word;
    const variant = buildGrade7LessonVariant(lesson.id, word);
    if (variant) {
      return { variant, chapterId, chapterShortName: chapter.shortName, lessonTitle: lesson.en };
    }
  } else if (chapterId === 3) {
    const lesson = GRADE8_LESSONS[seed % GRADE8_LESSONS.length];
    const word = lesson.vocab[Math.floor(seed / 13) % lesson.vocab.length]?.word;
    const variant = buildGrade8LessonVariant(lesson.id, word);
    if (variant) {
      return { variant, chapterId, chapterShortName: chapter.shortName, lessonTitle: lesson.en };
    }
  } else {
    const lesson = GRADE9_LESSONS[seed % GRADE9_LESSONS.length];
    const word = lesson.vocab[Math.floor(seed / 13) % lesson.vocab.length]?.word;
    const variant = buildGrade9LessonVariant(lesson.id, word);
    if (variant) {
      return { variant, chapterId, chapterShortName: chapter.shortName, lessonTitle: lesson.en };
    }
  }

  return null;
}

/** Create a fresh DailyQuestState for a dateKey */
export function createDailyQuestState(
  dateKey: string = getTodayDateKey(),
  streakSeed?: { loginStreak: number; bestLoginStreak: number }
): DailyQuestState {
  const defs = getDailyQuestsForDate(dateKey);
  const quests: DailyQuestState['quests'] = {};
  for (const def of defs) {
    quests[def.id] = {
      questId: def.id,
      progress: 0,
      target: def.target,
      claimed: false,
    };
  }
  const loginStreak = Math.max(1, streakSeed?.loginStreak || 1);
  const bestLoginStreak = Math.max(loginStreak, streakSeed?.bestLoginStreak || loginStreak);
  return {
    dateKey,
    quests,
    bonusChestClaimed: false,
    chaptersClearedToday: [],
    dailyChallengeSolved: false,
    correctToday: 0,
    streakToday: 0,
    challengeModeClearedToday: 0,
    loginStreak,
    bestLoginStreak,
    lastActiveDateKey: dateKey,
  };
}

/** Ensures a character's DailyQuestState matches today's dateKey and updates consecutive login streak */
export function ensureFreshDailyQuests(
  existing?: DailyQuestState,
  dateKey: string = getTodayDateKey()
): DailyQuestState {
  if (!existing) {
    return createDailyQuestState(dateKey);
  }

  if (existing.dateKey !== dateKey) {
    const prevDateKey = existing.lastActiveDateKey || existing.dateKey;
    const prevStreak = Math.max(1, existing.loginStreak || 1);
    const prevBest = Math.max(prevStreak, existing.bestLoginStreak || prevStreak);
    const dayDiff = getCalendarDayDiff(prevDateKey, dateKey);

    let nextStreak = 1;
    if (dayDiff === 1) {
      nextStreak = prevStreak + 1;
    } else if (dayDiff <= 0) {
      nextStreak = prevStreak;
    }

    return createDailyQuestState(dateKey, {
      loginStreak: nextStreak,
      bestLoginStreak: Math.max(prevBest, nextStreak),
    });
  }

  const defs = getDailyQuestsForDate(dateKey);
  const mergedQuests = { ...existing.quests };
  for (const def of defs) {
    if (!mergedQuests[def.id]) {
      mergedQuests[def.id] = {
        questId: def.id,
        progress: 0,
        target: def.target,
        claimed: false,
      };
    }
  }
  const loginStreak = Math.max(1, existing.loginStreak || 1);
  const bestLoginStreak = Math.max(loginStreak, existing.bestLoginStreak || loginStreak);

  return {
    ...existing,
    quests: mergedQuests,
    chaptersClearedToday: existing.chaptersClearedToday || [],
    correctToday: existing.correctToday || 0,
    streakToday: existing.streakToday || 0,
    challengeModeClearedToday: existing.challengeModeClearedToday || 0,
    loginStreak,
    bestLoginStreak,
    lastActiveDateKey: dateKey,
  };
}

/** Updates DailyQuestState after a player answers a stage question */
export function applyAnswerToDailyQuests(
  existing: DailyQuestState | undefined,
  params: {
    isCorrect: boolean;
    chapterId: number;
    mode: GameMode;
    isParallel?: boolean;
  }
): DailyQuestState {
  const dateKey = getTodayDateKey();
  const state = ensureFreshDailyQuests(existing, dateKey);
  const defs = getDailyQuestsForDate(dateKey);

  if (!params.isCorrect) {
    return {
      ...state,
      streakToday: 0,
    };
  }

  const nextCorrectToday = state.correctToday + 1;
  const nextStreakToday = state.streakToday + 1;
  const nextChallengeCleared =
    !params.isParallel && params.mode === 'challenge'
      ? state.challengeModeClearedToday + 1
      : state.challengeModeClearedToday;
  const nextChaptersCleared =
    !params.isParallel && !state.chaptersClearedToday.includes(params.chapterId)
      ? [...state.chaptersClearedToday, params.chapterId]
      : state.chaptersClearedToday;

  const updatedQuests = { ...state.quests };

  for (const def of defs) {
    const curr = updatedQuests[def.id] || {
      questId: def.id,
      progress: 0,
      target: def.target,
      claimed: false,
    };
    let nextProgress = curr.progress;

    if (def.kind === 'chapter_explore' && !params.isParallel && def.targetChapterId === params.chapterId) {
      nextProgress = Math.min(def.target, curr.progress + 1);
    } else if (def.kind === 'correct_answers') {
      nextProgress = Math.min(def.target, nextCorrectToday);
    } else if (def.kind === 'streak_run') {
      nextProgress = Math.min(def.target, Math.max(curr.progress, nextStreakToday));
    } else if (def.kind === 'challenge_mode' && !params.isParallel && params.mode === 'challenge') {
      nextProgress = Math.min(def.target, nextChallengeCleared);
    } else if (def.kind === 'multi_realm' && !params.isParallel) {
      nextProgress = Math.min(def.target, nextChaptersCleared.length);
    }

    updatedQuests[def.id] = {
      ...curr,
      progress: nextProgress,
    };
  }

  return {
    ...state,
    quests: updatedQuests,
    chaptersClearedToday: nextChaptersCleared,
    correctToday: nextCorrectToday,
    streakToday: nextStreakToday,
    challengeModeClearedToday: nextChallengeCleared,
  };
}

/** Updates DailyQuestState after solving today's Featured Daily Math Riddle */
export function applyDailyRiddleSolved(existing: DailyQuestState | undefined): DailyQuestState {
  const dateKey = getTodayDateKey();
  const state = ensureFreshDailyQuests(existing, dateKey);
  const defs = getDailyQuestsForDate(dateKey);
  const updatedQuests = { ...state.quests };

  const nextCorrectToday = state.correctToday + 1;
  const nextStreakToday = state.streakToday + 1;

  for (const def of defs) {
    const curr = updatedQuests[def.id] || {
      questId: def.id,
      progress: 0,
      target: def.target,
      claimed: false,
    };
    let nextProgress = curr.progress;
    if (def.kind === 'daily_riddle') {
      nextProgress = def.target;
    } else if (def.kind === 'correct_answers') {
      nextProgress = Math.min(def.target, nextCorrectToday);
    } else if (def.kind === 'streak_run') {
      nextProgress = Math.min(def.target, Math.max(curr.progress, nextStreakToday));
    }
    updatedQuests[def.id] = { ...curr, progress: nextProgress };
  }

  return {
    ...state,
    quests: updatedQuests,
    dailyChallengeSolved: true,
    correctToday: nextCorrectToday,
    streakToday: nextStreakToday,
  };
}

/** Count how many daily rewards (quests + bonus chest) are ready to claim right now */
export function countClaimableDailyRewards(existing?: DailyQuestState): number {
  const dateKey = getTodayDateKey();
  const state = ensureFreshDailyQuests(existing, dateKey);
  const defs = getDailyQuestsForDate(dateKey);

  let ready = 0;
  let allCompleted = true;

  for (const def of defs) {
    const p = state.quests[def.id];
    const done = Boolean(p && p.progress >= def.target);
    if (!done) allCompleted = false;
    if (done && !p?.claimed) ready += 1;
  }

  if (allCompleted && !state.bonusChestClaimed) {
    ready += 1;
  }

  return ready;
}
