/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Heart,
  Sparkles,
  Coins,
  Feather,
  ArrowRight,
  ShieldCheck,
  Zap,
  Flame,
  Timer,
  Trophy,
} from 'lucide-react';
import { GameMode } from '../types/game';
import { SpeedrunEvaluation, formatSpeedrunTime } from '../data/speedrun';
import { sound } from '../utils/sound';
import {
  triggerRewardParticles,
  triggerExpParticles,
  triggerGoldParticles,
} from '../utils/particles';
import { AnimatedCounter } from './AnimatedCounter';

export type ResultType =
  | 'correct'
  | 'wrong'
  | 'timeout'
  | 'skipped'
  | 'shield_saved'
  | 'parallel_correct'
  | 'parallel_wrong';

export interface TalentResultHighlights {
  critMultiplier?: number;
  expBonusPct?: number;
  goldBonusPct?: number;
  aegisBlocked?: boolean;
  streakHealed?: boolean;
}

interface ResultModalProps {
  type: ResultType;
  expGained: number;
  goldGained: number;
  hpLost: number;
  gameMode: GameMode;
  speedrunResult?: SpeedrunEvaluation | null;
  talentHighlights?: TalentResultHighlights | null;
  canUseSecondChance: boolean;
  onUseSecondChance: () => void;
  onContinue: () => void;
  isGameOver: boolean;
  bgImage?: string;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  type,
  expGained,
  goldGained,
  hpLost,
  gameMode,
  speedrunResult,
  talentHighlights,
  canUseSecondChance,
  onUseSecondChance,
  onContinue,
  isGameOver,
  bgImage,
}) => {
  const isSuccess = type === 'correct' || type === 'parallel_correct';

  useEffect(() => {
    if (isSuccess) {
      sound.playCriticalStrike();
    }
    if (expGained > 0 || goldGained > 0) {
      const timer = setTimeout(() => {
        triggerRewardParticles(expGained, goldGained);
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, expGained, goldGained]);

  return (
    <ModalBackdrop className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden">
      {/* Chapter Background Behind Result */}
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover pointer-events-none scale-105 transition-all"
          style={{
            opacity: 0.9,
            filter: 'contrast(1.15) brightness(1.12) saturate(1.15)',
          }}
        />
      )}
      <div className="absolute inset-0 bg-slate-950/45 dawn:bg-stone-900/35 backdrop-blur-xs pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(15,23,42,0.7)_100%)] dawn:bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(45,28,12,0.45)_100%)] pointer-events-none" />

      <ModalSpringDialog className="max-w-md w-full bg-[#1C293B]/95 dawn:bg-[#fffaf0]/97 backdrop-blur-md border border-purple-500/40 dawn:border-amber-400/80 rounded-3xl p-6 sm:p-8 shadow-2xl dawn:shadow-amber-950/20 text-center relative z-10 overflow-hidden">
        {/* Status Presentation */}
        {isSuccess ? (
          <div className="relative mb-4 flex flex-col items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
              <div className="w-[140%] h-2 bg-gradient-to-r from-transparent via-amber-300 via-cyan-300 to-transparent animate-critical-slash shadow-[0_0_24px_#f59e0b]" />
              <div className="w-[140%] h-1 bg-gradient-to-r from-transparent via-purple-300 via-amber-200 to-transparent animate-critical-cross-slash shadow-[0_0_20px_#a855f7]" />
            </div>

            <div className="absolute w-20 h-20 rounded-full border-2 border-amber-400 animate-critical-ring pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center animate-critical-slam">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500/30 via-red-500/20 to-amber-500/30 dawn:from-amber-100 dawn:via-orange-100 dawn:to-amber-100 border-2 border-amber-400 dawn:border-amber-500 shadow-xl shadow-amber-500/30 text-amber-300 dawn:text-amber-900 font-extrabold text-xs tracking-wider uppercase mb-2">
                <Zap className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 fill-amber-400 dawn:fill-amber-500 animate-pulse" />
                <span>CRITICAL HIT · KNOWLEDGE STRIKE!</span>
                <Zap className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 fill-amber-400 dawn:fill-amber-500 animate-pulse" />
              </div>

              {gameMode === 'challenge' && type === 'correct' && (
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] tracking-wider uppercase mb-2 shadow">
                  <Flame className="w-3 h-3" />
                  <span>2x CHALLENGE BONUS ACTIVE!</span>
                </div>
              )}

              {talentHighlights?.critMultiplier && type === 'correct' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-500 text-white font-black text-[10px] tracking-wider uppercase mb-2 shadow-lg shadow-purple-500/40">
                  <Zap className="w-3 h-3 fill-amber-200 text-amber-200" />
                  <span>TALENT CRITICAL STRIKE · {talentHighlights.critMultiplier.toFixed(2)}x REWARDS!</span>
                </div>
              )}

              {(talentHighlights?.expBonusPct || talentHighlights?.streakHealed) && type === 'correct' && (
                <div className="flex items-center justify-center gap-1.5 flex-wrap mb-2.5">
                  {talentHighlights.expBonusPct && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 dawn:bg-teal-100 border border-cyan-400/50 dawn:border-teal-400 text-cyan-200 dawn:text-teal-900 font-bold text-[10px]">
                      <Sparkles className="w-2.5 h-2.5" />
                      +{talentHighlights.expBonusPct}% Talent EXP
                    </span>
                  )}
                  {talentHighlights.streakHealed && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-400/50 dawn:border-emerald-500 text-emerald-200 dawn:text-emerald-900 font-bold text-[10px]">
                      <Heart className="w-2.5 h-2.5 fill-current" />
                      Immortal Scholar +1 HP
                    </span>
                  )}
                </div>
              )}

              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-amber-500/20 dawn:from-emerald-100 dawn:via-teal-100 dawn:to-amber-100 border-2 border-emerald-400 dawn:border-emerald-500 flex items-center justify-center text-emerald-300 dawn:text-emerald-700 shadow-2xl shadow-emerald-500/40">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div className="absolute -top-1 -right-2 text-amber-300 text-xs pointer-events-none animate-crit-spark-1">
                  ✦
                </div>
                <div className="absolute -bottom-1 -left-2 text-cyan-300 text-xs pointer-events-none animate-crit-spark-2">
                  ★
                </div>
                <div className="absolute top-2 -left-3 text-yellow-300 text-[10px] pointer-events-none animate-crit-spark-3">
                  ✧
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-4 flex justify-center">
            {type === 'shield_saved' ? (
              <div className="w-16 h-16 rounded-2xl bg-blue-500/20 border-2 border-blue-400 flex items-center justify-center text-blue-400 shadow-xl shadow-blue-500/20">
                <ShieldCheck className="w-9 h-9" />
              </div>
            ) : type === 'timeout' ? (
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400 shadow-xl shadow-amber-500/20">
                <Clock className="w-9 h-9" />
              </div>
            ) : type === 'skipped' ? (
              <div className="w-16 h-16 rounded-2xl bg-slate-800 border-2 border-slate-600 flex items-center justify-center text-slate-300 shadow-xl">
                <ArrowRight className="w-9 h-9" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center text-rose-500 shadow-xl shadow-rose-500/20">
                <XCircle className="w-9 h-9" />
              </div>
            )}
          </div>
        )}

        {/* Title */}
        <h3 className="text-2xl font-black font-rpg text-white dawn:text-stone-900 mb-2">
          {type === 'correct'
            ? 'BRILLIANT ANSWER!'
            : type === 'parallel_correct'
            ? 'PARALLEL WORLD PURIFIED!'
            : type === 'shield_saved'
            ? talentHighlights?.aegisBlocked
              ? 'DEFLECTED BY AEGIS WARD!'
              : 'PROTECTED BY HEARTGUARD!'
            : type === 'skipped'
            ? 'STAGE SAFELY SKIPPED'
            : type === 'timeout'
            ? 'TIME EXPIRED!'
            : 'NOT QUITE RIGHT!'}
        </h3>

        {/* Message Notice */}
        <p className="text-xs text-slate-300 dawn:text-stone-700 mb-6 leading-relaxed">
          {type === 'correct'
            ? 'Knowledge energy shattered the seal! Your critical strike cleared the obstacle and claimed the treasure.'
            : type === 'parallel_correct'
            ? 'This previously missed question has been completely purified and removed from the Parallel World!'
            : type === 'shield_saved'
            ? talentHighlights?.aegisBlocked
              ? 'Your Aegis Ward talent passively deflected the backlash! You lost 0 HP, advanced the stage, and avoided the Parallel World.'
              : 'Heartguard Talisman absorbed the backlash! You lost no HP, advanced the stage, and avoided the Parallel World.'
            : type === 'skipped'
            ? 'Your Stage Pass Token opened a safe path forward to the next challenge.'
            : type === 'timeout'
            ? 'The hourglass ran dry (-1 HP). You still advance to the next stage, and this question was sent to the Parallel World for future redemption!'
            : 'That answer missed the mark (-1 HP). You still advance to keep moving, while this question awaits your redemption in the Parallel World!'}
        </p>

        {/* Rewards / Penalties Breakdown */}
        <div className="grid grid-cols-3 gap-2 p-3 sm:p-4 rounded-2xl bg-slate-950/80 dawn:bg-[#f3e7d3]/90 border border-slate-800 dawn:border-amber-300/80 text-center mb-6">
          <div className="p-2 rounded-xl bg-slate-900/60 dawn:bg-[#fffaf0] border border-slate-800/80 dawn:border-amber-200/90">
            <span className="text-[11px] text-slate-400 dawn:text-stone-600 block mb-1">Hero HP</span>
            <div className="flex items-center justify-center gap-1 font-bold text-sm">
              <Heart
                className={`w-3.5 h-3.5 fill-current ${
                  hpLost > 0 ? 'text-rose-500 dawn:text-rose-600' : 'text-emerald-400 dawn:text-emerald-600'
                }`}
              />
              <span className={hpLost > 0 ? 'text-rose-400 dawn:text-rose-700' : 'text-emerald-400 dawn:text-emerald-700'}>
                {hpLost > 0 ? `-${hpLost}` : '0'}
              </span>
            </div>
          </div>

          <div
            onClick={() => {
              if (expGained > 0) {
                sound.playClick();
                triggerExpParticles(0.4, 0.55);
              }
            }}
            title={expGained > 0 ? 'Tap to burst more EXP particles!' : undefined}
            className={`p-2 rounded-xl relative overflow-hidden transition-all ${
              expGained > 0
                ? 'bg-gradient-to-b from-teal-950/70 to-slate-900/80 dawn:from-teal-50 dawn:to-[#fffaf0] border border-teal-500/50 dawn:border-teal-400 shadow-lg shadow-teal-950/40 dawn:shadow-teal-900/10 cursor-pointer hover:border-teal-400 active:scale-95'
                : 'bg-slate-900/60 dawn:bg-[#fffaf0] border border-slate-800/80 dawn:border-amber-200/90'
            }`}
          >
            {expGained > 0 && (
              <>
                <div className="absolute top-1 right-2 text-teal-300 dawn:text-teal-600 text-[9px] pointer-events-none animate-float-particle-1">
                  ✦
                </div>
                <div className="absolute bottom-1 left-2 text-cyan-300 dawn:text-cyan-600 text-[8px] pointer-events-none animate-float-particle-2">
                  ★
                </div>
                <div className="absolute top-2 left-3 text-purple-300 dawn:text-purple-600 text-[7px] pointer-events-none animate-float-particle-3">
                  ✧
                </div>
              </>
            )}
            <span className="text-[11px] text-teal-300/80 dawn:text-teal-800 block mb-1 font-medium">EXP</span>
            <div className="flex items-center justify-center gap-1 font-bold text-sm">
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  expGained > 0 ? 'text-teal-400 dawn:text-teal-600 animate-pulse' : 'text-slate-500 dawn:text-stone-400'
                }`}
              />
              <AnimatedCounter
                target={expGained}
                duration={1000}
                prefix={expGained > 0 ? '+' : ''}
                className={expGained > 0 ? 'text-teal-300 dawn:text-teal-800 font-black' : 'text-slate-400 dawn:text-stone-500'}
                highlightClass="text-teal-200 dawn:text-teal-700 drop-shadow-[0_0_8px_#2dd4bf]"
              />
            </div>
          </div>

          <div
            onClick={() => {
              if (goldGained > 0) {
                sound.playClick();
                triggerGoldParticles(0.6, 0.55);
              }
            }}
            title={goldGained > 0 ? 'Tap to shower more golden sparks!' : undefined}
            className={`p-2 rounded-xl relative overflow-hidden transition-all ${
              goldGained > 0
                ? 'bg-gradient-to-b from-amber-950/70 to-slate-900/80 dawn:from-amber-100/90 dawn:to-[#fffaf0] border border-amber-500/50 dawn:border-amber-400 shadow-lg shadow-amber-950/40 dawn:shadow-amber-900/10 cursor-pointer hover:border-amber-400 active:scale-95'
                : 'bg-slate-900/60 dawn:bg-[#fffaf0] border border-slate-800/80 dawn:border-amber-200/90'
            }`}
          >
            {goldGained > 0 && (
              <>
                <div className="absolute top-1 right-2 text-amber-300 dawn:text-amber-600 text-[9px] pointer-events-none animate-float-particle-1">
                  ●
                </div>
                <div className="absolute bottom-1 left-2 text-yellow-300 dawn:text-amber-500 text-[8px] pointer-events-none animate-float-particle-2">
                  ✦
                </div>
                <div className="absolute top-2 left-2 text-amber-400 dawn:text-amber-600 text-[7px] pointer-events-none animate-float-particle-3">
                  ★
                </div>
              </>
            )}
            <span className="text-[11px] text-amber-300/80 dawn:text-amber-800 block mb-1 font-medium">Gold</span>
            <div className="flex items-center justify-center gap-1 font-bold text-sm">
              <Coins
                className={`w-3.5 h-3.5 ${
                  goldGained > 0 ? 'text-amber-400 dawn:text-amber-600 fill-amber-400/30 animate-bounce' : 'text-slate-500 dawn:text-stone-400'
                }`}
              />
              <AnimatedCounter
                target={goldGained}
                duration={1200}
                prefix={goldGained > 0 ? '+' : ''}
                className={goldGained > 0 ? 'text-amber-300 dawn:text-amber-800 font-black' : 'text-slate-400 dawn:text-stone-500'}
                highlightClass="text-yellow-200 dawn:text-amber-700 drop-shadow-[0_0_8px_#facc15]"
              />
            </div>
          </div>
        </div>

        {/* Speedrun Timer Split & Fast-Clear Bonus Gold Breakdown */}
        {speedrunResult && type === 'correct' && (
          <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/80 via-slate-950/90 to-amber-950/75 dawn:from-cyan-50 dawn:via-[#fffaf0] dawn:to-amber-100/90 border border-cyan-400/50 dawn:border-cyan-400 text-left shadow-lg">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-300 dawn:text-cyan-800">
                <Timer className="w-4 h-4 text-cyan-300 dawn:text-cyan-700" />
                Speedrun Split · {speedrunResult.rank} {speedrunResult.label}
              </span>
              {speedrunResult.isNewBest && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                  <Trophy className="w-3 h-3" />
                  New Best
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-base tabular-nums text-white dawn:text-stone-900">
                  {formatSpeedrunTime(speedrunResult.elapsedMs)}
                </span>
                {speedrunResult.previousBestMs && (
                  <span className="text-[11px] font-mono tabular-nums text-slate-400 dawn:text-stone-600">
                    (Prev: {formatSpeedrunTime(speedrunResult.previousBestMs)})
                  </span>
                )}
              </div>

              {speedrunResult.bonusGold > 0 ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 dawn:bg-amber-200/90 border border-amber-400/50 dawn:border-amber-500 text-amber-200 dawn:text-amber-950 font-mono font-black tabular-nums">
                  <Zap className="w-3.5 h-3.5 text-amber-300 dawn:text-amber-700 fill-amber-300 dawn:fill-amber-600" />
                  +{speedrunResult.bonusGold}G Speed Bonus
                </span>
              ) : (
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 font-medium">
                  Clear under 12s for bonus Gold
                </span>
              )}
            </div>
          </div>
        )}

        {/* Second Chance via Phoenix Feather */}
        {canUseSecondChance && (
          <div className="p-3.5 rounded-xl bg-purple-950/80 dawn:bg-purple-50 border border-purple-500/40 dawn:border-purple-300 mb-4 flex items-center justify-between text-left gap-2">
            <div className="flex items-center gap-2.5">
              <Feather className="w-5 h-5 text-purple-300 dawn:text-purple-700 shrink-0" />
              <div>
                <p className="text-xs font-bold text-white dawn:text-stone-900">Phoenix Feather Ready!</p>
                <p className="text-[10px] text-purple-300 dawn:text-purple-800">
                  Retry this question right now to claim full rewards.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                sound.playClick();
                onUseSecondChance();
              }}
              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer shrink-0"
            >
              Retry Now
            </button>
          </div>
        )}

        {/* Continue Action */}
        <button
          onClick={() => {
            sound.playClick();
            onContinue();
          }}
          className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xl cursor-pointer active:scale-95 ${
            isGameOver
              ? 'bg-rose-700 hover:bg-rose-600 text-white shadow-rose-950/40'
              : isSuccess
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/40'
              : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-950/40'
          }`}
        >
          <span>{isGameOver ? 'CONTINUE (GAME OVER)' : 'CONTINUE JOURNEY →'}</span>
        </button>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
