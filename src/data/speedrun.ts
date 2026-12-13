/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SpeedrunTier = 'lightning' | 'swift' | 'rapid' | 'standard';

export interface SpeedrunEvaluation {
  tier: SpeedrunTier;
  rank: 'S+' | 'S' | 'A' | 'B';
  label: string;
  elapsedMs: number;
  bonusGold: number;
  isNewBest: boolean;
  previousBestMs: number | null;
}

export const SPEEDRUN_THRESHOLDS = {
  lightningMs: 4000, // <= 4.00s
  swiftMs: 8000, // <= 8.00s
  rapidMs: 12000, // <= 12.00s
} as const;

export function formatSpeedrunTime(ms: number): string {
  const safe = Math.max(0, ms);
  const seconds = safe / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(2)}s`;
  }
  const mins = Math.floor(seconds / 60);
  const rem = (seconds % 60).toFixed(2).padStart(5, '0');
  return `${mins}:${rem}`;
}

export function getLiveSpeedrunTier(
  elapsedMs: number,
  modeMultiplier: number = 1,
  isReplay: boolean = false
): { tier: SpeedrunTier; rank: 'S+' | 'S' | 'A' | 'B'; label: string; bonusGold: number } {
  if (elapsedMs <= SPEEDRUN_THRESHOLDS.lightningMs) {
    return {
      tier: 'lightning',
      rank: 'S+',
      label: 'Lightning Clear',
      bonusGold: (isReplay ? 25 : 80) * modeMultiplier,
    };
  }
  if (elapsedMs <= SPEEDRUN_THRESHOLDS.swiftMs) {
    return {
      tier: 'swift',
      rank: 'S',
      label: 'Swift Clear',
      bonusGold: (isReplay ? 15 : 45) * modeMultiplier,
    };
  }
  if (elapsedMs <= SPEEDRUN_THRESHOLDS.rapidMs) {
    return {
      tier: 'rapid',
      rank: 'A',
      label: 'Rapid Clear',
      bonusGold: (isReplay ? 8 : 20) * modeMultiplier,
    };
  }
  return {
    tier: 'standard',
    rank: 'B',
    label: 'Timed Clear',
    bonusGold: 0,
  };
}

export function evaluateSpeedrunClear(params: {
  elapsedMs: number;
  isReplay: boolean;
  modeMultiplier: number;
  previousBestMs?: number;
}): SpeedrunEvaluation {
  const safeElapsed = Math.max(100, Math.round(params.elapsedMs));
  const tierInfo = getLiveSpeedrunTier(safeElapsed, params.modeMultiplier, params.isReplay);
  const previousBestMs =
    typeof params.previousBestMs === 'number' && params.previousBestMs > 0
      ? params.previousBestMs
      : null;
  const isNewBest = previousBestMs === null || safeElapsed < previousBestMs;

  return {
    ...tierInfo,
    elapsedMs: safeElapsed,
    isNewBest,
    previousBestMs,
  };
}
