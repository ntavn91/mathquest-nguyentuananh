/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterData, UnlockedAchievementRecord } from '../types/game';
import { getChapterStagesCount } from './chapters';

export type AchievementCategory = 'exploration' | 'mastery' | 'speedrun' | 'collection';
export type AchievementRarity = 'bronze' | 'silver' | 'gold' | 'legendary';
export type AchievementKind = 'badge' | 'trophy';

export type AchievementIconKey =
  | 'compass'
  | 'map'
  | 'flag'
  | 'flame'
  | 'zap'
  | 'timer'
  | 'bolt'
  | 'stopwatch'
  | 'coins'
  | 'gem'
  | 'scroll'
  | 'swords'
  | 'trophy_crystal'
  | 'trophy_sky'
  | 'trophy_swamp'
  | 'trophy_crown';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  kind: AchievementKind;
  icon: AchievementIconKey;
  target: number;
  unit?: string;
  getProgress: (char: CharacterData) => number;
}

export interface EvaluatedAchievement {
  definition: AchievementDefinition;
  progress: number;
  target: number;
  unlocked: boolean;
  unlockedAt?: number;
}

function hasClearedChapterBoss(char: CharacterData, chapterId: number): boolean {
  const bossStageNum = getChapterStagesCount(chapterId);
  return char.journey.completedStages.includes(`${chapterId}-${bossStageNum}`);
}

function countBossesDefeated(char: CharacterData): number {
  return [1, 2, 3, 4].filter((chId) => hasClearedChapterBoss(char, chId)).length;
}

function countChallengeClears(char: CharacterData): number {
  const history = char.records?.stageHistory || {};
  return Object.values(history).filter((entry) => entry.mode === 'challenge').length;
}

function countPassiveRelics(char: CharacterData): number {
  return Object.values(char.inventory.passiveItems || {}).filter(Boolean).length;
}

