/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { CharacterData, GameMode, HeroClass } from '../types/game';
import { CHAPTERS, STAGES_BY_CHAPTER, getTotalStagesCount } from '../data/chapters';
import { formatSpeedrunTime, getLiveSpeedrunTier } from '../data/speedrun';
import {
  Trophy,
  Crown,
  Medal,
  Award,
  Sparkles,
  Coins,
  Shield,
  Sun,
  CheckCircle2,
  Download,
  Upload,
  UserCheck,
  Star,
  Swords,
  ChevronRight,
  Printer,
  Timer,
  Zap,
  Flame,
  Filter,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { calculateLevelFromExp } from '../data/titles';
import { HERO_PORTRAITS } from '../utils/heroAssets';

interface LeaderboardTabProps {
  characters: Record<string, CharacterData>;
  activeCharacterId: string | null;
  onSelectCharacter: (charId: string) => void;
  onExportSave: () => void;
  onImportFile: () => void;
  onOpenResultReport: () => void;
}

interface SpeedrunEntry {
  key: string;
  stageKey: string;
  chapterId: number;
  chapterShortName: string;
  stageId: number;
  stageTitle: string;
  isBoss: boolean;
  bestTimeMs: number;
  mode: GameMode;
  completedAt: number;
  characterId: string;
  characterName: string;
  classGroup: string;
  heroClass: HeroClass;
  rankTier: 'S+' | 'S' | 'A' | 'B';
  tierLabel: string;
}

const CHAPTER_BADGE_STYLES: Record<number, string> = {
  1: 'bg-cyan-500/15 dawn:bg-cyan-100 text-cyan-300 dawn:text-cyan-900 border-cyan-400/40 dawn:border-cyan-400',
  2: 'bg-sky-500/15 dawn:bg-sky-100 text-sky-300 dawn:text-sky-900 border-sky-400/40 dawn:border-sky-400',
  3: 'bg-purple-500/15 dawn:bg-purple-100 text-purple-300 dawn:text-purple-900 border-purple-400/40 dawn:border-purple-400',
  4: 'bg-amber-500/15 dawn:bg-amber-100 text-amber-300 dawn:text-amber-900 border-amber-400/40 dawn:border-amber-400',
};

const SPEEDRUN_RANK_STYLES: Record<'S+' | 'S' | 'A' | 'B', string> = {
  'S+': 'bg-gradient-to-r from-amber-400/25 via-yellow-400/20 to-cyan-400/25 dawn:from-amber-200 dawn:to-yellow-100 text-amber-200 dawn:text-amber-950 border-amber-300/80 dawn:border-amber-500',
  S: 'bg-cyan-500/20 dawn:bg-cyan-100 text-cyan-200 dawn:text-cyan-900 border-cyan-400/60 dawn:border-cyan-400',
  A: 'bg-emerald-500/20 dawn:bg-emerald-100 text-emerald-200 dawn:text-emerald-900 border-emerald-400/60 dawn:border-emerald-400',
  B: 'bg-slate-800 dawn:bg-[#efe2cc] text-slate-300 dawn:text-stone-700 border-slate-600 dawn:border-amber-300',
};

export const LeaderboardTab: React.FC<LeaderboardTabProps> = ({
  characters,
  activeCharacterId,
  onSelectCharacter,
  onExportSave,
  onImportFile,
  onOpenResultReport,
}) => {
  const [boardView, setBoardView] = useState<'champions' | 'speedrun'>('champions');
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<'all' | number>('all');
  const [bossOnly, setBossOnly] = useState<boolean>(false);
  const [stageScope, setStageScope] = useState<'best_per_stage' | 'all_runs'>('best_per_stage');

  const totalStages = getTotalStagesCount();

  const sortedCharacters = useMemo(() => {
    return Object.values(characters).sort((a, b) => {
      if (b.stats.level !== a.stats.level) {
        return b.stats.level - a.stats.level;
      }
      if (b.stats.exp !== a.stats.exp) {
        return b.stats.exp - a.stats.exp;
      }
      const aStages = a.journey?.completedStages?.length || 0;
      const bStages = b.journey?.completedStages?.length || 0;
      if (bStages !== aStages) {
        return bStages - aStages;
      }
      return b.stats.gold - a.stats.gold;
    });
  }, [characters]);

  const activeIndex = sortedCharacters.findIndex(
    (c) => c.profile.characterId === activeCharacterId
  );
  const myRank = activeIndex >= 0 ? activeIndex + 1 : '-';

  // Aggregate all recorded stage clear times across all characters & chapters
  const allSpeedrunRuns = useMemo<SpeedrunEntry[]>(() => {
    const entries: SpeedrunEntry[] = [];
    for (const char of Object.values(characters)) {
      const history = char.records?.stageHistory || {};
      for (const [stageKey, record] of Object.entries(history)) {
        const ms = record?.bestTimeMs ?? record?.lastTimeMs;
        if (typeof ms !== 'number' || ms <= 0) continue;

        const [chStr, stStr] = stageKey.split('-');
        const chapterId = Number(chStr);
        const stageId = Number(stStr);
        if (!chapterId || !stageId) continue;

        const chapterDef = CHAPTERS.find((c) => c.chapterId === chapterId);
        const stageDef = STAGES_BY_CHAPTER[chapterId]?.find((s) => s.stageId === stageId);
        const tier = getLiveSpeedrunTier(ms);

        entries.push({
          key: `${char.profile.characterId}:${stageKey}`,
          stageKey,
          chapterId,
          chapterShortName: chapterDef?.shortName || `Chapter ${chapterId}`,
          stageId,
          stageTitle: stageDef?.title || `Stage ${stageId}`,
          isBoss: Boolean(stageDef?.isBoss),
          bestTimeMs: ms,
          mode: record.mode || 'normal',
          completedAt: record.completedAt || 0,
          characterId: char.profile.characterId,
          characterName: char.profile.name,
          classGroup: char.profile.classGroup,
          heroClass: char.profile.heroClass,
          rankTier: tier.rank,
          tierLabel: tier.label,
        });
      }
    }
    return entries.sort((a, b) => a.bestTimeMs - b.bestTimeMs);
  }, [characters]);

  // Best single record per chapter (1..4)
  const chapterRecords = useMemo(() => {
    return CHAPTERS.map((ch) => {
      const chapterRuns = allSpeedrunRuns.filter((r) => r.chapterId === ch.chapterId);
      const uniqueTimedStages = new Set(chapterRuns.map((r) => r.stageKey)).size;
      return {
        chapter: ch,
        fastest: chapterRuns[0] || null,
        timedStagesCount: uniqueTimedStages,
        totalRunsCount: chapterRuns.length,
      };
    });
  }, [allSpeedrunRuns]);

  // Deduplicated fastest-per-stage view vs all hero runs, then filtered
  const displayedSpeedrunEntries = useMemo(() => {
    let list = allSpeedrunRuns;
    if (stageScope === 'best_per_stage') {
      const seenStages = new Set<string>();
      list = allSpeedrunRuns.filter((entry) => {
        if (seenStages.has(entry.stageKey)) return false;
        seenStages.add(entry.stageKey);
        return true;
      });
    }
    if (selectedChapterFilter !== 'all') {
      list = list.filter((entry) => entry.chapterId === selectedChapterFilter);
    }
    if (bossOnly) {
      list = list.filter((entry) => entry.isBoss);
    }
    return list;
  }, [allSpeedrunRuns, stageScope, selectedChapterFilter, bossOnly]);

  const speedrunSummary = useMemo(() => {
    const overallFastest = allSpeedrunRuns[0] || null;
    const totalFastClears = Object.values(characters).reduce(
      (sum, c) => sum + (c.records?.fastClears || 0),
      0
    );
    const uniqueTimedStages = new Set(allSpeedrunRuns.map((r) => r.stageKey)).size;
    return {
      overallFastest,
      totalFastClears,
      uniqueTimedStages,
    };
  }, [allSpeedrunRuns, characters]);

  const renderHeroIcon = (heroClass: HeroClass, sizeClass: string = 'w-6 h-6') => {
    switch (heroClass) {
      case 'knight':
        return <Shield className={`${sizeClass} text-blue-400`} />;
      case 'mage':
        return <Sparkles className={`${sizeClass} text-purple-400`} />;
      case 'light_monk':
        return <Sun className={`${sizeClass} text-amber-400`} />;
      default:
        return <Shield className={`${sizeClass} text-blue-400`} />;
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-600 text-slate-950 flex items-center justify-center font-black text-lg shadow-lg shadow-amber-500/30 border border-yellow-200">
          <Crown className="w-5 h-5 fill-current" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 text-slate-900 flex items-center justify-center font-black text-lg shadow-lg shadow-slate-400/20 border border-slate-100">
          <Medal className="w-5 h-5 fill-current" />
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 text-amber-100 flex items-center justify-center font-black text-lg shadow-lg shadow-amber-800/30 border border-amber-500/50">
          <Award className="w-5 h-5 fill-current" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-2xl bg-slate-900 dawn:bg-[#efe2cc] border border-slate-700 dawn:border-amber-300 text-slate-400 dawn:text-stone-700 flex items-center justify-center font-black text-sm font-mono">
        #{rank}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-6 pb-28 md:pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 mb-6 border-b border-slate-800 dawn:border-amber-200/90 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-xl bg-amber-500/10 dawn:bg-amber-100 border border-amber-500/30 dawn:border-amber-300 text-amber-400 dawn:text-amber-700">
              {boardView === 'speedrun' ? (
                <Timer className="w-6 h-6 text-cyan-400 dawn:text-cyan-700" />
              ) : (
                <Trophy className="w-6 h-6" />
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-rpg text-white dawn:text-stone-900 tracking-wide">
              {boardView === 'speedrun' ? 'SPEEDRUN RECORDS' : 'HALL OF CHAMPIONS'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 dawn:text-stone-600">
            {boardView === 'speedrun'
              ? 'Fastest stage clear times recorded across all 4 chapters and hero profiles'
              : 'Ranking top heroes by Level, EXP, cleared stages, and gold vault on this device'}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            onClick={() => {
              sound.playClick();
              onOpenResultReport();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-black transition-all cursor-pointer shadow-sm active:scale-95"
            title="Print or download official certificate for your teacher"
          >
            <Printer className="w-4 h-4" />
            <span>Print Result</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onImportFile();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dawn:bg-[#fffaf0] border border-slate-700 dawn:border-amber-300 hover:border-slate-500 dawn:hover:border-amber-400 text-slate-300 dawn:text-stone-800 hover:text-white dawn:hover:text-stone-950 text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
            title="Import a save file to compare rankings"
          >
            <Upload className="w-4 h-4 text-cyan-400 dawn:text-cyan-700" />
            <span>Import Save</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onExportSave();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 dawn:bg-amber-50 border border-amber-500/30 dawn:border-amber-300 hover:bg-amber-500/20 dawn:hover:bg-amber-100 text-amber-300 dawn:text-amber-900 text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
            title="Export leaderboard save file (.json)"
          >
            <Download className="w-4 h-4 text-amber-400 dawn:text-amber-700" />
            <span>Export Save</span>
          </button>
        </div>
      </div>

      {/* Leaderboard Mode Switcher: Hall of Champions vs Speedrun Records */}
      <div className="mb-7 flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex items-center p-1 rounded-2xl bg-slate-900/90 dawn:bg-[#efe2cc] border border-slate-700/80 dawn:border-amber-300/80 shadow-inner">
          <button
            type="button"
            onClick={() => {
              sound.playClick('tab');
              setBoardView('champions');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              boardView === 'champions'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md'
                : 'text-slate-400 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Champions Rank</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick('tab');
              setBoardView('speedrun');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              boardView === 'speedrun'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 dawn:text-stone-700 hover:text-cyan-200 dawn:hover:text-cyan-900'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>Speedrun Leaderboard</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-black ${
                boardView === 'speedrun'
                  ? 'bg-slate-950/20 text-slate-950'
                  : 'bg-cyan-500/15 dawn:bg-cyan-100 text-cyan-300 dawn:text-cyan-900'
              }`}
            >
              {allSpeedrunRuns.length}
            </span>
          </button>
        </div>

        {boardView === 'speedrun' && (
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400 dawn:text-stone-600">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 dawn:bg-amber-100 text-amber-300 dawn:text-amber-900 border border-amber-400/40">
              S+ ≤4s
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-500/15 dawn:bg-cyan-100 text-cyan-300 dawn:text-cyan-900 border border-cyan-400/40">
              S ≤8s
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/15 dawn:bg-emerald-100 text-emerald-300 dawn:text-emerald-900 border border-emerald-400/40">
              A ≤12s
            </span>
          </div>
        )}
      </div>

      {boardView === 'champions' ? (
        <>
          {/* Top Stat Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 flex items-center gap-3 shadow-lg dawn:shadow-amber-900/10">
              <div className="p-3 rounded-xl bg-purple-500/10 dawn:bg-purple-100 border border-purple-500/30 dawn:border-purple-300 text-purple-400 dawn:text-purple-700">
                <Swords className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 uppercase tracking-wider block font-medium">
                  Saved Heroes
                </span>
                <span className="text-xl font-black text-white dawn:text-stone-900 font-mono">
                  {sortedCharacters.length}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 flex items-center gap-3 shadow-lg dawn:shadow-amber-900/10">
              <div className="p-3 rounded-xl bg-amber-500/10 dawn:bg-amber-100 border border-amber-500/30 dawn:border-amber-300 text-amber-400 dawn:text-amber-700">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 uppercase tracking-wider block font-medium">
                  Champion Level
                </span>
                <span className="text-xl font-black text-amber-400 dawn:text-amber-800 font-mono">
                  Lv.{sortedCharacters[0]?.stats.level || 1}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-purple-950/60 dawn:from-purple-50 dawn:to-amber-50 border border-purple-500/30 dawn:border-purple-300 flex items-center gap-3 shadow-lg dawn:shadow-purple-900/10">
              <div className="p-3 rounded-xl bg-indigo-500/20 dawn:bg-indigo-100 border border-indigo-500/40 dawn:border-indigo-300 text-indigo-300 dawn:text-indigo-700">
                <Star className="w-5 h-5 fill-current" />
              </div>
              <div>
                <span className="text-[11px] text-purple-300 dawn:text-purple-800 uppercase tracking-wider block font-medium">
                  Your Rank
                </span>
                <span className="text-xl font-black text-white dawn:text-stone-900 font-mono">
                  {myRank !== '-' ? `#${myRank} / ${sortedCharacters.length}` : 'Unranked'}
                </span>
              </div>
            </div>
          </div>

          {/* Podium for Top 3 */}
          {sortedCharacters.length >= 2 && (
            <div className="mb-10 p-6 rounded-3xl bg-slate-900/60 dawn:bg-[#fffaf0]/95 border border-slate-800/80 dawn:border-amber-300/80 shadow-2xl dawn:shadow-amber-900/10 relative overflow-hidden">
              <div className="text-center mb-6">
                <span className="text-xs font-bold text-amber-400 dawn:text-amber-800 uppercase tracking-widest flex items-center justify-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Champions Podium <Sparkles className="w-4 h-4" />
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-end justify-center gap-4 sm:gap-6 pt-4">
                {sortedCharacters[1] && (
                  <div className="w-full sm:w-1/3 flex flex-col items-center order-2 sm:order-1">
                    <div className="relative mb-2">
                      <div className="w-16 h-16 rounded-2xl bg-slate-900 dawn:bg-slate-100 border-2 border-slate-300 dawn:border-slate-400 p-1 flex items-center justify-center shadow-xl">
                        {renderHeroIcon(sortedCharacters[1].profile.heroClass, 'w-8 h-8')}
                      </div>
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-300 text-slate-900 font-bold text-xs flex items-center justify-center shadow">
                        2
                      </div>
                    </div>
                    <h4 className="font-bold text-sm text-white dawn:text-stone-900 truncate max-w-[140px] text-center font-rpg">
                      {sortedCharacters[1].profile.name}
                    </h4>
                    <span className="text-[11px] text-slate-400 dawn:text-stone-600 font-mono">
                      Lv.{sortedCharacters[1].stats.level} •{' '}
                      {sortedCharacters[1].stats.exp.toLocaleString()} EXP
                    </span>
                    <div className="w-full mt-3 h-24 rounded-t-2xl bg-gradient-to-t from-slate-800/90 to-slate-700/60 dawn:from-slate-300 dawn:to-slate-200 border-t-2 border-slate-400 flex items-center justify-center">
                      <Medal className="w-8 h-8 text-slate-300 dawn:text-slate-600" />
                    </div>
                  </div>
                )}

                {sortedCharacters[0] && (
                  <div className="w-full sm:w-1/3 flex flex-col items-center order-1 sm:order-2">
                    <div className="relative mb-2">
                      <div className="w-20 h-20 rounded-2xl bg-amber-950/60 dawn:bg-amber-100 border-2 border-amber-400 dawn:border-amber-500 p-1.5 flex items-center justify-center shadow-2xl shadow-amber-500/20 ring-4 ring-amber-500/20">
                        {renderHeroIcon(sortedCharacters[0].profile.heroClass, 'w-10 h-10')}
                      </div>
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Crown className="w-6 h-6 text-amber-400 dawn:text-amber-500 fill-amber-300 filter drop-shadow" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-lg">
                        1
                      </div>
                    </div>
                    <h4 className="font-black text-base text-amber-300 dawn:text-amber-800 truncate max-w-[180px] text-center font-rpg">
                      {sortedCharacters[0].profile.name}
                    </h4>
                    <span className="text-xs text-amber-200/80 dawn:text-amber-700 font-mono font-bold">
                      Lv.{sortedCharacters[0].stats.level} •{' '}
                      {sortedCharacters[0].stats.exp.toLocaleString()} EXP
                    </span>
                    <div className="w-full mt-3 h-32 rounded-t-2xl bg-gradient-to-t from-amber-950/90 via-amber-900/60 to-amber-700/50 dawn:from-amber-300 dawn:via-amber-200 dawn:to-yellow-100 border-t-2 border-amber-400 dawn:border-amber-500 flex items-center justify-center">
                      <Trophy className="w-10 h-10 text-amber-300 dawn:text-amber-700" />
                    </div>
                  </div>
                )}

                {sortedCharacters[2] && (
                  <div className="w-full sm:w-1/3 flex flex-col items-center order-3 sm:order-3">
                    <div className="relative mb-2">
                      <div className="w-16 h-16 rounded-2xl bg-slate-900 dawn:bg-orange-100 border-2 border-amber-700 dawn:border-amber-600 p-1 flex items-center justify-center shadow-xl">
                        {renderHeroIcon(sortedCharacters[2].profile.heroClass, 'w-8 h-8')}
                      </div>
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-700 text-amber-100 font-bold text-xs flex items-center justify-center shadow">
                        3
                      </div>
                    </div>
                    <h4 className="font-bold text-sm text-white dawn:text-stone-900 truncate max-w-[140px] text-center font-rpg">
                      {sortedCharacters[2].profile.name}
                    </h4>
                    <span className="text-[11px] text-slate-400 dawn:text-stone-600 font-mono">
                      Lv.{sortedCharacters[2].stats.level} •{' '}
                      {sortedCharacters[2].stats.exp.toLocaleString()} EXP
                    </span>
                    <div className="w-full mt-3 h-20 rounded-t-2xl bg-gradient-to-t from-amber-950/80 to-amber-900/50 dawn:from-orange-200 dawn:to-amber-100 border-t-2 border-amber-600 flex items-center justify-center">
                      <Award className="w-7 h-7 text-amber-500 dawn:text-amber-700" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Full Champions Leaderboard Table */}
          <div className="bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 rounded-3xl overflow-hidden shadow-xl dawn:shadow-amber-900/10">
            <div className="p-4 sm:p-6 border-b border-slate-800 dawn:border-amber-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400 dawn:text-amber-600" />
                <h3 className="text-base font-bold text-white dawn:text-stone-900 font-rpg">
                  ROSTER OF CHAMPIONS ({sortedCharacters.length})
                </h3>
              </div>
              <span className="text-xs text-slate-400 dawn:text-stone-600">Sorted by Level &amp; EXP</span>
            </div>

            <div className="divide-y divide-slate-800/80 dawn:divide-amber-200/70">
              {sortedCharacters.map((char, idx) => {
                const rank = idx + 1;
                const isCurrent = char.profile.characterId === activeCharacterId;
                const completedCount = char.journey?.completedStages?.length || 0;
                const { title: systemTitle } = calculateLevelFromExp(char.stats.exp);
                const displayTitle = char.titles?.customTitle || systemTitle;

                return (
                  <div
                    key={char.profile.characterId}
                    className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                      isCurrent
                        ? 'bg-purple-950/30 dawn:bg-amber-50/90 border-l-4 border-l-purple-500 dawn:border-l-amber-500'
                        : 'hover:bg-slate-800/40 dawn:hover:bg-[#faf0df]'
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <div className="shrink-0">{getRankBadge(rank)}</div>

                      <div className="w-12 h-12 rounded-2xl bg-slate-950 dawn:bg-[#f3e7d3] border border-slate-700 dawn:border-amber-300/80 flex items-center justify-center shrink-0 shadow-inner">
                        {renderHeroIcon(char.profile.heroClass, 'w-6 h-6')}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-sm sm:text-base text-white dawn:text-stone-900 truncate font-rpg">
                            {char.profile.name}
                          </h4>
                          {char.profile.classGroup && (
                            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 dawn:bg-[#f3e7d3] text-slate-300 dawn:text-stone-700 border border-slate-700 dawn:border-amber-200 font-medium">
                              {char.profile.classGroup}
                            </span>
                          )}
                          {isCurrent && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 text-emerald-300 dawn:text-emerald-800 border border-emerald-500/40 dawn:border-emerald-300 font-bold flex items-center gap-1">
                              <UserCheck className="w-3 h-3" /> Active
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-purple-300/90 dawn:text-purple-800 font-medium flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-purple-400 dawn:text-purple-600" />
                            {displayTitle}
                          </span>
                          <span className="text-slate-600 dawn:text-stone-400 text-xs">•</span>
                          <span className="text-xs text-slate-400 dawn:text-stone-600">
                            {HERO_PORTRAITS[char.profile.heroClass]?.classNameEn}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-6 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800 dawn:border-amber-200/70">
                      <div className="text-left md:text-right">
                        <div className="flex items-center md:justify-end gap-1.5">
                          <span className="text-xs font-bold text-slate-400 dawn:text-stone-600 uppercase">Lv.</span>
                          <span className="text-base font-black text-teal-300 dawn:text-teal-800 font-mono">
                            {char.stats.level}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 dawn:text-stone-600 font-mono block">
                          {char.stats.exp.toLocaleString()} EXP
                        </span>
                      </div>

                      <div className="text-left md:text-right hidden sm:block">
                        <span className="text-[11px] text-slate-400 dawn:text-stone-600 block">Stages</span>
                        <span className="text-xs font-bold text-slate-200 dawn:text-stone-800 font-mono">
                          {completedCount} / {totalStages}
                        </span>
                      </div>

                      <div className="text-left md:text-right">
                        <span className="text-[11px] text-slate-400 dawn:text-stone-600 block">Gold</span>
                        <span className="text-xs font-bold text-amber-300 dawn:text-amber-800 font-mono flex items-center md:justify-end gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 fill-amber-500/30" />
                          {char.stats.gold.toLocaleString()}
                        </span>
                      </div>

                      <div>
                        {isCurrent ? (
                          <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800/80 dawn:bg-emerald-50 border border-slate-700/80 dawn:border-emerald-300 text-emerald-300 dawn:text-emerald-800 text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 dawn:text-emerald-600" />
                            Current
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              sound.playClick();
                              onSelectCharacter(char.profile.characterId);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                          >
                            <span>Play Hero</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* DEDICATED SPEEDRUN LEADERBOARD VIEW */
        <div className="space-y-7 animate-in fade-in duration-300">
          {/* Speedrun Summary KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/60 via-slate-900/90 to-slate-950/90 dawn:from-cyan-50 dawn:via-[#fffaf0] dawn:to-amber-50/60 border border-cyan-500/35 dawn:border-cyan-300 flex items-center gap-3 shadow-lg dawn:shadow-cyan-900/10">
              <div className="p-3 rounded-xl bg-cyan-500/15 dawn:bg-cyan-100 border border-cyan-400/40 dawn:border-cyan-300 text-cyan-300 dawn:text-cyan-700 shrink-0">
                <Timer className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 uppercase tracking-wider block font-medium">
                  Fastest Clear Overall
                </span>
                {speedrunSummary.overallFastest ? (
                  <>
                    <span className="text-xl font-black text-cyan-300 dawn:text-cyan-800 font-mono tabular-nums">
                      {formatSpeedrunTime(speedrunSummary.overallFastest.bestTimeMs)}
                    </span>
                    <span className="text-[11px] text-slate-300 dawn:text-stone-600 block truncate">
                      {speedrunSummary.overallFastest.characterName} · Ch.
                      {speedrunSummary.overallFastest.chapterId} S
                      {speedrunSummary.overallFastest.stageId}
                    </span>
                  </>
                ) : (
                  <span className="text-xl font-black text-slate-500 dawn:text-stone-500 font-mono">
                    --.--s
                  </span>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 flex items-center gap-3 shadow-lg dawn:shadow-amber-900/10">
              <div className="p-3 rounded-xl bg-amber-500/15 dawn:bg-amber-100 border border-amber-400/40 dawn:border-amber-300 text-amber-300 dawn:text-amber-700 shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 uppercase tracking-wider block font-medium">
                  Sub-12s Fast Clears
                </span>
                <span className="text-xl font-black text-amber-300 dawn:text-amber-800 font-mono tabular-nums">
                  {speedrunSummary.totalFastClears}
                </span>
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 block">
                  S+ / S / A speedrun medals
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 flex items-center gap-3 shadow-lg dawn:shadow-amber-900/10">
              <div className="p-3 rounded-xl bg-emerald-500/15 dawn:bg-emerald-100 border border-emerald-400/40 dawn:border-emerald-300 text-emerald-300 dawn:text-emerald-700 shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 uppercase tracking-wider block font-medium">
                  Timed Stages Logged
                </span>
                <span className="text-xl font-black text-emerald-300 dawn:text-emerald-800 font-mono tabular-nums">
                  {speedrunSummary.uniqueTimedStages} / {totalStages}
                </span>
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 block">
                  Across all 4 realms
                </span>
              </div>
            </div>
          </div>

          {/* Chapter Speedrun Champions Strip (All 4 Chapters) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs sm:text-sm font-black font-rpg uppercase tracking-wider text-cyan-300 dawn:text-cyan-900 flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-amber-400 dawn:text-amber-600" />
                <span>Fastest Record By Chapter</span>
              </h3>
              <span className="text-[11px] text-slate-400 dawn:text-stone-600">
                Click a chapter to filter
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {chapterRecords.map(({ chapter, fastest, timedStagesCount }) => {
                const isSelected = selectedChapterFilter === chapter.chapterId;
                return (
                  <button
                    key={chapter.chapterId}
                    type="button"
                    onClick={() => {
                      sound.playClick('tab');
                      setSelectedChapterFilter((prev) =>
                        prev === chapter.chapterId ? 'all' : chapter.chapterId
                      );
                    }}
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-br from-cyan-950/75 via-slate-900 to-slate-950 dawn:from-cyan-100/90 dawn:via-[#fffaf0] dawn:to-amber-50 border-cyan-400 dawn:border-cyan-500 ring-2 ring-cyan-400/40 shadow-lg'
                        : 'bg-slate-900/80 dawn:bg-[#fffaf0]/95 border-slate-800 dawn:border-amber-200/90 hover:border-cyan-500/50 dawn:hover:border-amber-400 shadow-md dawn:shadow-amber-900/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase border ${
                          CHAPTER_BADGE_STYLES[chapter.chapterId]
                        }`}
                      >
                        Ch. {chapter.chapterId}
                      </span>
                      <span className="text-[10px] font-mono tabular-nums text-slate-400 dawn:text-stone-500">
                        {timedStagesCount}/{chapter.stagesCount} timed
                      </span>
                    </div>

                    <div className="text-xs font-extrabold font-rpg text-white dawn:text-stone-900 truncate">
                      {chapter.shortName}
                    </div>

                    {fastest ? (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 dawn:border-amber-200/70">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-lg font-black font-mono tabular-nums text-cyan-300 dawn:text-cyan-800">
                            {formatSpeedrunTime(fastest.bestTimeMs)}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-md font-black border ${
                              SPEEDRUN_RANK_STYLES[fastest.rankTier]
                            }`}
                          >
                            {fastest.rankTier}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 dawn:text-stone-700 font-semibold truncate mt-1">
                          Stage {fastest.stageId} · {fastest.characterName}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 dawn:border-amber-200/70 text-[11px] text-slate-500 dawn:text-stone-500 italic">
                        No timed clear yet
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filterable Fastest Stage Clear Table */}
          <div className="bg-slate-900/85 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 rounded-3xl overflow-hidden shadow-xl dawn:shadow-amber-900/10">
            <div className="p-4 sm:p-5 border-b border-slate-800 dawn:border-amber-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-cyan-400 dawn:text-cyan-700" />
                <h3 className="text-base font-bold text-white dawn:text-stone-900 font-rpg">
                  FASTEST STAGE CLEARS ({displayedSpeedrunEntries.length})
                </h3>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {/* Chapter Filter Chips */}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setSelectedChapterFilter('all');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                    selectedChapterFilter === 'all'
                      ? 'bg-cyan-500/25 dawn:bg-cyan-600 border-cyan-400 dawn:border-cyan-600 text-cyan-100 dawn:text-white'
                      : 'bg-slate-950/75 dawn:bg-[#f3e7d3] border-slate-800 dawn:border-amber-200 text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900'
                  }`}
                >
                  All Chapters
                </button>
                {CHAPTERS.map((ch) => (
                  <button
                    key={ch.chapterId}
                    type="button"
                    onClick={() => {
                      sound.playClick('soft');
                      setSelectedChapterFilter(ch.chapterId);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      selectedChapterFilter === ch.chapterId
                        ? 'bg-cyan-500/25 dawn:bg-cyan-600 border-cyan-400 dawn:border-cyan-600 text-cyan-100 dawn:text-white'
                        : 'bg-slate-950/75 dawn:bg-[#f3e7d3] border-slate-800 dawn:border-amber-200 text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900'
                    }`}
                  >
                    Ch.{ch.chapterId}
                  </button>
                ))}

                {/* Boss Only Filter */}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setBossOnly((prev) => !prev);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer inline-flex items-center gap-1 ${
                    bossOnly
                      ? 'bg-amber-500/25 dawn:bg-amber-500 border-amber-400 dawn:border-amber-600 text-amber-200 dawn:text-white'
                      : 'bg-slate-950/75 dawn:bg-[#f3e7d3] border-slate-800 dawn:border-amber-200 text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900'
                  }`}
                >
                  <Crown className="w-3 h-3" />
                  <span>Bosses</span>
                </button>

                {/* Scope Toggle: Best Per Stage vs All Hero Runs */}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setStageScope((prev) =>
                      prev === 'best_per_stage' ? 'all_runs' : 'best_per_stage'
                    );
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold border bg-slate-950/75 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-800 hover:border-cyan-400/60 transition cursor-pointer inline-flex items-center gap-1"
                  title="Switch between fastest record per stage or every hero's stage times"
                >
                  <Filter className="w-3 h-3 text-cyan-400 dawn:text-cyan-700" />
                  <span>{stageScope === 'best_per_stage' ? 'Best / Stage' : 'All Hero Runs'}</span>
                </button>
              </div>
            </div>

            {displayedSpeedrunEntries.length === 0 ? (
              <div className="p-10 text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-3 bg-cyan-500/10 dawn:bg-cyan-100 border border-cyan-400/35 dawn:border-cyan-300 flex items-center justify-center text-cyan-300 dawn:text-cyan-700">
                  <Timer className="w-7 h-7" />
                </div>
                <h4 className="text-base font-black font-rpg text-white dawn:text-stone-900">
                  {allSpeedrunRuns.length === 0
                    ? 'No Speedrun Times Recorded Yet'
                    : 'No Matching Timed Runs Found'}
                </h4>
                <p className="text-xs sm:text-sm text-slate-400 dawn:text-stone-600 max-w-md mx-auto mt-1.5 leading-relaxed">
                  {allSpeedrunRuns.length === 0
                    ? 'Toggle Speedrun Mode on the Expedition Map and clear any stage to log your fastest completion time, unlock S+/S/A bonus Gold, and claim the #1 record!'
                    : 'Try selecting All Chapters or turning off the Bosses filter to see your recorded stage clear times.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80 dawn:divide-amber-200/70">
                {displayedSpeedrunEntries.slice(0, 50).map((entry, idx) => {
                  const rank = idx + 1;
                  const isCurrentHero = entry.characterId === activeCharacterId;
                  return (
                    <div
                      key={entry.key}
                      className={`p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                        isCurrentHero
                          ? 'bg-cyan-950/20 dawn:bg-cyan-50/70 border-l-4 border-l-cyan-400 dawn:border-l-cyan-500'
                          : 'hover:bg-slate-800/40 dawn:hover:bg-[#faf0df]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="shrink-0">{getRankBadge(rank)}</div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase border shrink-0 ${
                                CHAPTER_BADGE_STYLES[entry.chapterId]
                              }`}
                            >
                              Ch.{entry.chapterId} · {entry.chapterShortName}
                            </span>
                            {entry.isBoss && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/20 dawn:bg-amber-100 border border-amber-400/50 text-amber-300 dawn:text-amber-900 font-black uppercase inline-flex items-center gap-0.5 shrink-0">
                                <Crown className="w-2.5 h-2.5" /> Boss
                              </span>
                            )}
                            {entry.mode === 'challenge' && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-rose-500/15 dawn:bg-rose-100 border border-rose-400/40 text-rose-300 dawn:text-rose-800 font-bold uppercase shrink-0">
                                Challenge 2x
                              </span>
                            )}
                          </div>

                          <h4 className="font-bold text-sm text-white dawn:text-stone-900 truncate mt-1">
                            {entry.stageTitle}
                          </h4>

                          <div className="flex items-center gap-2 mt-1 flex-wrap text-xs text-slate-400 dawn:text-stone-600">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200 dawn:text-stone-800">
                              {renderHeroIcon(entry.heroClass, 'w-3.5 h-3.5')}
                              {entry.characterName}
                            </span>
                            {entry.classGroup && (
                              <span className="text-[11px] text-slate-400 dawn:text-stone-500">
                                ({entry.classGroup})
                              </span>
                            )}
                            {isCurrentHero && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 text-emerald-300 dawn:text-emerald-800 border border-emerald-500/40 font-bold">
                                Active Hero
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800 dawn:border-amber-200/70">
                        <span
                          className={`text-xs px-2.5 py-1 rounded-xl font-black border whitespace-nowrap ${
                            SPEEDRUN_RANK_STYLES[entry.rankTier]
                          }`}
                        >
                          {entry.rankTier} · {entry.tierLabel}
                        </span>

                        <div className="text-right min-w-[78px]">
                          <div className="text-lg font-black font-mono tabular-nums text-cyan-300 dawn:text-cyan-800 leading-tight">
                            {formatSpeedrunTime(entry.bestTimeMs)}
                          </div>
                          {entry.completedAt > 0 && (
                            <span className="text-[10px] text-slate-500 dawn:text-stone-500 font-mono">
                              {new Date(entry.completedAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Helpful Competitive Note */}
      <div className="mt-8 p-4 rounded-2xl bg-indigo-950/40 dawn:bg-amber-50/90 border border-indigo-500/20 dawn:border-amber-300/80 text-xs text-indigo-300/90 dawn:text-stone-700 leading-relaxed flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-indigo-400 dawn:text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-white dawn:text-stone-900 mb-0.5">Note from Your Guides:</p>
          <p>
            Every time you clear a stage and level up, your rank and fastest stage clear times are
            recorded automatically. Use <strong>&ldquo;Print Result&rdquo;</strong> to download an
            official certificate for your teacher, or use <strong>&ldquo;Export Save&rdquo;</strong>{' '}
            and <strong>&ldquo;Import Save&rdquo;</strong> to back up and compare records!
          </p>
        </div>
      </div>
    </div>
  );
};
