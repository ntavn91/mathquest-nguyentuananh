/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';
import {
  QuestionVariant,
  QuestionOption,
  CharacterData,
  GameMode,
  BattleLogEntry,
} from '../types/game';
import { LatexRenderer, stripLatexForSpeech } from '../utils/katexRenderer';
import {
  Clock,
  Shield,
  Hourglass,
  Scroll,
  Sparkles,
  AlertCircle,
  BookOpen,
  Crown,
  Flame,
  Volume2,
  Eye,
  Timer,
  Zap,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { formatSpeedrunTime, getLiveSpeedrunTier } from '../data/speedrun';
import { HeroPortraitArcaneFrame, QuestionCardArcaneAura } from './ArcaneGameplayEffects';
import { BattleLogPanel } from './BattleLogPanel';
import { computeTalentBonuses } from '../data/talents';

interface QuestionModalProps {
  variant: QuestionVariant;
  options: QuestionOption[];
  correctOptionId: 'A' | 'B' | 'C' | 'D';
  cardType: 'light' | 'dark';
  gameMode: GameMode;
  speedrunMode?: boolean;
  isReplayStage?: boolean;
  stageTitle: string;
  isBoss: boolean;
  bossName?: string;
  bossTitle?: string;
  bossImage?: string;
  character: CharacterData;
  battleLog?: BattleLogEntry[];
  isParallelWorld?: boolean;
  bgImage?: string;
  onAnswer: (selectedOptionId: 'A' | 'B' | 'C' | 'D', isTimeout: boolean, elapsedMs?: number) => void;
  onUseItem: (itemId: string) => void;
  onSkipQuestion: () => void;
}

export const QuestionModal: React.FC<QuestionModalProps> = ({
  variant,
  options,
  correctOptionId,
  cardType,
  gameMode,
  speedrunMode = false,
  isReplayStage = false,
  stageTitle,
  isBoss,
  bossName,
  bossTitle,
  bossImage,
  character,
  battleLog,
  isParallelWorld = false,
  bgImage,
  onAnswer,
  onUseItem,
  onSkipQuestion,
}) => {
  const isChallenge = gameMode === 'challenge';
  const modeMultiplier = isChallenge ? 2 : 1;
  const hasSpeechSupport =
    typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  const talentBonuses = computeTalentBonuses(character);
  const activeCritPct = Math.round(
    Math.min(
      0.95,
      talentBonuses.critChance +
        (isBoss || cardType === 'dark' ? talentBonuses.bossDarkExtraCritChance : 0)
    ) * 100
  );

  // Base time based on hero class, Time Dilation passive (+2s), Chrono Focus / Immortal Scholar talents, and Challenge Mode (-5s, min 15s)
  const getBaseTimeSeconds = (): number => {
    let t = character.profile.heroClass === 'mage' ? 30 : 20;
    if (character.inventory.passiveItems['wisdom_watch']) {
      t += 2;
    }
    t += talentBonuses.bonusTimerSeconds;
    if (isChallenge) {
      t = Math.max(15, t - 5);
    }
    return t;
  };

  const [deadline, setDeadline] = useState<number>(Date.now() + getBaseTimeSeconds() * 1000);
  const [secondsLeft, setSecondsLeft] = useState<number>(getBaseTimeSeconds());
  const [remainingMs, setRemainingMs] = useState<number>(getBaseTimeSeconds() * 1000);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [hasShieldActive, setHasShieldActive] = useState<boolean>(
    Boolean(character.inventory.activeEffects['heart_shield'])
  );
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [screenShaking, setScreenShaking] = useState<boolean>(false);
  const [showWrongFlash, setShowWrongFlash] = useState<boolean>(false);
  const [revealChallengeText, setRevealChallengeText] = useState<boolean>(!hasSpeechSupport);

  // 3 visual states for Boss: 'intro' (spawn), 'idle' (waiting/breathing), 'defeated' (dissolving)
  const [bossState, setBossState] = useState<'intro' | 'idle' | 'defeated'>('idle');

  const initialTotalSecondsRef = useRef<number>(getBaseTimeSeconds());
  const lastTickSecondRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : Date.now()
  );

  // Live high-precision Speedrun Stopwatch loop (freezes immediately when resolving)
  useEffect(() => {
    if (isResolving) return;
    const interval = window.setInterval(() => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      setElapsedMs(Math.max(0, now - startTimeRef.current));
    }, 50);
    return () => window.clearInterval(interval);
  }, [isResolving]);

  // Speak English definition clue for Chapter 1 vocabulary stages
  const speakVocabClue = () => {
    if (!hasSpeechSupport || !variant.vocabDefinition) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(stripLatexForSpeech(variant.vocabDefinition));
      utterance.lang = 'en-US';
      utterance.rate = 0.94;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on restricted devices
    }
  };

  useEffect(() => {
    if (variant.isVocabQuestion && isChallenge && hasSpeechSupport) {
      speakVocabClue();
    }
    return () => {
      if (hasSpeechSupport) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [variant.variantId]);

  // Boss appearance intro sequence
  useEffect(() => {
    if (isBoss) {
      setBossState('intro');
      sound.playBossIntro();
      setScreenShaking(true);
      const shakeTimer = setTimeout(() => setScreenShaking(false), 200);
      const idleTimer = setTimeout(() => setBossState('idle'), 1300);
      return () => {
        clearTimeout(shakeTimer);
        clearTimeout(idleTimer);
      };
    }
  }, [isBoss]);

  // Inventory counts
  const hourglassCount = character.inventory.activeItems['time_hourglass'] || 0;
  const shieldCount = character.inventory.activeItems['heart_shield'] || 0;
  const skipCount = character.inventory.activeItems['pass_token'] || 0;

  // Smooth Countdown Loop (50ms for silky progress bar & riding ember tip)
  useEffect(() => {
    if (isResolving) return;

    const timer = setInterval(() => {
      const now = Date.now();
      const diffMs = Math.max(0, deadline - now);
      const left = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingMs(diffMs);
      setSecondsLeft(left);

      if (left <= 5 && left > 0 && lastTickSecondRef.current !== left) {
        lastTickSecondRef.current = left;
        sound.playTimerTick();
      }

      if (diffMs <= 0) {
        clearInterval(timer);
        handleTimeout();
      }
    }, 50);

    return () => clearInterval(timer);
  }, [deadline, isResolving]);

  const handleTimeout = () => {
    if (isResolving) return;
    const finalElapsed = Math.round(
      Math.max(0, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTimeRef.current)
    );
    setElapsedMs(finalElapsed);
    setIsResolving(true);
    setAnswerStatus('wrong');
    setShowWrongFlash(true);
    sound.playWrong();
    setTimeout(() => {
      onAnswer('A', true, finalElapsed);
    }, 550);
  };

  const handleSelectOption = (optId: 'A' | 'B' | 'C' | 'D') => {
    if (isResolving) return;
    const finalElapsed = Math.round(
      Math.max(0, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTimeRef.current)
    );
    setElapsedMs(finalElapsed);
    setIsResolving(true);
    setSelectedOpt(optId);

    const isCorrect = optId === correctOptionId;
    if (isCorrect) {
      sound.playClick();
      setAnswerStatus('correct');
      setScreenShaking(true);
      setTimeout(() => setScreenShaking(false), 140);

      confetti({
        particleCount: 50,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#F59E0B', '#10B981', '#38BDF8', '#FCD34D', '#A855F7'],
        disableForReducedMotion: true,
      });

      if (isBoss) {
        setBossState('defeated');
        sound.playBossDefeat();
        setTimeout(() => {
          onAnswer(optId, false, finalElapsed);
        }, 1100);
      } else {
        setTimeout(() => {
          onAnswer(optId, false, finalElapsed);
        }, 450);
      }
    } else {
      sound.playWrong();
      setAnswerStatus('wrong');
      setShowWrongFlash(true);
      setScreenShaking(true);
      setTimeout(() => setScreenShaking(false), 140);
      setTimeout(() => {
        onAnswer(optId, false, finalElapsed);
      }, 600);
    }
  };

  // Add 10 seconds via Hourglass
  const handleUseHourglass = () => {
    if (hourglassCount <= 0 || isResolving) return;
    sound.playBuyItem();
    onUseItem('time_hourglass');
    setDeadline((prev) => prev + 10000);
    setRemainingMs((prev) => prev + 10000);
    initialTotalSecondsRef.current += 10;
    lastTickSecondRef.current = null;
  };

  // Activate Heart Shield
  const handleUseShield = () => {
    if (shieldCount <= 0 || hasShieldActive || isResolving) return;
    sound.playBuyItem();
    onUseItem('heart_shield');
    setHasShieldActive(true);
  };

  // Skip question via Pass Token
  const handleUseSkipToken = () => {
    if (skipCount <= 0 || isResolving || isParallelWorld) return;
    sound.playBuyItem();
    setIsResolving(true);
    onSkipQuestion();
  };

  const smoothTimerRatio = Math.min(
    1,
    Math.max(0, remainingMs / Math.max(1000, initialTotalSecondsRef.current * 1000))
  );
  const isCriticalTime = !isResolving && secondsLeft <= 5 && secondsLeft > 0;
  const isLowTime = !isResolving && secondsLeft <= 8 && secondsLeft > 5;
  const resolvedBattleLog = battleLog ?? character.records?.battleLog ?? [];

  return (
    <ModalBackdrop
      className={`fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto ${
        screenShaking ? 'animate-shake' : ''
      }`}
    >
      {/* Chapter Background Behind Question */}
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          className="fixed inset-0 w-full h-full object-cover pointer-events-none scale-105 transition-all"
          style={{
            opacity: 0.9,
            filter: 'contrast(1.15) brightness(1.12) saturate(1.15)',
          }}
        />
      )}
      <div className="fixed inset-0 bg-slate-950/45 dawn:bg-stone-900/35 backdrop-blur-xs pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(15,23,42,0.7)_100%)] dawn:bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(45,28,12,0.45)_100%)] pointer-events-none" />

      {/* Wrong Answer Red Vignette Flash & Ash Particles */}
      {showWrongFlash && (
        <div className="fixed inset-0 pointer-events-none z-50 animate-vignette-flash bg-[radial-gradient(circle_at_center,transparent_40%,rgba(220,38,38,0.75)_100%)]">
          <div className="absolute top-1/4 left-1/3 w-3 h-3 rounded-full bg-slate-400 opacity-60 animate-ash-1" />
          <div className="absolute top-1/3 left-1/2 w-4 h-4 rounded-full bg-slate-300 opacity-50 animate-ash-2" />
          <div className="absolute top-1/4 right-1/3 w-2.5 h-2.5 rounded-full bg-red-400 opacity-70 animate-ash-3" />
        </div>
      )}

      <ModalSpringDialog className="max-w-4xl w-full bg-[#1C293B]/95 dawn:bg-[#fffaf0]/97 backdrop-blur-md border border-purple-500/40 dawn:border-amber-400/80 rounded-3xl p-4 sm:p-7 shadow-2xl dawn:shadow-amber-950/20 my-auto max-h-[96vh] overflow-y-auto relative z-10">
        {/* Top Header Row */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700/60 dawn:border-amber-200/90 flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            {isBoss ? (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 dawn:bg-amber-100 border border-amber-400 dawn:border-amber-500 text-amber-300 dawn:text-amber-900 font-bold text-xs uppercase tracking-wider">
                <Crown className="w-4 h-4 text-amber-400 dawn:text-amber-600" />
                BOSS: {bossName || 'Realm Guardian'}
              </span>
            ) : isParallelWorld ? (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 dawn:bg-rose-100 border border-red-400 dawn:border-rose-400 text-red-300 dawn:text-rose-900 font-bold text-xs uppercase tracking-wider">
                <AlertCircle className="w-4 h-4 text-red-400 dawn:text-rose-600" />
                PARALLEL WORLD
              </span>
            ) : (
              <span className="text-xs px-3 py-1 rounded-full bg-purple-500/20 dawn:bg-purple-100 border border-purple-400 dawn:border-purple-400 text-purple-300 dawn:text-purple-900 font-bold uppercase tracking-wider">
                {stageTitle}
              </span>
            )}

            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 dawn:bg-[#f3e7d3] text-slate-300 dawn:text-stone-800 border border-transparent dawn:border-amber-300/70 font-medium">
              {cardType === 'light' ? 'Light Card (2 choices)' : 'Dark Card (4 choices)'}
            </span>

            <span
              className={`text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1 border ${
                isChallenge
                  ? 'bg-amber-500/20 dawn:bg-amber-100 border-amber-400/60 dawn:border-amber-400 text-amber-300 dawn:text-amber-900'
                  : 'bg-teal-500/20 dawn:bg-teal-100 border-teal-400/40 dawn:border-teal-400 text-teal-300 dawn:text-teal-900'
              }`}
            >
              {isChallenge && <Flame className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />}
              {isChallenge ? 'CHALLENGE · 2x REWARDS' : 'NORMAL · 1x'}
            </span>

            {talentBonuses.totalSpentPoints > 0 && !isParallelWorld && (
              <span
                className="text-[11px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5 border bg-purple-500/15 dawn:bg-purple-100 border-purple-400/45 dawn:border-purple-400 text-purple-200 dawn:text-purple-900"
                title="Active Hero Talent Tree Buffs"
              >
                <Zap className="w-3 h-3 text-amber-400 dawn:text-amber-600" />
                <span>
                  {[
                    talentBonuses.bonusTimerSeconds > 0 ? `+${talentBonuses.bonusTimerSeconds}s` : null,
                    talentBonuses.expMultiplierBonus > 0
                      ? `+${Math.round(talentBonuses.expMultiplierBonus * 100)}% EXP`
                      : null,
                    activeCritPct > 0 ? `${activeCritPct}% Crit` : null,
                    talentBonuses.aegisWardChance > 0
                      ? `${Math.round(talentBonuses.aegisWardChance * 100)}% Ward`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
            )}
          </div>

          {/* Speedrun Live Stopwatch + Countdown Timer Display */}
          <div className="flex items-center gap-2 flex-wrap">
            {speedrunMode && !isParallelWorld && (() => {
              const liveTier = getLiveSpeedrunTier(elapsedMs, modeMultiplier, isReplayStage);
              const tierStyle =
                liveTier.tier === 'lightning'
                  ? 'bg-cyan-950/85 dawn:bg-cyan-100 border-cyan-400/80 dawn:border-cyan-500 text-cyan-200 dawn:text-cyan-900 shadow-[0_0_14px_rgba(34,211,238,0.35)]'
                  : liveTier.tier === 'swift'
                  ? 'bg-emerald-950/85 dawn:bg-emerald-100 border-emerald-400/70 dawn:border-emerald-500 text-emerald-200 dawn:text-emerald-900'
                  : liveTier.tier === 'rapid'
                  ? 'bg-amber-950/80 dawn:bg-amber-100 border-amber-400/70 dawn:border-amber-500 text-amber-200 dawn:text-amber-900'
                  : 'bg-slate-900 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-800';

              return (
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-colors ${tierStyle}`}
                  title="Speedrun Timer: Clear faster for bonus Gold!"
                >
                  <Timer className="w-3.5 h-3.5 shrink-0" />
                  <span className="tabular-nums text-sm font-black">
                    {formatSpeedrunTime(elapsedMs)}
                  </span>
                  {liveTier.bonusGold > 0 && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-slate-950/80 dawn:bg-amber-200/90 border border-white/15 dawn:border-amber-400 text-[10px] font-black text-amber-300 dawn:text-amber-950">
                      <Zap className="w-2.5 h-2.5 fill-amber-400 text-amber-400 dawn:fill-amber-600 dawn:text-amber-700" />
                      {liveTier.rank} +{liveTier.bonusGold}G
                    </span>
                  )}
                </div>
              );
            })()}

            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-bold text-sm shadow-inner transition-all ${
                isCriticalTime
                  ? 'bg-gradient-to-r from-red-950/95 via-rose-950/90 to-orange-950/90 dawn:from-rose-100 dawn:via-red-100 dawn:to-orange-100 border-red-500 text-red-200 dawn:text-rose-900 shadow-[0_0_18px_rgba(239,68,68,0.55)] animate-pulse'
                  : isLowTime
                  ? 'bg-amber-950/80 dawn:bg-amber-100 border-amber-400/80 dawn:border-amber-500 text-amber-200 dawn:text-amber-900'
                  : 'bg-slate-900 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300 text-slate-100 dawn:text-stone-900'
              }`}
            >
              {isCriticalTime ? (
                <Flame className="w-4 h-4 text-orange-400 dawn:text-rose-600 animate-bounce" />
              ) : (
                <Clock
                  className={`w-4 h-4 ${
                    isLowTime
                      ? 'text-amber-400 dawn:text-amber-600'
                      : 'text-teal-400 dawn:text-teal-700'
                  }`}
                />
              )}
              <span className="tabular-nums text-base font-black">{secondsLeft}s</span>
            </div>
          </div>
        </div>

        {/* Energetic Pulsing Countdown Progress Bar with Glowing Particle Embers */}
        <div className="relative mb-5 pt-0.5 overflow-visible">
          {isCriticalTime && (
            <div className="flex items-center justify-end gap-1 mb-1 text-[10px] font-black uppercase tracking-widest text-orange-300 dawn:text-rose-700 animate-pulse">
              <Flame className="w-3 h-3 text-amber-400 dawn:text-rose-600 fill-orange-500" />
              <span>Time Running Low — Strike Now!</span>
            </div>
          )}

          <div
            className={`relative w-full h-3 rounded-full bg-slate-900/95 dawn:bg-amber-100/95 border transition-colors ${
              isCriticalTime
                ? 'border-red-500/85 dawn:border-rose-500 animate-timer-urgent-pulse'
                : isLowTime
                ? 'border-amber-400/75 dawn:border-amber-500 animate-timer-warn-pulse'
                : 'border-slate-800 dawn:border-amber-300/80'
            }`}
          >
            {/* Clipped Gradient Bar Fill + Racing Energy Shimmer */}
            <div className="absolute inset-0 rounded-full overflow-hidden">
              <div
                className={`h-full relative rounded-full transition-[width] duration-75 linear ${
                  isCriticalTime
                    ? 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-300'
                    : isLowTime
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500'
                    : isChallenge
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500'
                    : 'bg-gradient-to-r from-teal-500 via-purple-500 to-indigo-500'
                }`}
                style={{ width: `${smoothTimerRatio * 100}%` }}
              >
                {/* Racing energy shimmer overlay when time is low */}
                {(isCriticalTime || isLowTime) && (
                  <div
                    className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent pointer-events-none ${
                      isCriticalTime ? 'animate-timer-shimmer-rush' : 'animate-shimmer'
                    }`}
                  />
                )}
              </div>
            </div>

            {/* Leading Ember Tip & Glowing Particle Embers Riding the Shrinking Edge */}
            {(isCriticalTime || isLowTime) && smoothTimerRatio > 0.015 && (
              <div
                className="absolute top-1/2 pointer-events-none z-20"
                style={{ left: `${smoothTimerRatio * 100}%` }}
                aria-hidden="true"
              >
                {/* White-hot ember core flare */}
                <span
                  className={`absolute top-0 left-0 rounded-full animate-timer-edge-flare ${
                    isCriticalTime
                      ? 'w-4 h-4 bg-amber-100 shadow-[0_0_12px_3px_#facc15,0_0_24px_6px_#ef4444]'
                      : 'w-2.5 h-2.5 bg-amber-200 shadow-[0_0_10px_2px_#f59e0b]'
                  }`}
                />

                {/* Rising glowing particle embers */}
                <span
                  className={`absolute -top-1 -left-0.5 rounded-full bg-amber-200 shadow-[0_0_8px_2px_#fb923c] animate-timer-ember-1 ${
                    isCriticalTime ? 'w-2 h-2' : 'w-1.5 h-1.5 opacity-80'
                  }`}
                />
                <span
                  className={`absolute -top-0.5 left-0.5 rounded-full bg-orange-400 shadow-[0_0_8px_2px_#ef4444] animate-timer-ember-2 ${
                    isCriticalTime ? 'w-1.5 h-1.5' : 'w-1 h-1 opacity-75'
                  }`}
                />
                <span
                  className={`absolute top-0 left-0 rounded-full bg-yellow-300 shadow-[0_0_7px_2px_#f59e0b] animate-timer-ember-3 ${
                    isCriticalTime ? 'w-1.5 h-1.5' : 'w-1 h-1 opacity-70'
                  }`}
                />

                {/* Intensified burst of additional embers at <= 5s */}
                {isCriticalTime && (
                  <>
                    <span className="absolute -top-1 -left-2 w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_10px_2px_#ef4444] animate-timer-ember-4" />
                    <span className="absolute -top-0.5 -left-1 w-2 h-2 rounded-full bg-yellow-200 shadow-[0_0_10px_3px_#f59e0b] animate-timer-ember-5" />
                    <span className="absolute top-0.5 left-0 w-1.5 h-1.5 rounded-full bg-orange-300 shadow-[0_0_8px_2px_#f97316] animate-timer-ember-6" />
                    <span className="absolute -top-1 left-1 w-1 h-1 rounded-full bg-white shadow-[0_0_9px_2px_#fbbf24] animate-timer-ember-7" />
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* HERO COMBATANT PRESENCE & BOSS SHOWCASE */}
        {isBoss ? (
          <div
            className={`p-4 sm:p-5 rounded-2xl border mb-5 flex flex-col md:flex-row items-center gap-4 md:gap-5 transition-all duration-500 relative overflow-visible ${
              bossState === 'defeated'
                ? 'bg-gradient-to-r from-amber-950/90 via-yellow-950/80 to-purple-950/90 dawn:from-amber-100 dawn:via-yellow-50 dawn:to-purple-100 border-amber-400 shadow-2xl shadow-amber-500/40'
                : bossState === 'intro'
                ? 'bg-gradient-to-r from-purple-950/90 via-red-950/80 to-slate-950/90 dawn:from-purple-100 dawn:via-rose-50 dawn:to-amber-100 border-amber-500/70 shadow-2xl shadow-purple-900/50 dawn:shadow-amber-900/15'
                : 'bg-slate-950/80 dawn:bg-[#faf2e4] border-amber-500/40 dawn:border-amber-400/80 shadow-xl dawn:shadow-amber-950/10'
            }`}
          >
            {/* Hero Medallion with Arcane Runes & Particle Trails */}
            <div className="w-full md:w-auto md:min-w-[230px] relative z-10 pl-1">
              <HeroPortraitArcaneFrame
                heroClass={character.profile.heroClass}
                heroName={character.profile.name}
                level={character.stats.level}
                hp={character.stats.hp}
                maxHp={character.stats.maxHp}
                hasShieldActive={hasShieldActive}
                answerStatus={answerStatus}
                streak={character.records?.currentStreak || 0}
                compact
              />
            </div>

            {/* Center Arcane Duel Divider */}
            <div className="flex md:flex-col items-center justify-center gap-1.5 shrink-0 px-1">
              <div className="h-px w-8 md:w-px md:h-5 bg-gradient-to-r md:bg-gradient-to-b from-transparent via-amber-400/60 to-transparent" />
              <span className="text-[11px] font-black font-rpg tracking-widest text-amber-300/90 dawn:text-amber-700">
                VS
              </span>
              <div className="h-px w-8 md:w-px md:h-5 bg-gradient-to-r md:bg-gradient-to-b from-transparent via-amber-400/60 to-transparent" />
            </div>

            {/* Boss Side */}
            <div className="flex-1 flex flex-col sm:flex-row items-center gap-4 min-w-0 relative">
              <div className="relative shrink-0">
                <div className="absolute -inset-2.5 rounded-full border border-amber-400/35 border-dashed animate-rune-spin pointer-events-none" />
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-xl relative bg-slate-900 ${
                    bossState === 'idle'
                      ? 'animate-idle-breathe shadow-amber-500/30'
                      : bossState === 'intro'
                      ? 'animate-pulse ring-4 ring-amber-400'
                      : 'animate-boss-dissolve ring-4 ring-yellow-300'
                  }`}
                >
                  {bossImage ? (
                    <img
                      src={bossImage}
                      alt={bossName || 'Boss'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-900 text-amber-400">
                      <Crown className="w-9 h-9" />
                    </div>
                  )}
                </div>

                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-950 dawn:bg-amber-100 border border-amber-400 dawn:border-amber-500 text-amber-300 dawn:text-amber-900 shadow whitespace-nowrap">
                  {bossState === 'intro' && 'Summoned'}
                  {bossState === 'idle' && 'In Battle'}
                  {bossState === 'defeated' && 'Defeated!'}
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left z-10 min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-0.5">
                  <Crown className="w-4 h-4 text-amber-400 dawn:text-amber-600 shrink-0" />
                  <h4 className="text-base font-bold font-rpg text-amber-200 dawn:text-amber-900 truncate">
                    {bossName || 'Realm Boss'}
                  </h4>
                </div>
                <p className="text-xs text-amber-300/80 dawn:text-purple-800 font-medium mb-1">
                  {bossTitle || 'Master of Knowledge'}
                </p>
                <p className="text-[11px] text-slate-300 dawn:text-stone-700 leading-snug">
                  {bossState === 'intro' &&
                    'Overwhelming pressure! The Boss emerges from the dimensional rift!'}
                  {bossState === 'idle' &&
                    'Shielded by an ancient mathematical barrier. Answer accurately to shatter the seal!'}
                  {bossState === 'defeated' &&
                    'The Boss dissolves into radiant sparks of light! The realm is liberated!'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-950/65 dawn:bg-[#faf2e4] border border-purple-500/25 dawn:border-amber-300/80 mb-5 flex flex-col sm:flex-row sm:items-center gap-4 relative overflow-visible">
            <div className="shrink-0 pl-1">
              <HeroPortraitArcaneFrame
                heroClass={character.profile.heroClass}
                heroName={character.profile.name}
                level={character.stats.level}
                hp={character.stats.hp}
                maxHp={character.stats.maxHp}
                hasShieldActive={hasShieldActive}
                answerStatus={answerStatus}
                streak={character.records?.currentStreak || 0}
              />
            </div>

            {variant.storyContext && (
              <div className="sm:border-l sm:border-purple-500/20 dawn:sm:border-amber-300/80 sm:pl-4 flex-1 text-xs sm:text-sm text-purple-200/90 dawn:text-stone-700 italic leading-relaxed flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-purple-400 dawn:text-purple-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-purple-300 dawn:text-purple-800 not-italic block mb-0.5 text-[11px]">
                    Stage Chronicle
                  </span>
                  &ldquo;{variant.storyContext}&rdquo;
                </div>
              </div>
            )}
          </div>
        )}

        {/* Boss Stage Story Context (shown compactly when both Boss and Chronicle exist) */}
        {isBoss && variant.storyContext && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-purple-950/40 dawn:bg-purple-50/90 border border-purple-500/20 dawn:border-purple-300 text-xs sm:text-sm text-purple-200/90 dawn:text-stone-700 italic leading-relaxed mb-5 flex items-start gap-2.5">
            <BookOpen className="w-4 h-4 text-purple-400 dawn:text-purple-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-purple-300 dawn:text-purple-800 not-italic block mb-0.5 text-xs">
                Stage Chronicle:
              </span>
              &ldquo;{variant.storyContext}&rdquo;
            </div>
          </div>
        )}

        {/* Question Frame with Magical Floating Particle Trails & Arcane Runes */}
        <div key={variant.variantId} className="relative mb-5 animate-question-card-zoom-in">
          <QuestionCardArcaneAura
            cardType={cardType}
            isBoss={isBoss}
            isParallelWorld={isParallelWorld}
            answerStatus={answerStatus}
          />
          <div
            className={`relative z-10 overflow-hidden p-5 sm:p-7 rounded-2xl bg-slate-950/92 dawn:bg-[#f7ecda] border shadow-inner text-center transition-colors duration-300 ${
              answerStatus === 'correct'
                ? 'border-emerald-400/70 dawn:border-emerald-500'
                : answerStatus === 'wrong'
                ? 'border-red-500/70 dawn:border-rose-500'
                : isParallelWorld
                ? 'border-rose-500/45 dawn:border-rose-400'
                : isBoss || cardType === 'light'
                ? 'border-amber-400/40 dawn:border-amber-500/70'
                : 'border-purple-400/40 dawn:border-purple-400/70'
            }`}
          >
            {/* Subtle entrance shimmer sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/10 dawn:via-amber-200/45 to-transparent animate-question-card-sheen"
            />
            <div className="relative z-10 animate-question-content-reveal">
              {variant.isVocabQuestion ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {variant.vocabPos && (
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 dawn:bg-cyan-100 border border-cyan-400/40 dawn:border-cyan-400 text-cyan-300 dawn:text-cyan-900 text-xs font-bold uppercase">
                        {variant.vocabPos}
                      </span>
                    )}
                    {variant.vocabLetterCount && (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 dawn:bg-[#fffaf0] border border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-700 text-xs font-mono font-semibold">
                        {variant.vocabLetterCount} letters
                      </span>
                    )}
                  </div>

                  {isChallenge && !revealChallengeText && !isResolving ? (
                    <div className="py-3 space-y-3">
                      <p className="text-sm text-amber-300 dawn:text-amber-800 font-bold uppercase tracking-wider">
                        Challenge Listening Clue — Listen carefully &amp; choose the matching English math term!
                      </p>
                      <div className="flex items-center justify-center gap-2.5 flex-wrap">
                        <button
                          type="button"
                          onClick={speakVocabClue}
                          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer active:scale-95"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>Replay Audio Clue</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRevealChallengeText(true)}
                          className="px-3.5 py-2.5 rounded-xl bg-slate-800 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-amber-50 border border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-800 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Show Text Clue</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs uppercase tracking-wider font-bold text-slate-400 dawn:text-stone-600">
                        Which English mathematical term matches this definition?
                      </p>
                      <div className="text-lg sm:text-xl md:text-2xl text-white dawn:text-stone-900 font-semibold leading-relaxed">
                        &ldquo;<LatexRenderer content={variant.vocabDefinition || variant.questionLatex} />&rdquo;
                      </div>
                      {hasSpeechSupport && (
                        <button
                          type="button"
                          onClick={speakVocabClue}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-cyan-50 border border-slate-700 dawn:border-cyan-400 text-cyan-300 dawn:text-cyan-800 text-xs font-semibold cursor-pointer transition-all"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen to Clue</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-base sm:text-lg md:text-xl text-white dawn:text-stone-900 font-medium leading-relaxed overflow-x-auto py-2">
                  <LatexRenderer content={variant.questionLatex} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Active Items Support Bar (During Quiz) */}
        {!isParallelWorld && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 dawn:bg-[#f3e7d3]/85 border border-slate-800/80 dawn:border-amber-300/75 mb-5 flex-wrap gap-2 text-xs">
            <span className="text-slate-400 dawn:text-stone-700 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
              Support Items:
            </span>

            <div className="flex items-center gap-2">
              {/* Hourglass */}
              <button
                disabled={hourglassCount <= 0 || isResolving}
                onClick={handleUseHourglass}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all ${
                  hourglassCount > 0 && !isResolving
                    ? 'bg-slate-800 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-teal-50 border-teal-500/40 dawn:border-teal-400 text-teal-300 dawn:text-teal-800 cursor-pointer'
                    : 'bg-slate-900 dawn:bg-[#e8dcc8] border-slate-800 dawn:border-amber-300/60 text-slate-600 dawn:text-stone-500 cursor-not-allowed'
                }`}
                title="Hourglass of Stasis: Add +10 seconds to this question"
              >
                <Hourglass className="w-3.5 h-3.5 text-teal-400 dawn:text-teal-700" />
                <span>+10s ({hourglassCount})</span>
              </button>

              {/* Heart Shield */}
              <button
                disabled={shieldCount <= 0 || hasShieldActive || isResolving}
                onClick={handleUseShield}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all ${
                  hasShieldActive
                    ? 'bg-blue-900/40 dawn:bg-blue-100 border-blue-400 dawn:border-blue-500 text-blue-300 dawn:text-blue-900 font-bold'
                    : shieldCount > 0 && !isResolving
                    ? 'bg-slate-800 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-blue-50 border-blue-500/40 dawn:border-blue-400 text-blue-300 dawn:text-blue-800 cursor-pointer'
                    : 'bg-slate-900 dawn:bg-[#e8dcc8] border-slate-800 dawn:border-amber-300/60 text-slate-600 dawn:text-stone-500 cursor-not-allowed'
                }`}
                title="Heartguard Talisman: Protects HP and prevents Parallel World entry if wrong"
              >
                <Shield className="w-3.5 h-3.5 text-blue-400 dawn:text-blue-700" />
                <span>{hasShieldActive ? 'Shield Active' : `Shield (${shieldCount})`}</span>
              </button>

              {/* Skip Token */}
              <button
                disabled={skipCount <= 0 || isResolving}
                onClick={handleUseSkipToken}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all ${
                  skipCount > 0 && !isResolving
                    ? 'bg-slate-800 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-amber-50 border-amber-500/40 dawn:border-amber-400 text-amber-300 dawn:text-amber-800 cursor-pointer'
                    : 'bg-slate-900 dawn:bg-[#e8dcc8] border-slate-800 dawn:border-amber-300/60 text-slate-600 dawn:text-stone-500 cursor-not-allowed'
                }`}
                title="Stage Pass Token: Safely skip this question"
              >
                <Scroll className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-700" />
                <span>Skip ({skipCount})</span>
              </button>
            </div>
          </div>
        )}

        {/* Options Grid with Golden / Red Flash */}
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
          {options.map((opt) => {
            const isSelected = selectedOpt === opt.optionId;
            const isCorrect = opt.optionId === correctOptionId;

            let buttonStyle =
              'bg-slate-900/80 dawn:bg-[#fffaf0] hover:bg-slate-800 dawn:hover:bg-amber-50/90 border-slate-700/80 dawn:border-amber-300/90 hover:border-purple-400/80 dawn:hover:border-purple-500 text-slate-100 dawn:text-stone-900 hover:shadow-md';
            if (isSelected) {
              if (answerStatus === 'correct') {
                buttonStyle =
                  'bg-amber-950/90 dawn:bg-amber-100 border-amber-400 dawn:border-amber-500 ring-4 ring-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.9)] text-white dawn:text-stone-950 animate-shimmer scale-[1.02]';
              } else if (answerStatus === 'wrong') {
                buttonStyle =
                  'bg-red-950/90 dawn:bg-rose-100 border-red-500 ring-4 ring-red-500/70 shadow-[0_0_25px_rgba(239,68,68,0.8)] text-white dawn:text-rose-950';
              } else {
                buttonStyle = 'bg-purple-900/60 dawn:bg-purple-100 border-purple-400 dawn:border-purple-500 shadow-lg text-white dawn:text-purple-950';
              }
            } else if (isResolving && answerStatus === 'wrong' && isCorrect) {
              buttonStyle = 'bg-emerald-950/60 dawn:bg-emerald-100 border-emerald-400 dawn:border-emerald-500 text-emerald-200 dawn:text-emerald-900';
            }

            return (
              <button
                key={opt.optionId}
                disabled={isResolving}
                onClick={() => handleSelectOption(opt.optionId)}
                className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all duration-200 flex items-center gap-3.5 cursor-pointer active:scale-98 relative overflow-hidden ${buttonStyle}`}
              >
                <span
                  className={`w-8 h-8 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 border transition-all ${
                    isSelected && answerStatus === 'correct'
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : isSelected && answerStatus === 'wrong'
                      ? 'bg-red-600 text-white border-red-400'
                      : 'bg-purple-950 dawn:bg-purple-100 border-purple-500/40 dawn:border-purple-400 text-purple-300 dawn:text-purple-800'
                  }`}
                >
                  {opt.optionId}
                </span>

                <div className="text-sm sm:text-base font-medium overflow-x-auto py-1">
                  <LatexRenderer
                    content={opt.latex}
                    className={variant.isVocabQuestion ? 'font-semibold tracking-wide' : ''}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Resolving indicator */}
        {isResolving && (
          <div className="mt-4 text-center text-xs text-purple-400 dawn:text-purple-800 animate-pulse font-semibold flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
            <span>Sealing battle outcome...</span>
          </div>
        )}

        {/* Collapsible Battle Log (Recent History, Calculations & Critical Strike Multipliers) */}
        <BattleLogPanel
          entries={resolvedBattleLog}
          cardType={cardType}
          gameMode={gameMode}
          currentStreak={character.records?.currentStreak || 0}
          isBoss={isBoss}
          speedrunMode={speedrunMode}
        />
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
