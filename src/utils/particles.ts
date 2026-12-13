/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import confetti from 'canvas-confetti';

// Gold coin & sparkle palette
const GOLD_COLORS = ['#fbbf24', '#f59e0b', '#d97706', '#fef08a', '#ffd700', '#facc15'];

// Wisdom / EXP magical cyan-teal-violet palette
const EXP_COLORS = ['#2dd4bf', '#14b8a6', '#06b6d4', '#818cf8', '#c084fc', '#ffffff'];

/**
 * Triggers glowing wisdom/EXP particles (stars, orbs)
 */
export const triggerExpParticles = (originX: number = 0.35, originY: number = 0.6) => {
  try {
    // Wave 1: Upward fountain of magic knowledge stars
    confetti({
      particleCount: 35,
      angle: 75,
      spread: 60,
      origin: { x: originX, y: originY },
      colors: EXP_COLORS,
      shapes: ['star', 'circle'],
      scalar: 1.15,
      ticks: 180,
      gravity: 0.8,
      drift: -0.1,
    });

    // Wave 2: Sparkling dust
    setTimeout(() => {
      confetti({
        particleCount: 20,
        angle: 85,
        spread: 45,
        origin: { x: originX, y: originY },
        colors: EXP_COLORS,
        shapes: ['circle'],
        scalar: 0.8,
        ticks: 200,
        gravity: 0.6,
      });
    }, 120);
  } catch {
    // Graceful fallback if canvas is unavailable
  }
};

/**
 * Triggers sparkling treasure/Gold particles (coins, sparkles)
 */
export const triggerGoldParticles = (originX: number = 0.65, originY: number = 0.6) => {
  try {
    // Wave 1: Radiant gold coins explosion
    confetti({
      particleCount: 35,
      angle: 105,
      spread: 60,
      origin: { x: originX, y: originY },
      colors: GOLD_COLORS,
      shapes: ['circle', 'square'],
      scalar: 1.2,
      ticks: 180,
      gravity: 0.9,
      drift: 0.1,
    });

    // Wave 2: Glittering gold dust
    setTimeout(() => {
      confetti({
        particleCount: 25,
        angle: 95,
        spread: 50,
        origin: { x: originX, y: originY },
        colors: GOLD_COLORS,
        shapes: ['star', 'circle'],
        scalar: 0.9,
        ticks: 200,
        gravity: 0.7,
      });
    }, 120);
  } catch {
    // Graceful fallback
  }
};

/**
 * Synchronized celebration for EXP and Gold rewards
 */
export const triggerRewardParticles = (expGained: number, goldGained: number) => {
  try {
    if (expGained > 0 && goldGained > 0) {
      // Dual side burst: EXP from left, Gold from right
      triggerExpParticles(0.28, 0.62);
      triggerGoldParticles(0.72, 0.62);

      // Central fireworks shower after 180ms
      setTimeout(() => {
        confetti({
          particleCount: 40,
          angle: 90,
          spread: 80,
          origin: { x: 0.5, y: 0.55 },
          colors: [...EXP_COLORS, ...GOLD_COLORS],
          shapes: ['star', 'circle'],
          scalar: 1.1,
          ticks: 220,
          gravity: 0.75,
        });
      }, 180);
    } else if (expGained > 0) {
      triggerExpParticles(0.5, 0.6);
    } else if (goldGained > 0) {
      triggerGoldParticles(0.5, 0.6);
    }
  } catch {
    // Ignore canvas errors
  }
};

const CHAPTER_BOSS_COLORS: Record<number, string[]> = {
  1: ['#22d3ee', '#38bdf8', '#67e8f9', '#fbbf24', '#ffffff'],
  2: ['#60a5fa', '#818cf8', '#f59e0b', '#fef08a', '#ffffff'],
  3: ['#c084fc', '#e879f9', '#34d399', '#fbbf24', '#ffffff'],
  4: ['#fbbf24', '#f59e0b', '#fb7185', '#fef08a', '#ffffff'],
};

/**
 * Epic multi-wave boss defeat particle burst for Chapter completion modals.
 * Returns a cleanup callback to cancel pending waves if the modal closes early.
 */
export const triggerBossDefeatBurst = (chapterId: number = 1): (() => void) => {
  const timers: number[] = [];
  const palette = CHAPTER_BOSS_COLORS[chapterId] || CHAPTER_BOSS_COLORS[1];
  const epicColors = [...palette, ...GOLD_COLORS];

  const schedule = (fn: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      try {
        fn();
      } catch {
        // Ignore canvas errors
      }
    }, delay);
    timers.push(id);
  };

  try {
    // Wave 1 (0ms): Explosive 360-degree core nova blast
    confetti({
      particleCount: 95,
      spread: 360,
      startVelocity: 46,
      decay: 0.9,
      gravity: 0.72,
      ticks: 240,
      scalar: 1.3,
      origin: { x: 0.5, y: 0.44 },
      colors: epicColors,
      shapes: ['star', 'circle'],
    });
  } catch {
    // Ignore canvas errors
  }

  // Wave 2 (190ms): Twin angled side cannons
  schedule(() => {
    confetti({
      particleCount: 55,
      angle: 58,
      spread: 68,
      startVelocity: 52,
      gravity: 0.85,
      ticks: 230,
      scalar: 1.15,
      origin: { x: 0.08, y: 0.68 },
      colors: epicColors,
      shapes: ['star', 'circle', 'square'],
    });
    confetti({
      particleCount: 55,
      angle: 122,
      spread: 68,
      startVelocity: 52,
      gravity: 0.85,
      ticks: 230,
      scalar: 1.15,
      origin: { x: 0.92, y: 0.68 },
      colors: epicColors,
      shapes: ['star', 'circle', 'square'],
    });
  }, 190);

  // Wave 3 (460ms): Secondary golden shockwave plume
  schedule(() => {
    confetti({
      particleCount: 70,
      angle: 90,
      spread: 140,
      startVelocity: 40,
      gravity: 0.7,
      ticks: 250,
      scalar: 1.2,
      origin: { x: 0.5, y: 0.52 },
      colors: GOLD_COLORS,
      shapes: ['star', 'circle'],
    });
  }, 460);

  // Wave 4 (820ms): Triumphant crown shower across the upper sky
  schedule(() => {
    [0.22, 0.5, 0.78].forEach((x) => {
      confetti({
        particleCount: 28,
        angle: 270,
        spread: 75,
        startVelocity: 20,
        gravity: 0.55,
        ticks: 240,
        scalar: 1.0,
        origin: { x, y: 0.14 },
        colors: epicColors,
        shapes: ['star', 'circle'],
      });
    });
  }, 820);

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
  };
};

