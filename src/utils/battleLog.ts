/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BattleLogEntry,
  BattleLogOutcome,
  GameMode,
  QuestionOption,
  QuestionVariant,
} from '../types/game';

export const MAX_BATTLE_LOG_ENTRIES = 15;

export interface StrikeMultiplierEvaluation {
  critMultiplier: number;
  critTierLabel: string;
  baseCardCrit: number;
  streakBonus: number;
  bossBonus: number;
  speedBonus: number;
  modeMultiplier: number;
  formula: string;
}

/**
 * Computes the Knowledge Strike critical multiplier and transparent calculation formula.
 * Shared between App.tsx (when recording battles) and QuestionModal.tsx (live preview).
 */
export function evaluateCriticalStrike(params: {
  cardType: 'light' | 'dark';
  gameMode: GameMode;
  streak: number;
  isBoss: boolean;
  hasSpeedBonus?: boolean;
}): StrikeMultiplierEvaluation {
  const { cardType, gameMode, streak, isBoss, hasSpeedBonus = false } = params;

  const baseCardCrit = cardType === 'dark' ? 1.75 : 1.5;
  const modeMultiplier = gameMode === 'challenge' ? 2 : 1;
  // Combo streak adds +0.15x per consecutive strike beyond 1, capped at +0.75x
  const streakBonus = streak >= 2 ? Math.min(0.75, Number(((streak - 1) * 0.15).toFixed(2))) : 0;
  const bossBonus = isBoss ? 0.25 : 0;
  const speedBonus = hasSpeedBonus ? 0.25 : 0;

  const preModeSum = Number((baseCardCrit + streakBonus + bossBonus + speedBonus).toFixed(2));
  const critMultiplier = Number((preModeSum * modeMultiplier).toFixed(2));

  let critTierLabel = 'Knowledge Strike';
  if (critMultiplier >= 4.5) {
    critTierLabel = 'Mythic Overload';
  } else if (critMultiplier >= 3.0) {
    critTierLabel = 'Radiant Crit';
  } else if (critMultiplier >= 2.0) {
    critTierLabel = 'Arcane Crit';
  }

  const terms: string[] = [
    `${baseCardCrit.toFixed(2)}x ${cardType === 'dark' ? 'Dark' : 'Light'}`,
  ];
  if (streakBonus > 0) {
    terms.push(`+${streakBonus.toFixed(2)}x Streak(${streak})`);
  }
  if (bossBonus > 0) {
    terms.push(`+${bossBonus.toFixed(2)}x Boss`);
  }
  if (speedBonus > 0) {
    terms.push(`+${speedBonus.toFixed(2)}x Speed`);
  }

  const inner = terms.length > 1 ? `(${terms.join(' ')})` : terms[0];
  const formula =
    modeMultiplier > 1
      ? `${inner} × ${modeMultiplier}x Challenge = ${critMultiplier.toFixed(2)}x`
      : `${inner} = ${critMultiplier.toFixed(2)}x`;

  return {
    critMultiplier,
    critTierLabel,
    baseCardCrit,
    streakBonus,
    bossBonus,
    speedBonus,
    modeMultiplier,
    formula,
  };
}

export function buildRewardCalculationString(params: {
  outcome: BattleLogOutcome;
  isReplay: boolean;
  hasAncientTome: boolean;
  hasLuckyPouch: boolean;
  modeMultiplier: number;
  speedBonusGold: number;
  expDelta: number;
  goldDelta: number;
  hpDelta: number;
}): string {
  const {
    outcome,
    isReplay,
    hasAncientTome,
    hasLuckyPouch,
    modeMultiplier,
    speedBonusGold,
    expDelta,
    goldDelta,
    hpDelta,
  } = params;

  if (outcome === 'parallel_correct') {
    return 'Parallel rift sealed · Memory restored (+0 EXP, +0G)';
  }
  if (outcome === 'parallel_wrong') {
    return `Rift recoil · ${hpDelta} HP`;
  }
  if (outcome === 'shield_saved') {
    return 'Heartguard Talisman absorbed impact · 0 HP lost';
  }
  if (outcome === 'skipped') {
    return 'Stage Pass Token consumed · Stage cleared safely';
  }
  if (outcome === 'wrong' || outcome === 'timeout') {
    return `${outcome === 'timeout' ? 'Timer expired' : 'Incorrect strike'} · ${hpDelta} HP · Logged to Parallel World`;
  }

  const rawExp = isReplay ? (hasAncientTome ? 12 : 10) : hasAncientTome ? 115 : 100;
  const rawGold = isReplay ? (hasLuckyPouch ? 11 : 10) : hasLuckyPouch ? 110 : 100;
  const expTag = hasAncientTome ? `${rawExp}[Tome]` : `${rawExp}`;
  const goldTag = hasLuckyPouch ? `${rawGold}[Pouch]` : `${rawGold}`;

  const expExpr =
    modeMultiplier > 1
      ? `${expTag}×${modeMultiplier} = +${expDelta} EXP`
      : `${expTag} = +${expDelta} EXP`;

  const goldBaseExpr = modeMultiplier > 1 ? `${goldTag}×${modeMultiplier}` : `${goldTag}`;
  const goldExpr =
    speedBonusGold > 0
      ? `${goldBaseExpr}+${speedBonusGold}G[Speed] = +${goldDelta}G`
      : `${goldBaseExpr} = +${goldDelta}G`;

  return `EXP: ${expExpr}  ·  Gold: ${goldExpr}`;
}

