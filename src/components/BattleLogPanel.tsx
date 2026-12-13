/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BattleLogEntry,
  GameMode,
} from '../types/game';
import { LatexRenderer } from '../utils/katexRenderer';
import { evaluateCriticalStrike } from '../utils/battleLog';
import { formatSpeedrunTime } from '../data/speedrun';
import {
  ChevronDown,
  ChevronUp,
  ScrollText,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  SkipForward,
  Crown,
  Calculator,
  Sparkles,
  Flame,
  Lightbulb,
} from 'lucide-react';
import { sound } from '../utils/sound';

interface BattleLogPanelProps {
  entries: BattleLogEntry[];
  cardType: 'light' | 'dark';
  gameMode: GameMode;
  currentStreak: number;
  isBoss: boolean;
  speedrunMode: boolean;
}

export const BattleLogPanel: React.FC<BattleLogPanelProps> = ({
  entries,
  cardType,
  gameMode,
  currentStreak,
  isBoss,
  speedrunMode,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Live preview of the current encounter's projected Critical Strike multiplier (assuming next answer is correct)
  const projectedStrike = evaluateCriticalStrike({
    cardType,
    gameMode,
    streak: currentStreak + 1,
    isBoss,
    hasSpeedBonus: speedrunMode,
  });

  const latestEntry = entries[0];

  const handleToggle = () => {
    sound.playClick();
    setIsOpen((prev) => !prev);
  };

  const getOutcomeBadge = (entry: BattleLogEntry) => {
    switch (entry.outcome) {
      case 'correct':
        return {
          label: 'CRIT HIT',
          icon: <CheckCircle2 className="w-3.5 h-3.5" />,
          classes:
            'bg-emerald-500/20 dawn:bg-emerald-100 border-emerald-400/50 dawn:border-emerald-400 text-emerald-300 dawn:text-emerald-900',
        };
      case 'parallel_correct':
        return {
          label: 'RIFT SEALED',
          icon: <Sparkles className="w-3.5 h-3.5" />,
          classes:
            'bg-cyan-500/20 dawn:bg-cyan-100 border-cyan-400/50 dawn:border-cyan-400 text-cyan-300 dawn:text-cyan-900',
        };
      case 'shield_saved':
        return {
          label: 'SHIELDED',
          icon: <ShieldCheck className="w-3.5 h-3.5" />,
          classes:
            'bg-blue-500/20 dawn:bg-blue-100 border-blue-400/50 dawn:border-blue-400 text-blue-300 dawn:text-blue-900',
        };
      case 'timeout':
        return {
          label: 'TIMEOUT',
          icon: <Clock className="w-3.5 h-3.5" />,
          classes:
            'bg-amber-500/20 dawn:bg-amber-100 border-amber-400/50 dawn:border-amber-400 text-amber-300 dawn:text-amber-900',
        };
      case 'skipped':
        return {
          label: 'SKIPPED',
          icon: <SkipForward className="w-3.5 h-3.5" />,
          classes:
            'bg-slate-700/60 dawn:bg-stone-200 border-slate-500/50 dawn:border-stone-400 text-slate-300 dawn:text-stone-800',
        };
      default:
        return {
          label: entry.outcome === 'parallel_wrong' ? 'RIFT HIT' : 'MISSED',
          icon: <XCircle className="w-3.5 h-3.5" />,
          classes:
            'bg-rose-500/20 dawn:bg-rose-100 border-rose-400/50 dawn:border-rose-400 text-rose-300 dawn:text-rose-900',
        };
    }
  };

  return (
    <div className="mt-5 rounded-2xl border border-purple-500/30 dawn:border-amber-300/90 bg-slate-950/75 dawn:bg-[#faf1e1]/95 overflow-hidden shadow-inner transition-colors">
      {/* Collapsible Header Bar */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="w-full px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-900/70 dawn:hover:bg-amber-100/70 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <div className="w-7 h-7 rounded-lg bg-purple-500/20 dawn:bg-purple-100 border border-purple-400/40 dawn:border-purple-300 flex items-center justify-center text-purple-300 dawn:text-purple-800 shrink-0">
            <ScrollText className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-bold font-rpg text-slate-100 dawn:text-stone-900 tracking-wide">
            Battle Log
          </span>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 dawn:bg-amber-100 border border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-800 tabular-nums">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </span>

          {latestEntry && !isOpen && (
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-slate-400 dawn:text-stone-700 truncate max-w-[260px]">
              <span>· Last:</span>
              <span className="font-semibold text-slate-200 dawn:text-stone-900">
                {latestEntry.stageTitle}
              </span>
              {latestEntry.critMultiplier > 0 && (
                <span className="inline-flex items-center gap-0.5 text-amber-300 dawn:text-amber-800 font-bold">
                  <Zap className="w-3 h-3 fill-amber-400 text-amber-400 dawn:fill-amber-600 dawn:text-amber-700" />
                  {latestEntry.critMultiplier.toFixed(2)}x
                </span>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Live Projected Crit Multiplier Chip */}
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-500/15 dawn:from-amber-100 dawn:to-orange-100 border border-amber-400/50 dawn:border-amber-400 text-[11px] font-black text-amber-300 dawn:text-amber-900 tabular-nums"
            title={`Projected Critical Strike Formula: ${projectedStrike.formula}`}
          >
            <Zap className="w-3 h-3 fill-amber-400 text-amber-400 dawn:fill-amber-600 dawn:text-amber-700" />
            <span>Next Crit: {projectedStrike.critMultiplier.toFixed(2)}x</span>
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-300 dawn:text-purple-800">
            <span className="hidden sm:inline">{isOpen ? 'Hide' : 'History'}</span>
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
      </button>

      {/* Expandable Content */}
      {isOpen && (
        <div className="border-t border-slate-800/80 dawn:border-amber-200/90 px-3.5 sm:px-4 py-3.5 space-y-3 bg-slate-950/60 dawn:bg-[#fffaf0]/80">
          {/* Active Encounter Multiplier Formula Strip */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-gradient-to-r from-purple-950/70 via-slate-900/90 to-amber-950/45 dawn:from-purple-50 dawn:via-amber-50/70 dawn:to-orange-50 border border-amber-500/30 dawn:border-amber-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Calculator className="w-4 h-4 text-amber-400 dawn:text-amber-700 shrink-0" />
              <div className="text-[11px] leading-snug min-w-0">
                <span className="font-bold text-amber-200 dawn:text-amber-950 uppercase tracking-wider mr-1.5">
                  Active Strike Potential ({projectedStrike.critTierLabel}):
                </span>
                <span className="font-mono text-slate-200 dawn:text-stone-800 break-words">
                  {projectedStrike.formula}
                </span>
              </div>
            </div>
            {currentStreak > 0 && (
              <span className="inline-flex items-center gap-1 self-start sm:self-center px-2 py-0.5 rounded-md bg-orange-500/20 dawn:bg-orange-100 border border-orange-400/50 dawn:border-orange-400 text-[10px] font-extrabold text-orange-300 dawn:text-orange-900 shrink-0">
                <Flame className="w-3 h-3" />
                Streak {currentStreak}
              </span>
            )}
          </div>

          {/* Recent Problem History List */}
          {entries.length === 0 ? (
            <div className="py-5 px-4 text-center rounded-xl border border-dashed border-slate-700/80 dawn:border-amber-300/90 bg-slate-900/40 dawn:bg-amber-50/50">
              <p className="text-xs font-semibold text-slate-300 dawn:text-stone-700">
                No recent battles logged yet for this hero.
              </p>
              <p className="text-[11px] text-slate-500 dawn:text-stone-600 mt-1">
                Answer math problems to track equations, reward calculations, and critical strike multipliers here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {entries.map((entry) => {
                const badge = getOutcomeBadge(entry);
                const isHit = entry.outcome === 'correct' || entry.outcome === 'parallel_correct';

                return (
                  <div
                    key={entry.id}
                    className={`p-3 rounded-xl border transition-colors ${
                      isHit
                        ? 'bg-slate-900/85 dawn:bg-[#fffdf8] border-emerald-500/25 dawn:border-emerald-300/80'
                        : entry.outcome === 'shield_saved'
                        ? 'bg-slate-900/85 dawn:bg-[#fffdf8] border-blue-500/30 dawn:border-blue-300/80'
                        : 'bg-slate-900/85 dawn:bg-[#fffdf8] border-rose-500/25 dawn:border-rose-300/80'
                    }`}
                  >
                    {/* Top Row: Outcome, Stage, Card/Mode, Crit Multiplier */}
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-black uppercase tracking-wider ${badge.classes}`}
                        >
                          {badge.icon}
                          {badge.label}
                        </span>

                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-200 dawn:text-stone-900">
                          {entry.isBoss && (
                            <Crown className="w-3 h-3 text-amber-400 dawn:text-amber-600" />
                          )}
                          {entry.stageTitle}
                        </span>

                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 dawn:bg-amber-100/90 text-slate-300 dawn:text-stone-700 font-semibold">
                          {entry.cardType === 'dark' ? 'Dark' : 'Light'}
                          {entry.gameMode === 'challenge' ? ' · 2x' : ''}
                        </span>

                        {typeof entry.elapsedMs === 'number' && entry.elapsedMs > 0 && (
                          <span className="text-[10px] font-mono text-slate-400 dawn:text-stone-600 tabular-nums">
                            {formatSpeedrunTime(entry.elapsedMs)}
                          </span>
                        )}
                      </div>

                      {/* Critical Strike Multiplier Pill */}
                      {entry.critMultiplier > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500/25 to-yellow-500/20 dawn:from-amber-100 dawn:to-yellow-100 border border-amber-400/60 dawn:border-amber-500 text-[10px] font-black text-amber-300 dawn:text-amber-950 tabular-nums">
                          <Zap className="w-3 h-3 fill-amber-400 text-amber-400 dawn:fill-amber-600 dawn:text-amber-700" />
                          <span>
                            {entry.critMultiplier.toFixed(2)}x · {entry.critTierLabel}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-500 dawn:text-stone-600">
                          {entry.critTierLabel}
                        </span>
                      )}
                    </div>

                    {/* Problem Prompt */}
                    <div className="text-xs text-slate-100 dawn:text-stone-900 bg-slate-950/70 dawn:bg-[#f7ecda]/80 border border-slate-800/80 dawn:border-amber-200/80 rounded-lg px-2.5 py-1.5 mb-2 overflow-x-auto">
                      {entry.isVocabQuestion ? (
                        <span className="italic text-slate-200 dawn:text-stone-800">
                          &ldquo;{entry.vocabDefinition || entry.questionLatex}&rdquo;
                        </span>
                      ) : (
                        <LatexRenderer content={entry.questionLatex} />
                      )}
                    </div>

                    {/* Chosen vs Correct Answer Row */}
                    <div className="flex items-center flex-wrap gap-2 text-[11px] mb-2">
                      {entry.selectedOptionId && (
                        <div
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border ${
                            isHit
                              ? 'bg-emerald-950/60 dawn:bg-emerald-50 border-emerald-500/40 dawn:border-emerald-400 text-emerald-200 dawn:text-emerald-900'
                              : 'bg-rose-950/60 dawn:bg-rose-50 border-rose-500/40 dawn:border-rose-400 text-rose-200 dawn:text-rose-900'
                          }`}
                        >
                          <span className="font-bold opacity-80">You ({entry.selectedOptionId}):</span>
                          <span className="font-semibold">
                            {entry.isVocabQuestion ? (
                              entry.selectedOptionLatex
                            ) : (
                              <LatexRenderer content={entry.selectedOptionLatex} />
                            )}
                          </span>
                        </div>
                      )}

                      {(!isHit || !entry.selectedOptionId) && entry.correctOptionLatex && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border bg-emerald-950/45 dawn:bg-emerald-50 border-emerald-500/35 dawn:border-emerald-400 text-emerald-300 dawn:text-emerald-900">
                          <span className="font-bold opacity-85">
                            Answer ({entry.correctOptionId}):
                          </span>
                          <span className="font-semibold">
                            {entry.isVocabQuestion ? (
                              entry.correctOptionLatex
                            ) : (
                              <LatexRenderer content={entry.correctOptionLatex} />
                            )}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Calculations & Multipliers Breakdown */}
                    <div className="space-y-1 text-[10.5px] font-mono bg-slate-950/60 dawn:bg-amber-50/75 rounded-lg px-2.5 py-1.5 border border-slate-800/70 dawn:border-amber-200/80">
                      <div className="flex items-start gap-1.5 text-amber-200/95 dawn:text-amber-900">
                        <span className="font-bold uppercase tracking-wider text-amber-400 dawn:text-amber-700 shrink-0">
                          Crit:
                        </span>
                        <span className="break-words">{entry.strikeCalculation}</span>
                      </div>
                      <div className="flex items-start gap-1.5 text-slate-300 dawn:text-stone-800">
                        <span className="font-bold uppercase tracking-wider text-teal-400 dawn:text-teal-700 shrink-0">
                          Calc:
                        </span>
                        <span className="break-words">{entry.rewardCalculation}</span>
                      </div>
                      {entry.explanationHint && (
                        <div className="flex items-start gap-1.5 pt-1 mt-1 border-t border-slate-800/80 dawn:border-amber-200/80 font-sans text-[11px] text-purple-200/90 dawn:text-purple-900">
                          <Lightbulb className="w-3.5 h-3.5 text-purple-400 dawn:text-purple-700 shrink-0 mt-0.5" />
                          <span>{entry.explanationHint}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
