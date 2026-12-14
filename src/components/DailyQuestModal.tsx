/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';
import { BouncingCheckmark } from './BouncingCheckmark';
import { CharacterData, QuestionOption } from '../types/game';
import {
  calculateDailyGoldWithStreak,
  DAILY_ACTIVITY_SURGE_BONUS,
  DAILY_BONUS_CHEST_EXP,
  DAILY_BONUS_CHEST_GOLD,
  DAILY_STREAK_TIERS,
  DailyQuestDefinition,
  ensureFreshDailyQuests,
  getDailyChallengeVariant,
  getDailyQuestsForDate,
  getDailyStreakMultiplierInfo,
  getTimeUntilDailyReset,
  getTodayDateKey,
} from '../data/dailyQuests';
import { prepareOptionsForDisplay } from '../utils/questionEngine';
import {
  Clock,
  Coins,
  Compass,
  Flame,
  Gift,
  ScrollText,
  Sparkles,
  Swords,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { LatexRenderer } from '../utils/katexRenderer';
import { triggerGoldParticles, triggerRewardParticles } from '../utils/particles';

interface DailyQuestModalProps {
  character: CharacterData;
  onClose: () => void;
  onClaimQuestReward: (questId: string, gold: number, exp: number) => void;
  onClaimBonusChest: (gold: number, exp: number) => void;
  onCompleteDailyRiddle: () => void;
  onJumpToChapter: (chapterId: number) => void;
}

const formatMultiplier = (mult: number): string =>
  `${mult.toFixed(2).replace(/\.?0+$/, '')}x`;

/** Sculpted miniature gold coin SVG for floating streak sparkles */
const MiniGoldCoinSvg: React.FC<{ className?: string }> = ({ className = 'w-3 h-3' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <circle cx="8" cy="8" r="6.8" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.4" />
    <circle cx="8" cy="8" r="4.3" fill="#fbbf24" />
    <path d="M5.6 5.2 L7.6 5.2 L6.4 8.2 L5.1 7.6 Z" fill="#fef9c3" opacity="0.9" />
  </svg>
);

/** Crisp 4-point golden star sparkle SVG */
const GoldSparkleStarSvg: React.FC<{ className?: string; fill?: string }> = ({
  className = 'w-2.5 h-2.5',
  fill = '#fef08a',
}) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8 0L9.9 6.1L16 8L9.9 9.9L8 16L6.1 9.9L0 8L6.1 6.1Z" fill={fill} />
  </svg>
);

/** Floating gold coin & sparkle stream + celebratory burst when streak bonus applies */
const FloatingGoldCoinSparkles: React.FC<{
  variant: 'banner' | 'reward';
  burstKey?: number | null;
}> = ({ variant, burstKey }) => {
  if (variant === 'banner') {
    return (
      <span
        className="pointer-events-none absolute -inset-2 overflow-visible z-20"
        aria-hidden="true"
      >
        {/* Continuous Ambient Floating Gold Coins & Star Glints */}
        <span className="absolute -left-1 top-2 animate-coin-sparkle-float-1">
          <MiniGoldCoinSvg className="w-3.5 h-3.5 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
        </span>
        <span className="absolute right-0 top-1 animate-coin-sparkle-float-2">
          <GoldSparkleStarSvg className="w-3 h-3 drop-shadow-[0_0_6px_rgba(254,240,138,0.95)]" />
        </span>
        <span className="absolute left-1/2 -top-1 -translate-x-1/2 animate-coin-sparkle-float-3">
          <MiniGoldCoinSvg className="w-2.5 h-2.5 drop-shadow-[0_0_5px_rgba(251,191,36,0.85)]" />
        </span>
        <span
          className="absolute right-3 bottom-1 animate-glitter-twinkle"
          style={{ animationDelay: '0.4s' }}
        >
          <GoldSparkleStarSvg className="w-2.5 h-2.5" fill="#fbbf24" />
        </span>

        {/* Celebratory Burst Wave when Multiplier Upgrades */}
        {burstKey ? (
          <span key={`banner-burst-${burstKey}`} className="absolute inset-0 flex items-center justify-center">
            <span className="absolute animate-coin-sparkle-burst-1">
              <MiniGoldCoinSvg className="w-4 h-4 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
            </span>
            <span className="absolute animate-coin-sparkle-burst-2">
              <MiniGoldCoinSvg className="w-3.5 h-3.5 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
            </span>
            <span className="absolute animate-coin-sparkle-burst-3">
              <GoldSparkleStarSvg className="w-3.5 h-3.5" fill="#fef08a" />
            </span>
            <span className="absolute animate-coin-sparkle-burst-4">
              <GoldSparkleStarSvg className="w-3 h-3" fill="#fbbf24" />
            </span>
          </span>
        ) : null}
      </span>
    );
  }

  // Compact Floating Gold Coin Sparkles for Quest / Bonus Chest Gold Rewards
  return (
    <span
      className="pointer-events-none absolute -inset-x-1 -top-2 -bottom-1 overflow-visible z-20"
      aria-hidden="true"
    >
      <span className="absolute left-0 top-0 animate-coin-sparkle-float-1">
        <MiniGoldCoinSvg className="w-2.5 h-2.5 drop-shadow-[0_0_5px_rgba(251,191,36,0.85)]" />
      </span>
      <span className="absolute right-0 -top-0.5 animate-coin-sparkle-float-2">
        <GoldSparkleStarSvg className="w-2.5 h-2.5 drop-shadow-[0_0_5px_rgba(254,240,138,0.9)]" />
      </span>
      <span className="absolute left-1/2 -top-1 animate-coin-sparkle-float-3">
        <GoldSparkleStarSvg className="w-2 h-2" fill="#fbbf24" />
      </span>

      {burstKey ? (
        <span key={`reward-burst-${burstKey}`} className="absolute inset-0 flex items-center justify-center">
          <span className="absolute animate-coin-sparkle-burst-1">
            <MiniGoldCoinSvg className="w-3.5 h-3.5 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
          </span>
          <span className="absolute animate-coin-sparkle-burst-2">
            <MiniGoldCoinSvg className="w-3 h-3 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
          </span>
          <span className="absolute animate-coin-sparkle-burst-3">
            <GoldSparkleStarSvg className="w-3 h-3" fill="#fef08a" />
          </span>
          <span className="absolute animate-coin-sparkle-burst-4">
            <GoldSparkleStarSvg className="w-2.5 h-2.5" fill="#fbbf24" />
          </span>
        </span>
      ) : null}
    </span>
  );
};

export const DailyQuestModal: React.FC<DailyQuestModalProps> = ({
  character,
  onClose,
  onClaimQuestReward,
  onClaimBonusChest,
  onCompleteDailyRiddle,
  onJumpToChapter,
}) => {
  const dateKey = getTodayDateKey();
  const dailyState = ensureFreshDailyQuests(character.dailyQuests, dateKey);
  const questDefs = useMemo(() => getDailyQuestsForDate(dateKey), [dateKey]);
  const streakInfo = useMemo(() => getDailyStreakMultiplierInfo(dailyState), [dailyState]);
  const chestGoldCalc = useMemo(
    () => calculateDailyGoldWithStreak(DAILY_BONUS_CHEST_GOLD, dailyState),
    [dailyState]
  );

  const [countdown, setCountdown] = useState<string>(() => getTimeUntilDailyReset());
  const [multiplierSurgeKey, setMultiplierSurgeKey] = useState<number | null>(null);
  const [claimedBurstMap, setClaimedBurstMap] = useState<Record<string, number>>({});
  const [freshCheckMap, setFreshCheckMap] = useState<Record<string, number>>({});
  const prevMultiplierRef = useRef<number>(streakInfo.effectiveMultiplier);

  // Interactive Daily Math Riddle mini-challenge state
  const [riddleOpen, setRiddleOpen] = useState(false);
  const [riddleFeedback, setRiddleFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [selectedRiddleOpt, setSelectedRiddleOpt] = useState<'A' | 'B' | 'C' | 'D' | null>(null);

  const dailyRiddleData = useMemo(() => {
    const raw = getDailyChallengeVariant(dateKey);
    if (!raw) return null;
    const prepared = prepareOptionsForDisplay(raw.variant, 'dark');
    return {
      ...raw,
      options: prepared.options as QuestionOption[],
      correctId: prepared.correctId,
    };
  }, [dateKey]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getTimeUntilDailyReset());
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  // Trigger a celebratory pulse + coin burst whenever the streak multiplier increases (e.g. Activity Surge ignites)
  useEffect(() => {
    if (streakInfo.effectiveMultiplier > prevMultiplierRef.current) {
      const key = Date.now();
      setMultiplierSurgeKey(key);
      const timer = window.setTimeout(() => setMultiplierSurgeKey(null), 1100);
      prevMultiplierRef.current = streakInfo.effectiveMultiplier;
      return () => window.clearTimeout(timer);
    }
    prevMultiplierRef.current = streakInfo.effectiveMultiplier;
  }, [streakInfo.effectiveMultiplier]);

  const completedCount = questDefs.filter((q) => {
    const p = dailyState.quests[q.id];
    return Boolean(p && p.progress >= q.target);
  }).length;
  const allQuestsCompleted = completedCount === questDefs.length;
  const isMultiplierApplied = streakInfo.bonusPercent > 0;

  const triggerRewardBurst = (keyId: string) => {
    const stamp = Date.now();
    setClaimedBurstMap((prev) => ({ ...prev, [keyId]: stamp }));
    setMultiplierSurgeKey(stamp);
    window.setTimeout(() => {
      setClaimedBurstMap((prev) => {
        if (prev[keyId] !== stamp) return prev;
        const next = { ...prev };
        delete next[keyId];
        return next;
      });
      setMultiplierSurgeKey((cur) => (cur === stamp ? null : cur));
    }, 1050);
  };

  const triggerFreshCheck = (keyId: string) => {
    const stamp = Date.now();
    setFreshCheckMap((prev) => ({ ...prev, [keyId]: stamp }));
    window.setTimeout(() => {
      setFreshCheckMap((prev) => {
        if (prev[keyId] !== stamp) return prev;
        const next = { ...prev };
        delete next[keyId];
        return next;
      });
    }, 1150);
  };

  const handleClaimQuest = (quest: DailyQuestDefinition) => {
    const boosted = calculateDailyGoldWithStreak(quest.goldReward, dailyState);
    triggerFreshCheck(quest.id);
    if (boosted.bonusGold > 0) {
      triggerRewardBurst(quest.id);
    }
    sound.playBuyItem('passive', {
      price: boosted.totalGold,
      rarity: boosted.bonusGold > 0 ? 'rare' : 'standard',
    });
    triggerRewardParticles(quest.expReward, boosted.totalGold);
    onClaimQuestReward(quest.id, boosted.totalGold, quest.expReward);
  };

  const handleClaimChest = () => {
    if (!allQuestsCompleted || dailyState.bonusChestClaimed) return;
    triggerFreshCheck('bonus_chest');
    if (chestGoldCalc.bonusGold > 0) {
      triggerRewardBurst('bonus_chest');
    }
    sound.playVictory();
    triggerGoldParticles(0.5, 0.4);
    onClaimBonusChest(chestGoldCalc.totalGold, DAILY_BONUS_CHEST_EXP);
  };

  const handleAnswerRiddle = (optId: 'A' | 'B' | 'C' | 'D') => {
    if (!dailyRiddleData || riddleFeedback === 'correct') return;
    setSelectedRiddleOpt(optId);
    if (optId === dailyRiddleData.correctId) {
      sound.playCorrect(undefined, { streak: Math.max(1, dailyState.streakToday + 1) });
      setRiddleFeedback('correct');
      const riddleQuest = questDefs.find((q) => q.kind === 'daily_riddle');
      if (riddleQuest) {
        triggerFreshCheck(riddleQuest.id);
      }
      onCompleteDailyRiddle();
    } else {
      sound.playWrong();
      setRiddleFeedback('wrong');
      window.setTimeout(() => {
        setRiddleFeedback('idle');
        setSelectedRiddleOpt(null);
      }, 950);
    }
  };

  const activeSurgePct = Math.round(DAILY_ACTIVITY_SURGE_BONUS * 100);

  return (
    <ModalBackdrop className="fixed inset-0 z-50 bg-slate-950/80 dawn:bg-stone-900/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <ModalSpringDialog className="max-w-2xl w-full bg-[#131e31]/95 dawn:bg-[#fffaf0]/98 border border-amber-400/40 dawn:border-amber-400/80 rounded-3xl p-5 sm:p-7 shadow-2xl dawn:shadow-amber-950/20 my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-slate-700/70 dawn:border-amber-200/90">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 dawn:bg-amber-100 border border-amber-400/50 dawn:border-amber-400 flex items-center justify-center text-amber-300 dawn:text-amber-700 shrink-0">
              <ScrollText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black font-rpg text-white dawn:text-stone-900 tracking-tight">
                Daily Quests
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-400 dawn:text-stone-600 mt-0.5 tabular-nums flex-wrap">
                <span>{dateKey}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-300/90 dawn:text-amber-800 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  Resets in {countdown}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick('soft');
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800/90 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950 transition-colors cursor-pointer"
            aria-label="Close Daily Quests"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Daily Math Riddle View */}
        <AnimatePresence mode="wait">
          {riddleOpen && dailyRiddleData ? (
            <motion.div
              key="riddle-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between text-xs text-slate-400 dawn:text-stone-600">
                <span>
                  Featured Riddle · {dailyRiddleData.chapterShortName} · {dailyRiddleData.lessonTitle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setRiddleOpen(false);
                  }}
                  className="text-amber-300 dawn:text-amber-800 hover:text-amber-200 dawn:hover:text-amber-950 font-semibold cursor-pointer"
                >
                  Back to Quests
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/90 dawn:bg-[#faf2e4] border border-amber-400/35 dawn:border-amber-300/90">
                <p className="text-xs font-semibold text-amber-300 dawn:text-amber-800 mb-2">
                  Which English mathematical term matches this definition?
                </p>
                <div className="text-base sm:text-lg font-bold text-white dawn:text-stone-900 leading-relaxed">
                  &ldquo;
                  <LatexRenderer
                    content={dailyRiddleData.variant.vocabDefinition || dailyRiddleData.variant.questionLatex}
                  />
                  &rdquo;
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dailyRiddleData.options.map((opt) => {
                  const isPicked = selectedRiddleOpt === opt.optionId;
                  const isCorrect = isPicked && riddleFeedback === 'correct';
                  const isWrong = isPicked && riddleFeedback === 'wrong';

                  return (
                    <button
                      key={opt.optionId}
                      type="button"
                      disabled={riddleFeedback === 'correct'}
                      onClick={() => handleAnswerRiddle(opt.optionId)}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer active:scale-98 ${
                        isCorrect
                          ? 'bg-emerald-950/80 dawn:bg-emerald-100 border-emerald-400 dawn:border-emerald-500 text-emerald-100 dawn:text-emerald-900 shadow-lg shadow-emerald-900/40'
                          : isWrong
                          ? 'bg-rose-950/80 dawn:bg-rose-100 border-rose-500 text-rose-100 dawn:text-rose-900'
                          : 'bg-slate-900/80 dawn:bg-[#fffaf0] hover:bg-slate-800 dawn:hover:bg-amber-50 border-slate-700 dawn:border-amber-300/90 hover:border-amber-400/70 dawn:hover:border-amber-500 text-slate-100 dawn:text-stone-900'
                      }`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-slate-800 dawn:bg-amber-100 border border-slate-600 dawn:border-amber-400 text-xs font-bold flex items-center justify-center shrink-0 text-amber-300 dawn:text-amber-800">
                        {opt.optionId}
                      </span>
                      <span className="text-sm font-semibold flex-1">
                        <LatexRenderer content={opt.latex} />
                      </span>
                      {isCorrect && <BouncingCheckmark size="sm" burst />}
                    </button>
                  );
                })}
              </div>

              {riddleFeedback === 'correct' && (
                <div className="relative p-4 rounded-xl bg-emerald-950/70 dawn:bg-emerald-50 border border-emerald-400/50 dawn:border-emerald-400 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-emerald-200 dawn:text-emerald-900 text-sm font-bold">
                    <BouncingCheckmark size="md" burst />
                    <span>
                      Brilliant! Daily Riddle solved &amp; +{activeSurgePct}% Activity Surge ignited!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick('primary');
                      setMultiplierSurgeKey(Date.now());
                      setRiddleOpen(false);
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer shrink-0"
                  >
                    View Rewards
                  </button>
                </div>
              )}

              {riddleFeedback === 'wrong' && (
                <div className="p-3 rounded-xl bg-rose-950/70 dawn:bg-rose-50 border border-rose-500/40 dawn:border-rose-400 text-rose-200 dawn:text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-400 dawn:text-rose-600 shrink-0" />
                  <span>Not quite—try another option!</span>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="quests-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3.5"
            >
              {/* Daily Login & Activity Streak Multiplier Banner */}
              <div
                className={`relative rounded-2xl p-4 bg-gradient-to-br from-orange-950/65 via-amber-950/45 to-slate-900/90 dawn:from-amber-100/95 dawn:via-orange-50/90 dawn:to-[#fffaf0] border shadow-lg shadow-amber-950/35 dawn:shadow-amber-900/10 transition-all ${
                  isMultiplierApplied
                    ? 'border-amber-300/75 dawn:border-amber-500'
                    : 'border-amber-400/50 dawn:border-amber-400'
                }`}
              >
                <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 relative ${
                        streakInfo.isActiveToday
                          ? 'bg-gradient-to-br from-amber-500/35 to-orange-600/35 dawn:from-amber-200 dawn:to-orange-200 border-amber-300/80 dawn:border-orange-400 text-amber-300 dawn:text-orange-700 shadow-md shadow-orange-500/25 animate-streak-badge-pulse'
                          : 'bg-slate-900/80 dawn:bg-amber-50 border-amber-500/40 dawn:border-amber-300 text-amber-400 dawn:text-amber-700'
                      }`}
                    >
                      <Flame
                        className={`w-6 h-6 ${
                          streakInfo.isActiveToday
                            ? 'text-amber-300 dawn:text-orange-600 fill-orange-500/40 animate-coin-glint'
                            : ''
                        }`}
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm sm:text-base font-black font-rpg text-white dawn:text-stone-900">
                          Day {streakInfo.loginStreak} Login Streak
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-amber-500/20 dawn:bg-amber-200/80 border border-amber-400/50 dawn:border-amber-400 text-amber-200 dawn:text-amber-900">
                          {streakInfo.tierTitle}
                        </span>
                        {streakInfo.bestLoginStreak > 1 && (
                          <span className="text-[10px] inline-flex items-center gap-1 text-slate-300 dawn:text-stone-600 font-semibold tabular-nums">
                            <Trophy className="w-3 h-3 text-amber-400 dawn:text-amber-600" />
                            Best: {streakInfo.bestLoginStreak}d
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2 flex-wrap text-xs">
                        {streakInfo.isActiveToday ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-300 dawn:text-emerald-700">
                            <Zap className="w-3.5 h-3.5 fill-current" />
                            Active Today (+{activeSurgePct}% Activity Surge lit!)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-200/90 dawn:text-amber-900 font-medium">
                            <Zap className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
                            Solve today&apos;s riddle or clear a stage to ignite +{activeSurgePct}% bonus Gold
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Active Gold Multiplier Readout with Pulse & Floating Gold Coin Sparkles */}
                  <div className="relative shrink-0">
                    {isMultiplierApplied && (
                      <FloatingGoldCoinSparkles variant="banner" burstKey={multiplierSurgeKey} />
                    )}
                    <div
                      key={multiplierSurgeKey ? `surge-${multiplierSurgeKey}` : 'steady'}
                      className={`relative z-10 px-3.5 py-2 rounded-xl bg-slate-950/80 dawn:bg-[#fffaf0] border text-center min-w-[108px] ${
                        multiplierSurgeKey
                          ? 'border-amber-300 dawn:border-orange-500 animate-streak-surge-pop'
                          : isMultiplierApplied
                          ? 'border-amber-300/80 dawn:border-amber-500 animate-streak-multiplier-pulse'
                          : 'border-amber-400/50 dawn:border-amber-400 shadow-inner'
                      }`}
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300/90 dawn:text-amber-800 flex items-center justify-center gap-1">
                        {isMultiplierApplied && (
                          <Coins className="w-3 h-3 text-amber-300 dawn:text-amber-600 animate-coin-glint" />
                        )}
                        <span>Gold Bonus</span>
                      </div>
                      <div className="text-lg font-black font-mono tabular-nums text-amber-300 dawn:text-orange-700 leading-tight">
                        {formatMultiplier(streakInfo.effectiveMultiplier)}
                      </div>
                      <div className="text-[10px] font-bold text-emerald-300 dawn:text-emerald-700 tabular-nums">
                        {isMultiplierApplied ? `+${streakInfo.bonusPercent}% Extra Gold` : 'Base Rate'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 7-Day Streak Multiplier Progression Ladder */}
                <div className="mt-3.5 pt-3 border-t border-amber-400/20 dawn:border-amber-300/70">
                  <div className="grid grid-cols-7 gap-1.5">
                    {DAILY_STREAK_TIERS.map((tier) => {
                      const isReached = streakInfo.loginStreak >= tier.day;
                      const isCurrent =
                        streakInfo.loginStreak === tier.day ||
                        (tier.day === 7 && streakInfo.loginStreak >= 7);

                      return (
                        <div
                          key={tier.day}
                          className={`rounded-xl py-1.5 px-1 text-center border transition-all ${
                            isCurrent
                              ? `bg-gradient-to-b from-amber-500/35 to-orange-600/35 dawn:from-amber-300/90 dawn:to-orange-200 border-amber-300 dawn:border-orange-500 shadow-md shadow-amber-500/20 ${
                                  isMultiplierApplied ? 'animate-streak-badge-pulse' : ''
                                }`
                              : isReached
                              ? 'bg-emerald-950/50 dawn:bg-emerald-100/90 border-emerald-400/50 dawn:border-emerald-400'
                              : 'bg-slate-950/55 dawn:bg-[#f5ebd9]/80 border-slate-800 dawn:border-amber-200/80 opacity-75'
                          }`}
                        >
                          <div
                            className={`text-[9px] font-bold uppercase tracking-tight ${
                              isCurrent
                                ? 'text-amber-200 dawn:text-amber-950'
                                : isReached
                                ? 'text-emerald-300 dawn:text-emerald-800'
                                : 'text-slate-400 dawn:text-stone-500'
                            }`}
                          >
                            D{tier.day}
                            {tier.day === 7 ? '+' : ''}
                          </div>
                          <div
                            className={`text-[11px] font-black font-mono tabular-nums mt-0.5 ${
                              isCurrent
                                ? 'text-white dawn:text-stone-950'
                                : isReached
                                ? 'text-emerald-200 dawn:text-emerald-900'
                                : 'text-slate-300 dawn:text-stone-700'
                            }`}
                          >
                            {formatMultiplier(tier.multiplier)}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-2 text-[11px] text-slate-300 dawn:text-stone-700 flex items-center justify-between gap-2 flex-wrap">
                    {streakInfo.nextTier ? (
                      <span>
                        Log in tomorrow for <strong className="text-amber-300 dawn:text-amber-900">Day {streakInfo.nextTier.day}</strong> ({formatMultiplier(streakInfo.nextTier.multiplier)} base Gold · up to{' '}
                        {formatMultiplier(streakInfo.nextTier.multiplier + DAILY_ACTIVITY_SURGE_BONUS)} when active).
                      </span>
                    ) : (
                      <span className="text-amber-200 dawn:text-amber-900 font-semibold">
                        Maximum 7+ Day Streak reached — enjoying peak 2.0x base Gold (+{activeSurgePct}% active surge)!
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* 3 Rotating Daily Quests */}
              {questDefs.map((quest) => {
                const state = dailyState.quests[quest.id] || {
                  questId: quest.id,
                  progress: 0,
                  target: quest.target,
                  claimed: false,
                };
                const isDone = state.progress >= quest.target;
                const pct = Math.min(100, Math.round((state.progress / quest.target) * 100));
                const boostedGold = calculateDailyGoldWithStreak(quest.goldReward, dailyState);
                const hasQuestBonus = boostedGold.bonusGold > 0;
                const questBurstKey = claimedBurstMap[quest.id] || null;
                const questCheckKey = freshCheckMap[quest.id] || null;

                return (
                  <div
                    key={quest.id}
                    className={`p-4 rounded-2xl border transition-colors ${
                      state.claimed
                        ? 'bg-slate-900/50 dawn:bg-[#f3e7d3]/65 border-emerald-500/25 dawn:border-emerald-300 opacity-85'
                        : isDone
                        ? 'bg-amber-950/25 dawn:bg-amber-50 border-amber-400/60 dawn:border-amber-400 shadow-lg shadow-amber-950/30 dawn:shadow-amber-900/10'
                        : 'bg-slate-900/80 dawn:bg-[#faf2e4] border-slate-700/70 dawn:border-amber-300/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-sm sm:text-base text-white dawn:text-stone-900">{quest.title}</h4>
                          {state.claimed ? (
                            <span className="text-xs font-semibold text-emerald-400 dawn:text-emerald-700 inline-flex items-center gap-1.5">
                              <BouncingCheckmark
                                key={`claimed-title-${quest.id}-${questCheckKey || 'done'}`}
                                size="xs"
                                burst={Boolean(questCheckKey)}
                              />
                              <span>Claimed</span>
                            </span>
                          ) : isDone ? (
                            <span className="text-xs font-bold text-emerald-300 dawn:text-emerald-700 inline-flex items-center gap-1.5">
                              <BouncingCheckmark
                                key={`ready-title-${quest.id}-${questCheckKey || 'ready'}`}
                                size="xs"
                                burst={Boolean(questCheckKey)}
                              />
                              <span>Ready to Claim!</span>
                            </span>
                          ) : null}
                        </div>
                        <p className="text-xs text-slate-300 dawn:text-stone-700 mt-1">{quest.description}</p>

                        {/* Progress Bar + Tabular Metrics */}
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 h-2 rounded-full bg-slate-950 dawn:bg-amber-100 border border-slate-800 dawn:border-amber-300/80 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-500 ${
                                state.claimed || isDone
                                  ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                                  : 'bg-gradient-to-r from-amber-400 to-orange-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono tabular-nums font-bold text-slate-200 dawn:text-stone-800 shrink-0">
                            {state.progress}/{quest.target}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center gap-2 flex-wrap text-xs text-slate-400 dawn:text-stone-500 tabular-nums">
                          <span className="relative inline-flex items-center gap-1 text-amber-300 dawn:text-amber-800 font-bold">
                            {hasQuestBonus && !state.claimed && (
                              <FloatingGoldCoinSparkles variant="reward" burstKey={questBurstKey} />
                            )}
                            {questBurstKey && state.claimed && (
                              <FloatingGoldCoinSparkles variant="reward" burstKey={questBurstKey} />
                            )}
                            <Coins
                              className={`w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 ${
                                hasQuestBonus && !state.claimed ? 'animate-coin-glint' : ''
                              }`}
                            />
                            <span>+{boostedGold.totalGold} Gold</span>
                          </span>
                          {hasQuestBonus && (
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded-md bg-orange-500/20 dawn:bg-orange-100 border border-amber-400/55 dawn:border-orange-300 text-amber-200 dawn:text-orange-800 font-bold inline-flex items-center gap-0.5 ${
                                !state.claimed ? 'animate-streak-badge-pulse' : ''
                              }`}
                            >
                              <Flame className="w-2.5 h-2.5" />
                              +{boostedGold.bonusGold} streak
                            </span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-teal-300 dawn:text-teal-800 font-semibold">
                            <Sparkles className="w-3.5 h-3.5 text-teal-400 dawn:text-teal-600" />
                            +{quest.expReward} EXP
                          </span>
                        </div>
                      </div>

                      {/* Quest Action Button */}
                      <div className="shrink-0 self-center w-full sm:w-auto">
                        {state.claimed ? (
                          <div className="px-3.5 py-2 rounded-xl bg-emerald-950/60 dawn:bg-emerald-100 border border-emerald-500/35 dawn:border-emerald-400 text-emerald-300 dawn:text-emerald-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 w-full sm:w-auto">
                            <BouncingCheckmark
                              key={`claimed-btn-${quest.id}-${questCheckKey || 'done'}`}
                              size="xs"
                              burst={Boolean(questCheckKey)}
                            />
                            <span>Completed</span>
                          </div>
                        ) : isDone ? (
                          <button
                            type="button"
                            onClick={() => handleClaimQuest(quest)}
                            className={`w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 text-xs font-black shadow-lg shadow-amber-950/40 dawn:shadow-amber-900/20 cursor-pointer active:scale-95 transition-all whitespace-nowrap ${
                              hasQuestBonus ? 'animate-streak-badge-pulse' : ''
                            }`}
                          >
                            Claim +{boostedGold.totalGold}G
                          </button>
                        ) : quest.kind === 'daily_riddle' ? (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick('primary');
                              setRiddleFeedback('idle');
                              setSelectedRiddleOpt(null);
                              setRiddleOpen(true);
                            }}
                            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>Solve Now</span>
                          </button>
                        ) : quest.targetChapterId ? (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick('primary');
                              onJumpToChapter(quest.targetChapterId!);
                              onClose();
                            }}
                            className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-800 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-amber-50 border border-slate-600 dawn:border-amber-400 text-slate-100 dawn:text-stone-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
                          >
                            <Compass className="w-3.5 h-3.5 text-cyan-300 dawn:text-cyan-700" />
                            <span>Go to Ch. {quest.targetChapterId}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick('soft');
                              onClose();
                            }}
                            className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-800 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-amber-50 border border-slate-600 dawn:border-amber-400 text-slate-200 dawn:text-stone-800 text-xs font-semibold cursor-pointer transition-all whitespace-nowrap"
                          >
                            Explore Map
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Grand Daily Mastery Bonus Chest */}
              <div
                className={`mt-5 p-4 rounded-2xl border flex items-center justify-between gap-4 flex-wrap sm:flex-nowrap ${
                  dailyState.bonusChestClaimed
                    ? 'bg-emerald-950/30 dawn:bg-emerald-50 border-emerald-500/35 dawn:border-emerald-400'
                    : allQuestsCompleted
                    ? 'bg-gradient-to-r from-amber-950/70 via-yellow-950/50 to-amber-950/70 dawn:from-amber-100 dawn:via-yellow-50 dawn:to-amber-100 border-amber-400/80 dawn:border-amber-500 shadow-xl shadow-amber-950/40 dawn:shadow-amber-900/15'
                    : 'bg-slate-950/70 dawn:bg-[#f3e7d3] border-slate-800 dawn:border-amber-300/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${
                      dailyState.bonusChestClaimed
                        ? 'bg-emerald-950/60 dawn:bg-emerald-100 border-emerald-400/60 dawn:border-emerald-400'
                        : allQuestsCompleted
                        ? 'bg-amber-500/25 dawn:bg-amber-200 border-amber-300 dawn:border-amber-500 text-amber-300 dawn:text-amber-800 animate-streak-badge-pulse'
                        : 'bg-slate-900 dawn:bg-[#fffaf0] border-slate-700 dawn:border-amber-300 text-slate-400 dawn:text-stone-600'
                    }`}
                  >
                    {dailyState.bonusChestClaimed ? (
                      <BouncingCheckmark
                        key={`chest-medallion-${freshCheckMap['bonus_chest'] || 'done'}`}
                        size="lg"
                        variant="gold"
                        burst={Boolean(freshCheckMap['bonus_chest'])}
                      />
                    ) : (
                      <Gift className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white dawn:text-stone-900">Daily Mastery Bonus Chest</h4>
                    <div className="text-xs text-slate-300 dawn:text-stone-700 mt-0.5 tabular-nums flex items-center gap-1.5 flex-wrap">
                      <span>Complete all 3 daily quests ({completedCount}/3) ·</span>
                      <span className="relative inline-flex items-center gap-1 font-bold text-amber-300 dawn:text-amber-800">
                        {chestGoldCalc.bonusGold > 0 && (!dailyState.bonusChestClaimed || claimedBurstMap['bonus_chest']) && (
                          <FloatingGoldCoinSparkles
                            variant="reward"
                            burstKey={claimedBurstMap['bonus_chest'] || null}
                          />
                        )}
                        <Coins
                          className={`w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 ${
                            chestGoldCalc.bonusGold > 0 && !dailyState.bonusChestClaimed
                              ? 'animate-coin-glint'
                              : ''
                          }`}
                        />
                        <span>+{chestGoldCalc.totalGold} Gold</span>
                      </span>
                      {chestGoldCalc.bonusGold > 0 && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-md bg-orange-500/20 dawn:bg-orange-100 border border-amber-400/55 dawn:border-orange-300 text-amber-200 dawn:text-orange-800 font-bold inline-flex items-center gap-0.5 ${
                            !dailyState.bonusChestClaimed ? 'animate-streak-badge-pulse' : ''
                          }`}
                        >
                          <Flame className="w-2.5 h-2.5" />
                          +{chestGoldCalc.bonusGold} streak
                        </span>
                      )}
                      <span>· +{DAILY_BONUS_CHEST_EXP} EXP</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!allQuestsCompleted || dailyState.bonusChestClaimed}
                  onClick={handleClaimChest}
                  className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                    dailyState.bonusChestClaimed
                      ? 'bg-emerald-900/50 dawn:bg-emerald-100 text-emerald-300 dawn:text-emerald-800 border border-emerald-500/40 dawn:border-emerald-400 cursor-default'
                      : allQuestsCompleted
                      ? `bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-lg cursor-pointer active:scale-95 ${
                          chestGoldCalc.bonusGold > 0 ? 'animate-streak-badge-pulse' : ''
                        }`
                      : 'bg-slate-800 dawn:bg-[#e8dcc8] text-slate-500 dawn:text-stone-500 border border-slate-700 dawn:border-amber-300/70 cursor-not-allowed'
                  }`}
                >
                  {dailyState.bonusChestClaimed ? (
                    <>
                      <BouncingCheckmark
                        key={`chest-btn-${freshCheckMap['bonus_chest'] || 'done'}`}
                        size="xs"
                        variant="gold"
                        burst={Boolean(freshCheckMap['bonus_chest'])}
                      />
                      <span>Chest Claimed</span>
                    </>
                  ) : allQuestsCompleted ? (
                    `Open (+${chestGoldCalc.totalGold}G)`
                  ) : (
                    `${completedCount}/3 Done`
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