export function createBattleLogEntry(params: {
  stageKey: string;
  stageTitle: string;
  variant: QuestionVariant;
  options: QuestionOption[];
  selectedOptionId: 'A' | 'B' | 'C' | 'D' | null;
  correctOptionId: 'A' | 'B' | 'C' | 'D';
  outcome: BattleLogOutcome;
  cardType: 'light' | 'dark';
  gameMode: GameMode;
  isBoss: boolean;
  isParallelWorld: boolean;
  isReplay: boolean;
  hasAncientTome: boolean;
  hasLuckyPouch: boolean;
  speedBonusGold: number;
  streakAfter: number;
  expDelta: number;
  goldDelta: number;
  hpDelta: number;
  elapsedMs?: number;
}): BattleLogEntry {
  const {
    stageKey,
    stageTitle,
    variant,
    options,
    selectedOptionId,
    correctOptionId,
    outcome,
    cardType,
    gameMode,
    isBoss,
    isParallelWorld,
    isReplay,
    hasAncientTome,
    hasLuckyPouch,
    speedBonusGold,
    streakAfter,
    expDelta,
    goldDelta,
    hpDelta,
    elapsedMs,
  } = params;

  const isSuccess = outcome === 'correct' || outcome === 'parallel_correct';
  const modeMultiplier = gameMode === 'challenge' ? 2 : 1;

  const selectedOpt = selectedOptionId
    ? options.find((o) => o.optionId === selectedOptionId)
    : undefined;
  const correctOpt =
    options.find((o) => o.optionId === correctOptionId) ||
    variant.options.find((o) => o.optionId === correctOptionId);

  let critMultiplier = 0;
  let critTierLabel = 'Strike Missed';
  let strikeCalculation = '0.00x · Strike missed';

  if (isSuccess) {
    const evalCrit = evaluateCriticalStrike({
      cardType,
      gameMode,
      streak: Math.max(1, streakAfter),
      isBoss,
      hasSpeedBonus: speedBonusGold > 0,
    });
    critMultiplier = evalCrit.critMultiplier;
    critTierLabel = evalCrit.critTierLabel;
    strikeCalculation = evalCrit.formula;
  } else if (outcome === 'shield_saved') {
    critTierLabel = 'Guard Deflected';
    strikeCalculation = '0.00x · Protected by Heartguard Talisman';
  } else if (outcome === 'timeout') {
    critTierLabel = 'Time Expired';
    strikeCalculation = '0.00x · Countdown reached 0s';
  } else if (outcome === 'skipped') {
    critTierLabel = 'Stage Bypassed';
    strikeCalculation = '0.00x · Cleared via Pass Token';
  }

  const rewardCalculation = buildRewardCalculationString({
    outcome,
    isReplay,
    hasAncientTome,
    hasLuckyPouch,
    modeMultiplier,
    speedBonusGold,
    expDelta,
    goldDelta,
    hpDelta,
  });

  return {
    id: `bl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    stageKey,
    stageTitle,
    questionLatex: variant.questionLatex,
    isVocabQuestion: variant.isVocabQuestion,
    vocabDefinition: variant.vocabDefinition,
    selectedOptionId,
    selectedOptionLatex: selectedOpt?.latex || (outcome === 'timeout' ? '—' : ''),
    correctOptionId,
    correctOptionLatex: correctOpt?.latex || '',
    outcome,
    cardType,
    gameMode,
    isBoss,
    isParallelWorld,
    critMultiplier,
    critTierLabel,
    modeMultiplier,
    streakAfter,
    strikeCalculation,
    rewardCalculation,
    expDelta,
    goldDelta,
    hpDelta,
    elapsedMs,
    explanationHint: variant.explanationHint,
  };
}

export function appendBattleLog(
  existing: BattleLogEntry[] | undefined,
  entry: BattleLogEntry
): BattleLogEntry[] {
  return [entry, ...(existing || [])].slice(0, MAX_BATTLE_LOG_ENTRIES);
}