function hasDailyQuestActivity(char: CharacterData): number {
  const dq = char.dailyQuests;
  if (!dq) return 0;
  if (dq.dailyChallengeSolved || dq.bonusChestClaimed) return 1;
  if (Object.values(dq.quests || {}).some((q) => q.claimed || q.progress >= q.target)) return 1;
  return 0;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // --- GRAND CHAPTER & ODYSSEY TROPHIES (4) ---
  {
    id: 'boss_slayer_1',
    title: 'Crystal Valley Trophy',
    description: 'Vanquish the Chapter 1 Boss in the Valley of Crystal Numbers.',
    category: 'exploration',
    rarity: 'gold',
    kind: 'trophy',
    icon: 'trophy_crystal',
    target: 1,
    getProgress: (c) => (hasClearedChapterBoss(c, 1) ? 1 : 0),
  },
  {
    id: 'boss_slayer_2',
    title: 'Sky Observatory Trophy',
    description: 'Vanquish the Chapter 2 Boss in The Abandoned City.',
    category: 'exploration',
    rarity: 'gold',
    kind: 'trophy',
    icon: 'trophy_sky',
    target: 1,
    getProgress: (c) => (hasClearedChapterBoss(c, 2) ? 1 : 0),
  },
  {
    id: 'boss_slayer_3',
    title: 'Whispering Swamp Trophy',
    description: 'Vanquish the Chapter 3 Boss in the Swamp of Whispering Mists.',
    category: 'exploration',
    rarity: 'gold',
    kind: 'trophy',
    icon: 'trophy_swamp',
    target: 1,
    getProgress: (c) => (hasClearedChapterBoss(c, 3) ? 1 : 0),
  },
  {
    id: 'grand_odyssey',
    title: 'Crown of Golden Wisdom',
    description: 'Defeat all 4 Chapter Bosses and conquer the entire Math Odyssey.',
    category: 'exploration',
    rarity: 'legendary',
    kind: 'trophy',
    icon: 'trophy_crown',
    target: 4,
    unit: 'Bosses',
    getProgress: (c) => countBossesDefeated(c),
  },

  // --- EXPLORATION BADGES ---
  {
    id: 'first_step',
    title: 'First Footstep',
    description: 'Clear your very first stage on the expedition map.',
    category: 'exploration',
    rarity: 'bronze',
    kind: 'badge',
    icon: 'compass',
    target: 1,
    unit: 'Stage',
    getProgress: (c) => Math.min(1, c.journey.completedStages.length),
  },
  {
    id: 'scholar_10',
    title: 'Apprentice Explorer',
    description: 'Complete 10 unique stages across any chapters.',
    category: 'exploration',
    rarity: 'bronze',
    kind: 'badge',
    icon: 'map',
    target: 10,
    unit: 'Stages',
    getProgress: (c) => Math.min(10, c.journey.completedStages.length),
  },
  {
    id: 'scholar_30',
    title: 'Seasoned Pathfinder',
    description: 'Complete 30 unique stages across the four realms.',
    category: 'exploration',
    rarity: 'silver',
    kind: 'badge',
    icon: 'flag',
    target: 30,
    unit: 'Stages',
    getProgress: (c) => Math.min(30, c.journey.completedStages.length),
  },

  // --- MASTERY BADGES ---
  {
    id: 'streak_5',
    title: 'Sharp Mind',
    description: 'Reach a 5-answer correct streak without missing.',
    category: 'mastery',
    rarity: 'bronze',
    kind: 'badge',
    icon: 'flame',
    target: 5,
    unit: 'Streak',
    getProgress: (c) => Math.min(5, c.records?.bestStreak || 0),
  },
  {
    id: 'streak_15',
    title: 'Unstoppable Flow',
    description: 'Achieve a blazing 15-answer correct streak.',
    category: 'mastery',
    rarity: 'gold',
    kind: 'badge',
    icon: 'zap',
    target: 15,
    unit: 'Streak',
    getProgress: (c) => Math.min(15, c.records?.bestStreak || 0),
  },
  {
    id: 'challenge_victor',
    title: 'Fearless Challenger',
    description: 'Conquer 5 stages in Challenge Mode (2x Rewards).',
    category: 'mastery',
    rarity: 'silver',
    kind: 'badge',
    icon: 'swords',
    target: 5,
    unit: 'Clears',
    getProgress: (c) => Math.min(5, countChallengeClears(c)),
  },

  // --- SPEEDRUN BADGES ---
  {
    id: 'speed_spark',
    title: 'Flash Solver',
    description: 'Earn your first Speedrun bonus gold clear in Speedrun Timer mode.',
    category: 'speedrun',
    rarity: 'bronze',
    kind: 'badge',
    icon: 'timer',
    target: 1,
    unit: 'Fast Clear',
    getProgress: (c) => Math.min(1, c.records?.fastClears || 0),
  },
  {
    id: 'speed_veteran',
    title: 'Chrono Sprinter',
    description: 'Earn 5 fast-clear gold bonuses in Speedrun Timer mode.',
    category: 'speedrun',
    rarity: 'silver',
    kind: 'badge',
    icon: 'stopwatch',
    target: 5,
    unit: 'Fast Clears',
    getProgress: (c) => Math.min(5, c.records?.fastClears || 0),
  },
  {
    id: 'speed_lightning',
    title: 'Lightning Reflexes',
    description: 'Clear any stage in 4.00 seconds or less (S+ Lightning Clear).',
    category: 'speedrun',
    rarity: 'gold',
    kind: 'badge',
    icon: 'bolt',
    target: 1,
    getProgress: (c) =>
      typeof c.records?.fastestClearMs === 'number' && c.records.fastestClearMs <= 4000 ? 1 : 0,
  },

  // --- COLLECTION & QUEST BADGES ---
  {
    id: 'gold_hoarder',
    title: 'Gilded Vault',
    description: 'Amass 1,000 or more Gold coins in your hero vault.',
    category: 'collection',
    rarity: 'silver',
    kind: 'badge',
    icon: 'coins',
    target: 1000,
    unit: 'Gold',
    getProgress: (c) => Math.min(1000, c.stats.gold),
  },
  {
    id: 'relic_hunter',
    title: 'Relic Collector',
    description: 'Acquire and activate 2 permanent passive relics from the Shop.',
    category: 'collection',
    rarity: 'silver',
    kind: 'badge',
    icon: 'gem',
    target: 2,
    unit: 'Relics',
    getProgress: (c) => Math.min(2, countPassiveRelics(c)),
  },
  {
    id: 'daily_devotee',
    title: 'Daily Scholar',
    description: 'Complete a Daily Quest or solve the Daily Math Riddle.',
    category: 'collection',
    rarity: 'bronze',
    kind: 'badge',
    icon: 'scroll',
    target: 1,
    getProgress: (c) => hasDailyQuestActivity(c),
  },
];

export function evaluateCharacterAchievements(char: CharacterData): EvaluatedAchievement[] {
  const stored = char.achievements || {};
  return ACHIEVEMENTS.map((def) => {
    const progress = def.getProgress(char);
    const existing = stored[def.id];
    const unlocked = Boolean(existing) || progress >= def.target;
    return {
      definition: def,
      progress: unlocked ? def.target : Math.min(def.target, progress),
      target: def.target,
      unlocked,
      unlockedAt: existing?.unlockedAt,
    };
  });
}

/**
 * Checks all achievement conditions against the latest CharacterData,
 * persisting any newly unlocked ones with timestamps and returning them.
 */
export function syncCharacterAchievements(char: CharacterData): {
  achievements: Record<string, UnlockedAchievementRecord>;
  newlyUnlocked: AchievementDefinition[];
} {
  const existing: Record<string, UnlockedAchievementRecord> = { ...(char.achievements || {}) };
  const newlyUnlocked: AchievementDefinition[] = [];
  const now = Date.now();

  for (const def of ACHIEVEMENTS) {
    if (existing[def.id]) continue;
    const progress = def.getProgress(char);
    if (progress >= def.target) {
      existing[def.id] = {
        achievementId: def.id,
        unlockedAt: now,
      };
      newlyUnlocked.push(def);
    }
  }

  return { achievements: existing, newlyUnlocked };
}
