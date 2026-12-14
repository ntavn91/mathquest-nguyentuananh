/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterData } from '../types/game';

export type TalentBranchId = 'combat' | 'wisdom' | 'precision';

export type TalentIconId =
  | 'clock'
  | 'heart'
  | 'shield'
  | 'crown_heart'
  | 'sparkles'
  | 'coins'
  | 'flame'
  | 'book'
  | 'crosshair'
  | 'zap'
  | 'swords'
  | 'star_burst';

export interface TalentNodeDefinition {
  id: string;
  branch: TalentBranchId;
  tier: 1 | 2 | 3 | 4;
  name: string;
  shortTag: string;
  description: string;
  perRankSummary: (rank: number) => string;
  nextRankPreview: (nextRank: number) => string;
  maxRank: number;
  costPerRank: number;
  icon: TalentIconId;
  isKeystone?: boolean;
  prerequisite?: {
    talentId: string;
    minRank: number;
  };
}

export interface TalentBranchMeta {
  id: TalentBranchId;
  name: string;
  subtitle: string;
  tagline: string;
}

export const TALENT_BRANCHES: TalentBranchMeta[] = [
  {
    id: 'combat',
    name: 'Vanguard',
    subtitle: 'Passive Combat Buffs',
    tagline: 'Extra thinking time, higher Max HP, and automatic damage deflection.',
  },
  {
    id: 'wisdom',
    name: 'Archivist',
    subtitle: 'Bonus EXP & Gold Multipliers',
    tagline: 'Amplify stage EXP, streak scaling, and Gold vaults on every victory.',
  },
  {
    id: 'precision',
    name: 'Arcane Strike',
    subtitle: 'Critical Strike Chances',
    tagline: 'Land devastating Critical Strikes that surge EXP & Gold rewards.',
  },
];

