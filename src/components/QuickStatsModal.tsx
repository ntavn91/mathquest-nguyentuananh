/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo } from 'react';
import {
  Activity,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Layers,
  Printer,
  Target,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { CharacterData } from '../types/game';
import { CHAPTERS, STAGES_BY_CHAPTER, getTotalStagesCount } from '../data/chapters';
import { calculateLevelFromExp } from '../data/titles';
import { formatSpeedrunTime } from '../data/speedrun';
import { HERO_PORTRAITS } from '../utils/heroAssets';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';
import { sound } from '../utils/sound';

interface QuickStatsModalProps {
  character: CharacterData;
  onClose: () => void;
  onOpenResultReport?: () => void;
}

interface TimedStageRecord {
  key: string;
  chapterId: number;
  stageId: number;
  title: string;
  bestTimeMs: number;
  isBoss: boolean;
}

export const QuickStatsModal: React.FC<QuickStatsModalProps> = ({
  character,
  onClose,
  onOpenResultReport,
}) => {
  const { profile, stats, titles, journey, records } = character;
  const { title: systemTitle } = calculateLevelFromExp(stats.exp);
  const totalStages = useMemo(() => getTotalStagesCount(), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const metrics = useMemo(() => {
    const totalAnswered = records?.totalAnswered ?? 0;
    const totalCorrect = records?.totalCorrect ?? 0;
    const totalMissed = Math.max(0, totalAnswered - totalCorrect);
    const accuracyPct =
      totalAnswered > 0 ? Math.min(100, Math.round((totalCorrect / totalAnswered) * 1000) / 10) : null;

    const accuracyTier =
      accuracyPct === null
        ? 'Unrated'
        : accuracyPct >= 95
        ? 'Grandmaster Precision'
        : accuracyPct >= 85
        ? 'Master Scholar'
        : accuracyPct >= 70
        ? 'Sharp Strategist'
        : 'Rising Apprentice';

    const currentStreak = records?.currentStreak ?? 0;
    const bestStreak = records?.bestStreak ?? 0;

    // Gather timed stage records across all chapters
    const stageHistory = records?.stageHistory ?? {};
    const timedStages: TimedStageRecord[] = [];
    for (const [key, entry] of Object.entries(stageHistory)) {
      if (typeof entry?.bestTimeMs === 'number' && entry.bestTimeMs > 0) {
        const [chStr, stgStr] = key.split('-');
        const chId = parseInt(chStr, 10);
        const stgId = parseInt(stgStr, 10);
        const stageDef = (STAGES_BY_CHAPTER[chId] ?? []).find((s) => s.stageId === stgId);
        timedStages.push({
          key,
          chapterId: chId,
          stageId: stgId,
          title:
            stageDef?.title.replace(/^Stage \d+:\s*(BOSS\s*—\s*)?/i, '') ||
            `Stage ${chId}-${stgId}`,
          bestTimeMs: entry.bestTimeMs,
          isBoss: Boolean(stageDef?.isBoss),
        });
      }
    }
    timedStages.sort((a, b) => a.bestTimeMs - b.bestTimeMs);

    const fastestClearMs =
      typeof records?.fastestClearMs === 'number' && records.fastestClearMs > 0
        ? records.fastestClearMs
        : timedStages[0]?.bestTimeMs ?? null;

    const avgBestTimeMs =
      timedStages.length > 0
        ? Math.round(
            timedStages.reduce((sum, item) => sum + item.bestTimeMs, 0) / timedStages.length
          )
        : null;

    const speedrunClears = records?.speedrunClears ?? timedStages.length;
    const fastClears = records?.fastClears ?? 0;
    const totalSpeedrunBonusGold = records?.totalSpeedrunBonusGold ?? 0;

    // Chapter mastery breakdown
    const completedSet = new Set(journey.completedStages);
    const chaptersBreakdown = CHAPTERS.map((ch) => {
      const chStages = STAGES_BY_CHAPTER[ch.chapterId] ?? [];
      const total = chStages.length || ch.stagesCount;
      const bossStage = chStages.find((s) => s.isBoss) ?? chStages[chStages.length - 1];
      let cleared = 0;
      for (const s of chStages) {
        if (completedSet.has(`${ch.chapterId}-${s.stageId}`)) cleared += 1;
      }
      const bossCleared = bossStage
        ? completedSet.has(`${ch.chapterId}-${bossStage.stageId}`)
        : false;
      return {
        chapterId: ch.chapterId,
        shortName: ch.shortName,
        cleared,
        total,
        pct: total > 0 ? Math.round((cleared / total) * 100) : 0,
        bossCleared,
      };
    });

    const bossesDefeated = chaptersBreakdown.filter((c) => c.bossCleared).length;

    return {
      totalAnswered,
      totalCorrect,
      totalMissed,
      accuracyPct,
      accuracyTier,
      currentStreak,
      bestStreak,
      fastestClearMs,
      avgBestTimeMs,
      speedrunClears,
      fastClears,
      totalSpeedrunBonusGold,
      topFastestStages: timedStages.slice(0, 3),
      chaptersBreakdown,
      bossesDefeated,
    };
  }, [records, journey.completedStages]);

  // SVG accuracy ring geometry
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    metrics.accuracyPct !== null
      ? ringCircumference * (1 - metrics.accuracyPct / 100)
      : ringCircumference;

  return (
    <ModalBackdrop
      className="fixed inset-0 z-50 bg-slate-950/82 dawn:bg-stone-900/55 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <ModalSpringDialog
        role="dialog"
        aria-modal="true"
        aria-label="Hero Quick Stats"
        className="max-w-2xl w-full my-auto bg-[#0f172a]/98 dawn:bg-[#fffaf0]/98 border border-slate-700/85 dawn:border-amber-300/90 rounded-3xl shadow-[0_28px_70px_rgba(2,6,23,0.82)] dawn:shadow-[0_24px_60px_rgba(120,76,20,0.22)] overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/90 dawn:border-amber-200/90 bg-slate-900/75 dawn:bg-[#f6ebda]/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-purple-400/70 dawn:border-amber-500/80 bg-slate-950 shrink-0 shadow-md">
              <img
                src={HERO_PORTRAITS[profile.heroClass]?.image}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-teal-300 dawn:text-amber-800 font-bold">
                <Activity className="w-3.5 h-3.5 shrink-0" />
                <span>Quick Stats</span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold font-rpg text-white dawn:text-stone-900 truncate">
                {profile.name} · Lv.{stats.level}
              </h2>
              <p className="text-[11px] text-slate-400 dawn:text-stone-600 truncate">
                {titles.customTitle || systemTitle} · {profile.classGroup}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Stats"
            className="p-2 rounded-xl bg-slate-800/90 dawn:bg-white/90 hover:bg-rose-500/20 dawn:hover:bg-rose-100 border border-slate-700 dawn:border-amber-200 text-slate-300 dawn:text-stone-700 hover:text-rose-200 dawn:hover:text-rose-800 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Row 1: Lifetime Accuracy Gauge + Questions & Streaks */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {/* Lifetime Accuracy Card */}
            <div className="sm:col-span-5 p-4 rounded-2xl bg-slate-950/70 dawn:bg-[#f6ecdc]/85 border border-slate-800/90 dawn:border-amber-200/90 flex items-center gap-4">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-800 dawn:text-amber-200/80"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#quick-stats-acc-grad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                  <defs>
                    <linearGradient id="quick-stats-acc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#2dd4bf" />
                      <stop offset="100%" stopColor="#fbbf24" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-black font-mono tabular-nums text-white dawn:text-stone-900 leading-none">
                    {metrics.accuracyPct !== null ? `${metrics.accuracyPct}%` : '--'}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 mt-0.5">
                    Accuracy
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-teal-300 dawn:text-teal-800 font-bold flex items-center gap-1">
                  <Target className="w-3 h-3" /> Lifetime Rate
                </span>
                <div className="text-sm font-extrabold text-white dawn:text-stone-900 mt-0.5 leading-snug">
                  {metrics.accuracyTier}
                </div>
                <div className="mt-2 space-y-0.5 text-[11px] font-mono tabular-nums">
                  <div className="text-emerald-300 dawn:text-emerald-800">
                    {metrics.totalCorrect.toLocaleString()} correct
                  </div>
                  <div className="text-rose-300/90 dawn:text-rose-700">
                    {metrics.totalMissed.toLocaleString()} missed
                  </div>
                </div>
              </div>
            </div>

            {/* Total Questions, Streaks & Progress Grid */}
            <div className="sm:col-span-7 grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-950/70 dawn:bg-[#f6ecdc]/85 border border-slate-800/90 dawn:border-amber-200/90">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dawn:text-stone-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 dawn:text-teal-700" />
                  <span>Questions Answered</span>
                </div>
                <div className="text-2xl font-black font-mono tabular-nums text-white dawn:text-stone-900 mt-1">
                  {metrics.totalAnswered.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400 dawn:text-stone-600 mt-0.5">
                  Lifetime total trials
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/70 dawn:bg-[#f6ecdc]/85 border border-slate-800/90 dawn:border-amber-200/90">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dawn:text-stone-600">
                  <Flame className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-700" />
                  <span>Answer Streak</span>
                </div>
                <div className="text-2xl font-black font-mono tabular-nums text-amber-300 dawn:text-amber-800 mt-1">
                  {metrics.bestStreak}
                  <span className="text-xs font-sans font-semibold text-slate-400 dawn:text-stone-600 ml-1">
                    best
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 dawn:text-stone-600 font-mono tabular-nums mt-0.5">
                  Current streak: {metrics.currentStreak}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/70 dawn:bg-[#f6ecdc]/85 border border-slate-800/90 dawn:border-amber-200/90">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dawn:text-stone-600">
                  <Layers className="w-3.5 h-3.5 text-purple-400 dawn:text-purple-700" />
                  <span>Stages Cleared</span>
                </div>
                <div className="text-xl font-black font-mono tabular-nums text-purple-300 dawn:text-purple-800 mt-1">
                  {journey.completedStages.length}
                  <span className="text-xs text-slate-400 dawn:text-stone-600">/{totalStages}</span>
                </div>
                <div className="text-[10px] text-slate-400 dawn:text-stone-600 mt-0.5">
                  Across 4 realms
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/70 dawn:bg-[#f6ecdc]/85 border border-slate-800/90 dawn:border-amber-200/90">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dawn:text-stone-600">
                  <Crown className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-700" />
                  <span>Bosses Vanquished</span>
                </div>
                <div className="text-xl font-black font-mono tabular-nums text-amber-300 dawn:text-amber-800 mt-1">
                  {metrics.bossesDefeated}
                  <span className="text-xs text-slate-400 dawn:text-stone-600">/4</span>
                </div>
                <div className="text-[10px] text-slate-400 dawn:text-stone-600 mt-0.5">
                  Realm Guardians
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Speedrun Statistics */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-slate-950/75 to-indigo-950/40 dawn:from-cyan-50/90 dawn:via-[#fffaf0] dawn:to-amber-50/85 border border-cyan-500/35 dawn:border-cyan-400/75">
            <div className="flex items-center justify-between gap-2 mb-3.5 flex-wrap">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-cyan-300 dawn:text-cyan-700" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-cyan-200 dawn:text-cyan-950">
                  Speedrun Statistics
                </h3>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-cyan-300/90 dawn:text-cyan-800">
                Timer Mode: {character.speedrunMode ? 'Active' : 'Off'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3.5">
              <div className="p-3 rounded-xl bg-slate-950/75 dawn:bg-white/85 border border-slate-800/90 dawn:border-cyan-200">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 block">
                  Fastest Clear
                </span>
                <span className="text-base font-black font-mono tabular-nums text-amber-300 dawn:text-amber-800 mt-0.5 block">
                  {metrics.fastestClearMs !== null ? formatSpeedrunTime(metrics.fastestClearMs) : '--'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/75 dawn:bg-white/85 border border-slate-800/90 dawn:border-cyan-200">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 block">
                  Avg Best Time
                </span>
                <span className="text-base font-black font-mono tabular-nums text-cyan-200 dawn:text-cyan-900 mt-0.5 block">
                  {metrics.avgBestTimeMs !== null ? formatSpeedrunTime(metrics.avgBestTimeMs) : '--'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/75 dawn:bg-white/85 border border-slate-800/90 dawn:border-cyan-200">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 block">
                  Timed Clears
                </span>
                <span className="text-base font-black font-mono tabular-nums text-white dawn:text-stone-900 mt-0.5 flex items-center gap-1">
                  {metrics.speedrunClears}
                  {metrics.fastClears > 0 && (
                    <span className="text-[10px] text-amber-300 dawn:text-amber-700 inline-flex items-center gap-0.5">
                      <Zap className="w-3 h-3" />
                      {metrics.fastClears}
                    </span>
                  )}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/75 dawn:bg-white/85 border border-slate-800/90 dawn:border-cyan-200">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 block">
                  Speed Bonus
                </span>
                <span className="text-base font-black font-mono tabular-nums text-amber-300 dawn:text-amber-800 mt-0.5 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 shrink-0" />
                  +{metrics.totalSpeedrunBonusGold.toLocaleString()}G
                </span>
              </div>
            </div>

            {metrics.topFastestStages.length > 0 ? (
              <div className="space-y-1.5 pt-2.5 border-t border-cyan-500/20 dawn:border-cyan-300/60">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dawn:text-stone-600 mb-1">
                  Top Fastest Stage Records
                </div>
                {metrics.topFastestStages.map((rec, i) => (
                  <div
                    key={rec.key}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-950/60 dawn:bg-white/75 border border-slate-800/80 dawn:border-cyan-200/80 text-xs"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-black text-cyan-300 dawn:text-cyan-800 w-4 shrink-0">
                        #{i + 1}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 dawn:text-stone-600 shrink-0">
                        Ch.{rec.chapterId}-S{rec.stageId}
                      </span>
                      <span className="font-semibold text-slate-100 dawn:text-stone-900 truncate">
                        {rec.title}
                      </span>
                    </span>
                    <span className="font-mono font-black tabular-nums text-amber-300 dawn:text-amber-800 shrink-0">
                      {formatSpeedrunTime(rec.bestTimeMs)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dawn:text-stone-600 pt-2 border-t border-cyan-500/20 dawn:border-cyan-300/60">
                No speedrun records yet. Enable <strong>Speedrun Timer</strong> on the World Map to
                record personal best clear times and earn bonus Gold!
              </p>
            )}
          </div>

          {/* Row 3: Compact 4-Realm Mastery Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {metrics.chaptersBreakdown.map((ch) => (
              <div
                key={ch.chapterId}
                className="p-3 rounded-xl bg-slate-950/65 dawn:bg-[#f6ecdc]/80 border border-slate-800/90 dawn:border-amber-200/90"
              >
                <div className="flex items-center justify-between gap-1 text-[11px] mb-1">
                  <span className="font-bold text-slate-200 dawn:text-stone-900 truncate">
                    Ch.{ch.chapterId} {ch.shortName.split(' ')[0]}
                  </span>
                  {ch.bossCleared ? (
                    <Trophy className="w-3 h-3 text-amber-400 dawn:text-amber-700 shrink-0" />
                  ) : (
                    <span className="font-mono tabular-nums text-[10px] text-slate-400 dawn:text-stone-600 shrink-0">
                      {ch.cleared}/{ch.total}
                    </span>
                  )}
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 dawn:bg-amber-200/75 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-amber-400 transition-all duration-500"
                    style={{ width: `${ch.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            {onOpenResultReport && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                  onOpenResultReport();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/20 dawn:bg-amber-100 hover:bg-amber-500/30 dawn:hover:bg-amber-200 border border-amber-400/55 dawn:border-amber-400 text-amber-200 dawn:text-amber-950 text-xs font-bold transition cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Full Result Certificate</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] border border-slate-700 dawn:border-amber-300 text-slate-100 dawn:text-stone-900 text-xs font-bold transition cursor-pointer whitespace-nowrap"
            >
              Close
            </button>
          </div>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
