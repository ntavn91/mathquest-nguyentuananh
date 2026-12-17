/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import {
  Check,
  Compass,
  Crown,
  Flame,
  Lock,
  Play,
  Shield,
  Sparkles,
  Swords,
  Timer,
  X,
  Zap,
  ArrowRight,
  Target,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { CharacterData, GameMode, StageDefinition } from '../types/game';
import { CHAPTERS } from '../data/chapters';
import { formatSpeedrunTime } from '../data/speedrun';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';
import { sound } from '../utils/sound';

export interface StageCombatMetaInfo {
  recommendedLevel: number;
  enemyName: string;
  enemyCategory: string;
}

interface StageQuickLaunchModalProps {
  stage: StageDefinition;
  status: 'completed' | 'current' | 'locked';
  combatMeta: StageCombatMetaInfo;
  character: CharacterData;
  currentMode: GameMode;
  recommendedNextStage?: StageDefinition | null;
  onClose: () => void;
  onEnterStage: (stage: StageDefinition) => void;
  onJumpToRecommendedStage?: (stage: StageDefinition) => void;
}

const CHAPTER_ACCENT_STYLES: Record<
  number,
  {
    border: string;
    chapterBadge: string;
    actionBtn: string;
    actionText: string;
  }
> = {
  1: {
    border: 'border-cyan-400/55 dawn:border-cyan-500/80',
    chapterBadge: 'text-cyan-300 dawn:text-cyan-800',
    actionBtn:
      'bg-gradient-to-r from-cyan-500 via-teal-600 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-xl shadow-cyan-950/60',
    actionText: 'text-white',
  },
  2: {
    border: 'border-sky-400/55 dawn:border-sky-500/80',
    chapterBadge: 'text-sky-300 dawn:text-sky-800',
    actionBtn:
      'bg-gradient-to-r from-sky-500 via-indigo-600 to-blue-700 hover:from-sky-400 hover:to-indigo-500 shadow-xl shadow-sky-950/60',
    actionText: 'text-white',
  },
  3: {
    border: 'border-purple-400/55 dawn:border-purple-500/80',
    chapterBadge: 'text-purple-300 dawn:text-purple-800',
    actionBtn:
      'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-700 hover:from-purple-500 hover:to-fuchsia-500 shadow-xl shadow-purple-950/60',
    actionText: 'text-white',
  },
  4: {
    border: 'border-amber-400/60 dawn:border-amber-500/85',
    chapterBadge: 'text-amber-300 dawn:text-amber-800',
    actionBtn:
      'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:from-amber-300 hover:to-yellow-400 shadow-xl shadow-amber-950/60',
    actionText: 'text-slate-950 font-black',
  },
};

export const StageQuickLaunchModal: React.FC<StageQuickLaunchModalProps> = ({
  stage,
  status,
  combatMeta,
  character,
  currentMode,
  recommendedNextStage,
  onClose,
  onEnterStage,
  onJumpToRecommendedStage,
}) => {
  const chapter = CHAPTERS.find((c) => c.chapterId === stage.chapterId) ?? CHAPTERS[0];
  const accent = CHAPTER_ACCENT_STYLES[stage.chapterId] ?? CHAPTER_ACCENT_STYLES[1];

  const stgKey = `${stage.chapterId}-${stage.stageId}`;
  const stgBestMs = character.records?.stageHistory?.[stgKey]?.bestTimeMs;
  const isReplay = status === 'completed';
  const mult = currentMode === 'challenge' ? 2 : 1;

  const levelDelta = character.stats.level - combatMeta.recommendedLevel;
  const levelTone =
    levelDelta >= 0
      ? 'text-emerald-300 dawn:text-emerald-800 border-emerald-500/35 dawn:border-emerald-400 bg-emerald-950/40 dawn:bg-emerald-50'
      : levelDelta === -1
      ? 'text-amber-300 dawn:text-amber-800 border-amber-500/35 dawn:border-amber-400 bg-amber-950/40 dawn:bg-amber-50'
      : 'text-rose-300 dawn:text-rose-800 border-rose-500/35 dawn:border-rose-400 bg-rose-950/40 dawn:bg-rose-50';

  const stageObjectives = [
    {
      label: stage.isBoss
        ? `Defeat ${stage.bossName || 'the Realm Boss'} to liberate ${chapter.shortName}`
        : `Overcome ${combatMeta.enemyName} in the ${stage.subtitle} trial`,
      completed: isReplay,
    },
    {
      label: `Answer accurately to earn ${
        isReplay
          ? currentMode === 'challenge'
            ? '+20 EXP & +20G'
            : '+10 EXP & +10G'
          : currentMode === 'challenge'
          ? '+200 EXP & +200G (2x Challenge)'
          : '+100 EXP & +100G'
      }`,
      completed: isReplay,
    },
    {
      label: character.speedrunMode
        ? `Speedrun Bonus: Finish in ≤12s (up to +${(isReplay ? 25 : 80) * mult}G for ≤4s)`
        : stage.isBoss
        ? `Unlock the ${chapter.shortName} Victory Epilogue & Realm Crown`
        : `Unlock Stage ${stage.stageId + 1} along the ${chapter.shortName} trail`,
      completed: isReplay && (!character.speedrunMode || (stgBestMs !== undefined && stgBestMs <= 12000)),
    },
  ];

  // Escape to close; Enter to immediately enter an unlocked stage
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter' && status !== 'locked') {
        const activeTag = (document.activeElement?.tagName || '').toLowerCase();
        if (activeTag !== 'button') {
          e.preventDefault();
          onEnterStage(stage);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onEnterStage, stage, status]);

  return (
    <ModalBackdrop
      className="fixed inset-0 z-50 bg-slate-950/80 dawn:bg-stone-900/55 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <ModalSpringDialog
        role="dialog"
        aria-modal="true"
        aria-label={stage.title}
        className={`max-w-lg w-full my-auto bg-[#111c30]/98 dawn:bg-[#fffaf0]/98 border-2 ${accent.border} rounded-3xl p-5 sm:p-6 shadow-[0_26px_70px_rgba(2,6,23,0.82)] dawn:shadow-[0_22px_55px_rgba(68,40,12,0.25)] relative overflow-hidden`}
      >
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono uppercase tracking-wider mb-1">
              <span className={`font-bold ${accent.chapterBadge}`}>
                Chapter 0{chapter.chapterId} · {chapter.shortName}
              </span>
              <span className="text-slate-500 dawn:text-stone-400">·</span>
              <span className="text-slate-300 dawn:text-stone-700 font-bold">
                {stage.isBoss ? `Stage ${stage.stageId} Boss` : `Stage ${stage.stageId}`}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black font-rpg text-white dawn:text-stone-900 leading-snug">
              {stage.title}
            </h3>
            <p className="text-xs text-amber-300 dawn:text-amber-800 font-semibold mt-0.5">
              Topic: {stage.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {status === 'completed' && (
              <span className="text-xs font-bold text-emerald-300 dawn:text-emerald-800 flex items-center gap-1 whitespace-nowrap">
                <Check className="w-3.5 h-3.5" /> Cleared
              </span>
            )}
            {status === 'current' && (
              <span className="text-xs font-bold text-cyan-300 dawn:text-teal-800 flex items-center gap-1 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 dawn:text-amber-600" /> Ready
              </span>
            )}
            {status === 'locked' && (
              <span className="text-xs font-bold text-slate-400 dawn:text-stone-500 flex items-center gap-1 whitespace-nowrap">
                <Lock className="w-3.5 h-3.5" /> Locked
              </span>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800/90 dawn:bg-[#f3e7d3] hover:bg-slate-700 dawn:hover:bg-amber-200 border border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-700 transition cursor-pointer"
              aria-label="Close stage dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Recommended Level & Enemy Type */}
        <div className="grid grid-cols-2 gap-2.5 mb-3.5 text-[11px]">
          <div className={`px-3 py-2 rounded-xl border ${levelTone}`}>
            <span className="text-[10px] uppercase tracking-wider opacity-80 block">
              Recommended Level
            </span>
            <span className="font-bold font-mono tabular-nums flex items-center gap-1.5 mt-0.5 text-xs">
              <Shield className="w-3.5 h-3.5 shrink-0" />
              Lv.{combatMeta.recommendedLevel}
              <span className="text-[10px] font-sans opacity-90">
                ({levelDelta >= 0 ? 'Ready' : levelDelta === -1 ? 'Tough' : 'Risky'})
              </span>
            </span>
          </div>

          <div className="px-3 py-2 rounded-xl border border-slate-700/80 dawn:border-amber-200/90 bg-slate-950/75 dawn:bg-[#f3e7d3]/85 text-slate-200 dawn:text-stone-900">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 block">
              {stage.isBoss ? 'Chapter Boss' : 'Enemy Guardian'}
            </span>
            <span
              className="font-bold flex items-center gap-1.5 mt-0.5 text-xs truncate"
              title={`${combatMeta.enemyName} (${combatMeta.enemyCategory})`}
            >
              <Swords className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-700 shrink-0" />
              <span className="truncate">{combatMeta.enemyName}</span>
            </span>
            <span className="text-[10px] text-amber-300/85 dawn:text-amber-800 block truncate">
              {combatMeta.enemyCategory}
            </span>
          </div>
        </div>

        {/* Stage Objectives Panel */}
        <div className="p-3.5 rounded-xl bg-slate-950/75 dawn:bg-[#f6ecdc]/90 border border-slate-800/90 dawn:border-amber-200/90 mb-3.5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 dawn:text-amber-800 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>Stage Objectives</span>
            </span>
            <span className="text-[10px] font-mono tabular-nums text-slate-400 dawn:text-stone-600">
              {stageObjectives.filter((o) => o.completed).length}/{stageObjectives.length} Complete
            </span>
          </div>
          <ul className="space-y-1.5">
            {stageObjectives.map((obj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-snug text-slate-200 dawn:text-stone-800"
              >
                {obj.completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 dawn:text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-amber-400/75 dawn:text-amber-600/80 shrink-0 mt-0.5" />
                )}
                <span className={obj.completed ? 'text-slate-300 dawn:text-stone-700' : ''}>
                  {obj.label}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 pt-2 border-t border-slate-800/80 dawn:border-amber-200/80 text-[11px] text-slate-400 dawn:text-stone-600 leading-relaxed">
            {stage.description}
          </p>
        </div>

        {/* Boss Showcase Card */}
        {stage.isBoss && (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-950/80 via-purple-950/80 to-slate-950 dawn:from-amber-100 dawn:via-orange-50 dawn:to-purple-100 border-2 border-amber-400/80 dawn:border-amber-500 shadow-lg text-amber-200 dawn:text-amber-950 text-xs mb-3.5 flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-amber-400 dawn:border-amber-500 shrink-0 shadow bg-slate-900">
              {stage.bossImage ? (
                <img
                  src={stage.bossImage}
                  alt={stage.bossName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-400">
                  <Crown className="w-7 h-7" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-amber-300 dawn:text-amber-900 font-bold text-sm">
                <Crown className="w-4 h-4 text-amber-400 dawn:text-amber-600 shrink-0" />
                <span className="truncate">{stage.bossName}</span>
              </div>
              <p className="text-[11px] text-amber-200/90 dawn:text-purple-900 font-medium">
                {stage.bossTitle}
              </p>
              <p className="text-[10px] text-slate-300 dawn:text-stone-700 mt-0.5">
                Chapter Boss Encounter · Triumph to liberate {chapter.shortName}!
              </p>
            </div>
          </div>
        )}

        {/* Active Reward Preview */}
        <div
          className={`p-3 rounded-xl border text-xs mb-3.5 flex items-center justify-between gap-2 ${
            currentMode === 'challenge'
              ? 'bg-amber-950/50 dawn:bg-amber-100/90 border-amber-500/40 dawn:border-amber-400 text-amber-200 dawn:text-amber-900'
              : 'bg-teal-950/40 dawn:bg-teal-50/95 border-teal-500/30 dawn:border-teal-400 text-teal-200 dawn:text-teal-900'
          }`}
        >
          <span className="font-bold flex items-center gap-1.5">
            {currentMode === 'challenge' ? (
              <Flame className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-700" />
            ) : (
              <Compass className="w-3.5 h-3.5 text-teal-400 dawn:text-teal-700" />
            )}
            {currentMode === 'challenge' ? 'Challenge Mode (2x)' : 'Normal Mode (1x)'}
          </span>
          <span className="font-mono tabular-nums font-bold">
            {isReplay
              ? currentMode === 'challenge'
                ? '+20 EXP / +20G'
                : '+10 EXP / +10G'
              : currentMode === 'challenge'
              ? '+200 EXP / +200G'
              : '+100 EXP / +100G'}
          </span>
        </div>

        {/* Speedrun Best / Bonus Tiers */}
        {(character.speedrunMode || stgBestMs) && (
          <div className="p-2.5 rounded-xl border border-cyan-500/35 dawn:border-cyan-400/80 bg-cyan-950/40 dawn:bg-cyan-50/90 text-xs mb-4 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-cyan-200 dawn:text-cyan-900 flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-cyan-300 dawn:text-cyan-700" />
                <span>{character.speedrunMode ? 'Speedrun Timer Active' : 'Personal Best'}</span>
              </span>
              {stgBestMs && (
                <span className="font-mono font-black tabular-nums text-amber-300 dawn:text-amber-800">
                  {formatSpeedrunTime(stgBestMs)}
                </span>
              )}
            </div>
            {character.speedrunMode && (
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-cyan-100/90 dawn:text-cyan-900 pt-1 border-t border-cyan-500/20 dawn:border-cyan-300/60">
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-300 dawn:text-amber-600" />
                  ≤4s: +{(isReplay ? 25 : 80) * mult}G
                </span>
                <span>≤8s: +{(isReplay ? 15 : 45) * mult}G</span>
                <span>≤12s: +{(isReplay ? 8 : 20) * mult}G</span>
              </div>
            )}
          </div>
        )}

        {/* Locked Unlock Guidance */}
        {status === 'locked' && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-slate-900/90 dawn:bg-amber-50 border border-slate-700/80 dawn:border-amber-300 text-xs text-slate-300 dawn:text-stone-700 flex items-center justify-between gap-2 flex-wrap">
            <span>
              Clear <strong>Stage {stage.stageId - 1}</strong> in {chapter.shortName} to unlock this stage.
            </span>
            {recommendedNextStage && onJumpToRecommendedStage && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onJumpToRecommendedStage(recommendedNextStage);
                }}
                className="inline-flex items-center gap-1 text-amber-300 dawn:text-amber-800 font-bold hover:underline cursor-pointer whitespace-nowrap"
              >
                <span>Open Stage {recommendedNextStage.stageId}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-xl bg-slate-800/90 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] border border-slate-700 dawn:border-amber-300/80 text-slate-200 dawn:text-stone-800 text-xs font-bold transition cursor-pointer whitespace-nowrap"
          >
            Close
          </button>

          <button
            type="button"
            disabled={status === 'locked'}
            onClick={() => onEnterStage(stage)}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 whitespace-nowrap ${
              status === 'locked'
                ? 'bg-slate-800 dawn:bg-[#e8dcc8] text-slate-500 dawn:text-stone-500 border border-slate-700 dawn:border-amber-300/60 cursor-not-allowed'
                : stage.isBoss
                ? 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-500 hover:to-orange-500 text-white shadow-xl shadow-amber-950/50 cursor-pointer'
                : `${accent.actionBtn} ${accent.actionText} cursor-pointer`
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {status === 'completed'
                ? 'REPLAY STAGE'
                : stage.isBoss
                ? 'CHALLENGE BOSS'
                : 'ENTER STAGE →'}
            </span>
          </button>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