export const TALENT_NODES: TalentNodeDefinition[] = [
  // ==================== BRANCH 1: VANGUARD (COMBAT BUFFS) ====================
  {
    id: 'chrono_focus',
    branch: 'combat',
    tier: 1,
    name: 'Chrono Focus',
    shortTag: '+2s Timer / Rank',
    description: 'Slows the sands of the battle hourglass, granting extra seconds on every math question.',
    perRankSummary: (rank) => `+${rank * 2}s question timer`,
    nextRankPreview: (next) => `+${next * 2}s total question timer`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'clock',
  },
  {
    id: 'vital_bastion',
    branch: 'combat',
    tier: 2,
    name: 'Vital Bastion',
    shortTag: '+1 Max HP / Rank',
    description: 'Fortifies your hero’s endurance, permanently increasing Maximum HP and restoring the gained HP.',
    perRankSummary: (rank) => `+${rank} Max HP`,
    nextRankPreview: (next) => `+${next} Max HP (heals +1 HP now)`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'heart',
    prerequisite: { talentId: 'chrono_focus', minRank: 1 },
  },
  {
    id: 'aegis_ward',
    branch: 'combat',
    tier: 3,
    name: 'Aegis Ward',
    shortTag: '+10% Deflect / Rank',
    description: 'Weaves a passive protective barrier with a chance to absorb wrong-answer or timeout HP loss.',
    perRankSummary: (rank) => `${rank * 10}% chance to block HP loss`,
    nextRankPreview: (next) => `${next * 10}% passive damage deflection`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'shield',
    prerequisite: { talentId: 'vital_bastion', minRank: 1 },
  },
  {
    id: 'immortal_scholar',
    branch: 'combat',
    tier: 4,
    name: 'Immortal Scholar',
    shortTag: 'Keystone · Streak Heal',
    description: 'Mastery of endurance: gain +3s extra timer and automatically recover +1 HP on every 3-answer win streak.',
    perRankSummary: () => '+3s timer & +1 HP every 3-win streak',
    nextRankPreview: () => 'Unlocks +3s timer & +1 HP on 3-win streaks',
    maxRank: 1,
    costPerRank: 1,
    icon: 'crown_heart',
    isKeystone: true,
    prerequisite: { talentId: 'aegis_ward', minRank: 2 },
  },

  // ==================== BRANCH 2: ARCHIVIST (BONUS EXP MULTIPLIERS) ====================
  {
    id: 'quick_study',
    branch: 'wisdom',
    tier: 1,
    name: 'Quick Study',
    shortTag: '+10% EXP / Rank',
    description: 'Sharpens mathematical retention to boost all stage victory EXP gains.',
    perRankSummary: (rank) => `+${rank * 10}% Bonus EXP`,
    nextRankPreview: (next) => `+${next * 10}% Bonus EXP on victories`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'sparkles',
  },
  {
    id: 'gold_alchemist',
    branch: 'wisdom',
    tier: 2,
    name: 'Gold Alchemist',
    shortTag: '+10% Gold / Rank',
    description: 'Transmutes pure knowledge into treasure, multiplying Gold earned from every cleared stage.',
    perRankSummary: (rank) => `+${rank * 10}% Bonus Gold`,
    nextRankPreview: (next) => `+${next * 10}% Bonus Gold on victories`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'coins',
    prerequisite: { talentId: 'quick_study', minRank: 1 },
  },
  {
    id: 'streak_savant',
    branch: 'wisdom',
    tier: 3,
    name: 'Streak Savant',
    shortTag: '+5% EXP / Streak',
    description: 'Each consecutive correct answer amplifies your EXP multiplier even further (up to +60% streak EXP).',
    perRankSummary: (rank) => `+${rank * 5}% EXP per win streak (max +60%)`,
    nextRankPreview: (next) => `+${next * 5}% EXP per consecutive win`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'flame',
    prerequisite: { talentId: 'quick_study', minRank: 2 },
  },
  {
    id: 'grand_archivist',
    branch: 'wisdom',
    tier: 4,
    name: 'Grand Archivist',
    shortTag: 'Keystone · +25% EXP',
    description: 'Unlocks ancient enlightenment: permanent +25% Bonus EXP multiplier and +10% Bonus Gold on every victory.',
    perRankSummary: () => '+25% Bonus EXP & +10% Bonus Gold',
    nextRankPreview: () => 'Unlocks +25% Bonus EXP & +10% Gold',
    maxRank: 1,
    costPerRank: 1,
    icon: 'book',
    isKeystone: true,
    prerequisite: { talentId: 'streak_savant', minRank: 2 },
  },

  // ==================== BRANCH 3: ARCANE STRIKE (CRITICAL STRIKE CHANCES) ====================
  {
    id: 'keen_eye',
    branch: 'precision',
    tier: 1,
    name: 'Keen Eye',
    shortTag: '+10% Crit / Rank',
    description: 'Grants a chance to land a Talent Critical Strike on correct answers for massive bonus EXP & Gold.',
    perRankSummary: (rank) => `+${rank * 10}% Critical Strike Chance`,
    nextRankPreview: (next) => `${next * 10}% base Critical Strike Chance`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'crosshair',
  },
  {
    id: 'shattering_insight',
    branch: 'precision',
    tier: 2,
    name: 'Shattering Insight',
    shortTag: '+20% Crit Power / Rank',
    description: 'Intensifies your Critical Strikes, boosting reward multipliers from 1.5x up to 2.1x.',
    perRankSummary: (rank) => `${(1.5 + rank * 0.2).toFixed(1)}x Critical Strike rewards`,
    nextRankPreview: (next) => `Boosts Critical Strikes to ${(1.5 + next * 0.2).toFixed(1)}x rewards`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'zap',
    prerequisite: { talentId: 'keen_eye', minRank: 1 },
  },
  {
    id: 'boss_breaker',
    branch: 'precision',
    tier: 3,
    name: 'Boss Breaker',
    shortTag: '+15% Boss/Dark Crit',
    description: 'Dramatically increases Critical Strike Chance when battling Realm Bosses or Dark Cards.',
    perRankSummary: (rank) => `+${rank * 15}% Crit vs Bosses & Dark Cards`,
    nextRankPreview: (next) => `+${next * 15}% Crit against Bosses & Dark Cards`,
    maxRank: 3,
    costPerRank: 1,
    icon: 'swords',
    prerequisite: { talentId: 'keen_eye', minRank: 2 },
  },
  {
    id: 'astral_overdrive',
    branch: 'precision',
    tier: 4,
    name: 'Astral Overdrive',
    shortTag: 'Keystone · Crit Surge',
    description: 'Channel astral lightning: +15% Critical Strike Chance and +0.35x extra Critical Strike reward multiplier.',
    perRankSummary: () => '+15% Crit Chance & +0.35x Crit Power',
    nextRankPreview: () => 'Unlocks +15% Crit Chance & +0.35x Crit Power',
    maxRank: 1,
    costPerRank: 1,
    icon: 'star_burst',
    isKeystone: true,
    prerequisite: { talentId: 'shattering_insight', minRank: 2 },
  },
];

export const TALENT_MAP: Record<string, TalentNodeDefinition> = Object.fromEntries(
  TALENT_NODES.map((node) => [node.id, node])
);

export interface TalentBonuses {
  bonusTimerSeconds: number;
  bonusMaxHp: number;
  aegisWardChance: number; // 0..0.30
  streakHealEnabled: boolean;
  expMultiplierBonus: number; // e.g., 0.35 = +35%
  goldMultiplierBonus: number; // e.g., 0.20 = +20%
  streakExpPerWin: number; // e.g., 0.15 = +15% per streak win
  maxStreakExpBonus: number; // 0.60 cap
  critChance: number; // 0..0.45 base
  bossDarkExtraCritChance: number; // 0..0.45 vs Bosses & Dark Cards
  critRewardMultiplier: number; // e.g., 1.50..2.45
  totalSpentPoints: number;
}

export function getTalentRank(character: CharacterData | null | undefined, talentId: string): number {
  const raw = character?.talents?.ranks?.[talentId] ?? 0;
  const def = TALENT_MAP[talentId];
  if (!def) return 0;
  return Math.max(0, Math.min(def.maxRank, Math.floor(raw)));
}

export function getEarnedSkillPointsBreakdown(character: CharacterData): {
  fromLevel: number;
  fromStages: number;
  total: number;
  nextStageMilestoneIn: number;
} {
  const fromLevel = Math.max(1, character.stats.level);
  const cleared = character.journey.completedStages.length;
  const fromStages = Math.floor(cleared / 4);
  const nextStageMilestoneIn = 4 - (cleared % 4);
  return {
    fromLevel,
    fromStages,
    total: fromLevel + fromStages,
    nextStageMilestoneIn,
  };
}

export function getSpentSkillPoints(character: CharacterData): number {
  return TALENT_NODES.reduce((sum, node) => {
    const rank = getTalentRank(character, node.id);
    return sum + rank * node.costPerRank;
  }, 0);
}

export function getAvailableSkillPoints(character: CharacterData): number {
  const earned = getEarnedSkillPointsBreakdown(character).total;
  const spent = getSpentSkillPoints(character);
  return Math.max(0, earned - spent);
}

export function isTalentPrerequisiteMet(
  character: CharacterData,
  node: TalentNodeDefinition
): boolean {
  if (!node.prerequisite) return true;
  return getTalentRank(character, node.prerequisite.talentId) >= node.prerequisite.minRank;
}

export function canUpgradeTalent(character: CharacterData, talentId: string): boolean {
  const node = TALENT_MAP[talentId];
  if (!node) return false;
  const currentRank = getTalentRank(character, talentId);
  if (currentRank >= node.maxRank) return false;
  if (!isTalentPrerequisiteMet(character, node)) return false;
  return getAvailableSkillPoints(character) >= node.costPerRank;
}

export function computeTalentBonuses(character: CharacterData | null | undefined): TalentBonuses {
  const chronoRank = getTalentRank(character, 'chrono_focus');
  const vitalRank = getTalentRank(character, 'vital_bastion');
  const aegisRank = getTalentRank(character, 'aegis_ward');
  const immortalRank = getTalentRank(character, 'immortal_scholar');

  const quickStudyRank = getTalentRank(character, 'quick_study');
  const goldAlchRank = getTalentRank(character, 'gold_alchemist');
  const streakSavantRank = getTalentRank(character, 'streak_savant');
  const grandArchivistRank = getTalentRank(character, 'grand_archivist');

  const keenEyeRank = getTalentRank(character, 'keen_eye');
  const shatteringRank = getTalentRank(character, 'shattering_insight');
  const bossBreakerRank = getTalentRank(character, 'boss_breaker');
  const astralOverdriveRank = getTalentRank(character, 'astral_overdrive');

  const totalSpentPoints = character ? getSpentSkillPoints(character) : 0;

  return {
    bonusTimerSeconds: chronoRank * 2 + immortalRank * 3,
    bonusMaxHp: vitalRank,
    aegisWardChance: Number((aegisRank * 0.1).toFixed(2)),
    streakHealEnabled: immortalRank > 0,
    expMultiplierBonus: Number((quickStudyRank * 0.1 + grandArchivistRank * 0.25).toFixed(2)),
    goldMultiplierBonus: Number((goldAlchRank * 0.1 + grandArchivistRank * 0.1).toFixed(2)),
    streakExpPerWin: Number((streakSavantRank * 0.05).toFixed(2)),
    maxStreakExpBonus: 0.6,
    critChance: Number((keenEyeRank * 0.1 + astralOverdriveRank * 0.15).toFixed(2)),
    bossDarkExtraCritChance: Number((bossBreakerRank * 0.15).toFixed(2)),
    critRewardMultiplier: Number(
      (1.5 + shatteringRank * 0.2 + astralOverdriveRank * 0.35).toFixed(2)
    ),
    totalSpentPoints,
  };
}
