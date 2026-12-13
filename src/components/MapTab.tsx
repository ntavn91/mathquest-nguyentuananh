/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { CharacterData, GameMode, StageDefinition } from '../types/game';
import { CHAPTERS, STAGES_BY_CHAPTER } from '../data/chapters';
import {
  Check,
  Lock,
  Crown,
  Play,
  BookOpen,
  AlertCircle,
  Compass,
  Sparkles,
  CloudRain,
  CloudSnow,
  CloudFog,
  Flame,
  Printer,
  Filter,
  ScrollText,
  Timer,
  Zap,
  Swords,
  Shield,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { WeatherOverlay } from './WeatherOverlay';
import { ChapterStageMap } from './ChapterStageMap';
import { countClaimableDailyRewards } from '../data/dailyQuests';
import { formatSpeedrunTime } from '../data/speedrun';

interface StageEnemyMeta {
  recommendedLevel: number;
  enemyName: string;
  enemyCategory: string;
}

const CHAPTER_ENEMY_ROSTER: Record<number, { name: string; category: string }[]> = {
  1: [
    { name: 'Crystal Golem', category: 'Construct' },
    { name: 'Frost Sentinel', category: 'Elemental' },
    { name: 'Prism Wisp', category: 'Arcane Spirit' },
    { name: 'Shard Warden', category: 'Guardian' },
  ],
  2: [
    { name: 'Marble Automaton', category: 'Ancient Construct' },
    { name: 'Skyline Gargoyle', category: 'Stone Sentinel' },
    { name: 'Chrono Phantom', category: 'Astral Shade' },
    { name: 'Angle Archon', category: 'Geometric Guardian' },
  ],
  3: [
    { name: 'Spore Stalker', category: 'Venom Fiend' },
    { name: 'Mist Wraith', category: 'Shadow Spirit' },
    { name: 'Bog Hydra', category: 'Swamp Beast' },
    { name: 'Runic Hexmage', category: 'Hex Caster' },
  ],
  4: [
    { name: 'Gilded Minotaur', category: 'Vault Guardian' },
    { name: 'Astrolabe Sphinx', category: 'Riddle Warden' },
    { name: 'Solar Knight', category: 'Radiant Construct' },
    { name: 'Polynomial Drake', category: 'Elder Wyrm' },
  ],
};

function getStageCombatMeta(stage: StageDefinition, totalChapterStages: number): StageEnemyMeta {
  const levelBands: Record<number, [number, number]> = {
    1: [1, 4],
    2: [4, 7],
    3: [7, 10],
    4: [10, 12],
  };
  const [minLvl, maxLvl] = levelBands[stage.chapterId] || [1, 4];
  const ratio =
    totalChapterStages > 1 ? (stage.stageId - 1) / (totalChapterStages - 1) : 1;
  const recommendedLevel = stage.isBoss
    ? maxLvl
    : Math.min(maxLvl, Math.max(minLvl, Math.round(minLvl + ratio * (maxLvl - minLvl))));

  if (stage.isBoss) {
    return {
      recommendedLevel,
      enemyName: stage.bossName || 'Realm Boss',
      enemyCategory: stage.bossTitle ? `Boss · ${stage.bossTitle}` : 'Chapter Boss',
    };
  }

  const roster = CHAPTER_ENEMY_ROSTER[stage.chapterId] || CHAPTER_ENEMY_ROSTER[1];
  const enemy = roster[(stage.stageId - 1) % roster.length];
  return {
    recommendedLevel,
    enemyName: enemy.name,
    enemyCategory: enemy.category,
  };
}

interface MapTabProps {
  character: CharacterData;
  activeChapterId?: number;
  onSelectChapter?: (chapterId: number) => void;
  onChangeGameMode: (mode: GameMode) => void;
  onToggleSpeedrunMode?: () => void;
  onOpenResultReport: () => void;
  onEnterStage: (chapterId: number, stageId: number) => void;
  onOpenStoryIntro: (chapterId: number) => void;
  onOpenParallelWorld: () => void;
  onOpenDailyQuests?: () => void;
}

export const MapTab: React.FC<MapTabProps> = ({
  character,
  activeChapterId,
  onSelectChapter,
  onChangeGameMode,
  onToggleSpeedrunMode,
  onOpenResultReport,
  onEnterStage,
  onOpenStoryIntro,
  onOpenParallelWorld,
  onOpenDailyQuests,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<number>(
    activeChapterId || character.journey.chapterId || 1
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [hoveredTooltip, setHoveredTooltip] = useState<{
    stage: StageDefinition;
    rect: DOMRect;
  } | null>(null);
  const hideTooltipTimerRef = React.useRef<number | null>(null);

  const clearHideTooltipTimer = () => {
    if (hideTooltipTimerRef.current !== null) {
      window.clearTimeout(hideTooltipTimerRef.current);
      hideTooltipTimerRef.current = null;
    }
  };

  const handleNodeHover = (stage: StageDefinition | null, rect: DOMRect | null) => {
    clearHideTooltipTimer();
    if (stage && rect) {
      setHoveredTooltip({ stage, rect });
    } else {
      hideTooltipTimerRef.current = window.setTimeout(() => {
        setHoveredTooltip(null);
      }, 140);
    }
  };

  React.useEffect(() => {
    return () => clearHideTooltipTimer();
  }, []);

  React.useEffect(() => {
    if (activeChapterId && activeChapterId !== selectedChapterId) {
      setSelectedChapterId(activeChapterId);
    }
  }, [activeChapterId]);

  const [selectedStage, setSelectedStage] = useState<StageDefinition | null>(null);

  const currentMode: GameMode = character.gameMode === 'challenge' ? 'challenge' : 'normal';
  const pendingFailedQuestions = character.journey.failedQuestions.filter(
    (q) => q.status === 'pending'
  );
  const currentChapter = CHAPTERS.find((c) => c.chapterId === selectedChapterId) || CHAPTERS[0];
  const stages = STAGES_BY_CHAPTER[selectedChapterId] || [];

  // All 4 chapters are freely selectable so players can jump into any chapter they wish
  const isChapterUnlocked = (_chId: number): boolean => true;

  // Determine stage status within a chapter
  const getStageStatus = (stage: StageDefinition): 'completed' | 'current' | 'locked' => {
    const key = `${stage.chapterId}-${stage.stageId}`;
    if (character.journey.completedStages.includes(key)) {
      return 'completed';
    }
    if (stage.stageId === 1 && isChapterUnlocked(stage.chapterId)) {
      return 'current';
    }
    const prevKey = `${stage.chapterId}-${stage.stageId - 1}`;
    if (character.journey.completedStages.includes(prevKey)) {
      return 'current';
    }
    return 'locked';
  };

  // Optional topic filters for chapters with many stages (e.g. Chapter 1's 42 Grade 6 lessons)
  const categoryOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const s of stages) {
      if (s.category && !seen.has(s.category)) {
        seen.set(s.category, s.subtitle);
      }
    }
    return Array.from(seen.entries()).map(([key, label]) => ({ key, label }));
  }, [stages]);

  const filteredStages = useMemo(() => {
    if (selectedCategory === 'ALL' || categoryOptions.length === 0) return stages;
    return stages.filter((s) => s.category === selectedCategory);
  }, [stages, selectedCategory, categoryOptions.length]);

  const handleSelectStage = (stage: StageDefinition) => {
    sound.playClick();
    setSelectedStage(stage);
  };

  const handleStartStage = () => {
    if (!selectedStage) return;
    const status = getStageStatus(selectedStage);
    if (status === 'locked') return;

    if (selectedStage.isBoss) {
      sound.playBoss();
    } else {
      sound.playClick();
    }
    onEnterStage(selectedStage.chapterId, selectedStage.stageId);
  };

  // Reset category filter, clear hover tooltip, and auto-select current stage on chapter switch
  React.useEffect(() => {
    setSelectedCategory('ALL');
    setHoveredTooltip(null);
    const active = stages.find((s) => getStageStatus(s) === 'current') || stages[0];
    setSelectedStage(active);
  }, [selectedChapterId]);

  const weatherInfo: Record<
    number,
    { title: string; desc: string; icon: React.ReactNode; color: string }
  > = {
    1: {
      title: 'Crystalline Snowfall',
      desc: 'Luminous frost crystals drift gently across the Valley of Crystal Numbers',
      icon: <CloudSnow className="w-3.5 h-3.5 text-cyan-300 dawn:text-cyan-700" />,
      color: 'bg-cyan-950/60 dawn:bg-cyan-100/95 border-cyan-500/40 dawn:border-cyan-400 text-cyan-200 dawn:text-cyan-900',
    },
    2: {
      title: 'High-Altitude Clouds',
      desc: 'Drifting clouds sweep past the silent marble arches of The Abandoned City',
      icon: <CloudFog className="w-3.5 h-3.5 text-sky-300 dawn:text-sky-700" />,
      color: 'bg-sky-950/60 dawn:bg-sky-100/95 border-sky-400/40 dawn:border-sky-400 text-sky-200 dawn:text-sky-900',
    },
    3: {
      title: 'Mist Rain & Glowing Spores',
      desc: 'Soft drizzle and bioluminescent spores float over the Swamp of Whispering Mists',
      icon: <CloudRain className="w-3.5 h-3.5 text-purple-300 dawn:text-purple-700" />,
      color: 'bg-purple-950/60 dawn:bg-purple-100/95 border-purple-500/40 dawn:border-purple-400 text-purple-200 dawn:text-purple-900',
    },
    4: {
      title: 'Golden Wisdom Embers',
      desc: 'Radiant golden sparks and algebraic runes illuminate the Labyrinth of Golden Wisdom',
      icon: <Flame className="w-3.5 h-3.5 text-amber-300 dawn:text-amber-700" />,
      color: 'bg-amber-950/60 dawn:bg-amber-100/95 border-amber-500/40 dawn:border-amber-400 text-amber-200 dawn:text-amber-900',
    },
  };

  const chapterThemes: Record<
    number,
    {
      bgGradient: string;
      ambientAura: string;
      panelBg: string;
      panelBorder: string;
      compassIconColor: string;
      tabSelectedBg: string;
      tabText: string;
      nodeCurrent: string;
      nodeCurrentRing: string;
      nodeSelectedRing: string;
      actionBtnGradient: string;
      actionBtnText: string;
      storyBtnBorder: string;
      detailTitleColor: string;
      detailBorder: string;
      accentBadge: string;
    }
  > = {
    1: {
      bgGradient: 'from-slate-950/30 via-cyan-950/10 to-slate-950/45 dawn:from-amber-950/20 dawn:via-transparent dawn:to-amber-950/28',
      ambientAura: 'from-cyan-400/20 via-teal-500/10 to-transparent',
      panelBg: 'bg-[#061824]/78 dawn:bg-[#fffaf0]/92',
      panelBorder: 'border-cyan-400/35 dawn:border-cyan-500/50',
      compassIconColor: 'text-cyan-400 dawn:text-cyan-700',
      tabSelectedBg:
        'bg-gradient-to-r from-cyan-950/88 to-blue-950/88 dawn:from-cyan-100/95 dawn:to-sky-100/95 border-cyan-400 dawn:border-cyan-600 shadow-lg shadow-cyan-950/60 dawn:shadow-cyan-900/15',
      tabText: 'text-cyan-300 dawn:text-cyan-800',
      nodeCurrent:
        'bg-gradient-to-br from-cyan-500 to-blue-700 border-2 border-cyan-300 text-white shadow-xl shadow-cyan-950/60',
      nodeCurrentRing: 'ring-4 ring-cyan-400/40 animate-pulse',
      nodeSelectedRing: 'ring-4 ring-cyan-300',
      actionBtnGradient:
        'bg-gradient-to-r from-cyan-500 via-teal-600 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-xl shadow-cyan-950/60 dawn:shadow-cyan-900/25',
      actionBtnText: 'text-white',
      storyBtnBorder: 'bg-cyan-950/70 dawn:bg-[#fffaf0]/92 hover:bg-cyan-900/75 dawn:hover:bg-cyan-50 border-cyan-400/45 dawn:border-cyan-500/60 text-cyan-100 dawn:text-cyan-900',
      detailTitleColor: 'text-cyan-300 dawn:text-cyan-800',
      detailBorder: 'border-cyan-400/45 dawn:border-cyan-400/75 shadow-2xl shadow-cyan-950/50 dawn:shadow-amber-950/15',
      accentBadge: 'bg-cyan-500/20 dawn:bg-cyan-100 text-cyan-200 dawn:text-cyan-900 border-cyan-400/40 dawn:border-cyan-400',
    },
    2: {
      bgGradient: 'from-slate-950/28 via-sky-950/10 to-slate-950/45 dawn:from-amber-950/20 dawn:via-transparent dawn:to-amber-950/28',
      ambientAura: 'from-sky-400/20 via-amber-400/10 to-transparent',
      panelBg: 'bg-[#081830]/78 dawn:bg-[#fffaf0]/92',
      panelBorder: 'border-sky-400/35 dawn:border-sky-500/50',
      compassIconColor: 'text-sky-300 dawn:text-sky-700',
      tabSelectedBg:
        'bg-gradient-to-r from-sky-950/88 to-indigo-950/88 dawn:from-sky-100/95 dawn:to-indigo-100/95 border-sky-400 dawn:border-sky-600 shadow-lg shadow-sky-950/60 dawn:shadow-sky-900/15',
      tabText: 'text-sky-300 dawn:text-sky-800',
      nodeCurrent:
        'bg-gradient-to-br from-sky-500 to-indigo-700 border-2 border-sky-300 text-white shadow-xl shadow-sky-950/60',
      nodeCurrentRing: 'ring-4 ring-sky-400/40 animate-pulse',
      nodeSelectedRing: 'ring-4 ring-sky-300',
      actionBtnGradient:
        'bg-gradient-to-r from-sky-500 via-indigo-600 to-blue-700 hover:from-sky-400 hover:to-indigo-500 shadow-xl shadow-sky-950/60 dawn:shadow-sky-900/25',
      actionBtnText: 'text-white',
      storyBtnBorder: 'bg-sky-950/70 dawn:bg-[#fffaf0]/92 hover:bg-sky-900/75 dawn:hover:bg-sky-50 border-sky-400/45 dawn:border-sky-500/60 text-sky-100 dawn:text-sky-900',
      detailTitleColor: 'text-sky-300 dawn:text-sky-800',
      detailBorder: 'border-sky-400/45 dawn:border-sky-400/75 shadow-2xl shadow-sky-950/50 dawn:shadow-amber-950/15',
      accentBadge: 'bg-sky-500/20 dawn:bg-sky-100 text-sky-200 dawn:text-sky-900 border-sky-400/40 dawn:border-sky-400',
    },
    3: {
      bgGradient: 'from-slate-950/28 via-purple-950/12 to-slate-950/48 dawn:from-amber-950/20 dawn:via-transparent dawn:to-amber-950/28',
      ambientAura: 'from-purple-400/20 via-fuchsia-500/10 to-transparent',
      panelBg: 'bg-[#170824]/78 dawn:bg-[#fffaf0]/92',
      panelBorder: 'border-purple-400/35 dawn:border-purple-500/50',
      compassIconColor: 'text-purple-300 dawn:text-purple-700',
      tabSelectedBg:
        'bg-gradient-to-r from-purple-950/88 to-fuchsia-950/88 dawn:from-purple-100/95 dawn:to-fuchsia-100/95 border-purple-400 dawn:border-purple-600 shadow-lg shadow-purple-950/60 dawn:shadow-purple-900/15',
      tabText: 'text-purple-300 dawn:text-purple-800',
      nodeCurrent:
        'bg-gradient-to-br from-purple-600 to-fuchsia-700 border-2 border-purple-300 text-white shadow-xl shadow-purple-950/60',
      nodeCurrentRing: 'ring-4 ring-purple-400/40 animate-pulse',
      nodeSelectedRing: 'ring-4 ring-purple-300',
      actionBtnGradient:
        'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-700 hover:from-purple-500 hover:to-fuchsia-500 shadow-xl shadow-purple-950/60 dawn:shadow-purple-900/25',
      actionBtnText: 'text-white',
      storyBtnBorder: 'bg-purple-950/70 dawn:bg-[#fffaf0]/92 hover:bg-purple-900/75 dawn:hover:bg-purple-50 border-purple-400/45 dawn:border-purple-500/60 text-purple-100 dawn:text-purple-900',
      detailTitleColor: 'text-purple-300 dawn:text-purple-800',
      detailBorder: 'border-purple-400/45 dawn:border-purple-400/75 shadow-2xl shadow-purple-950/50 dawn:shadow-amber-950/15',
      accentBadge: 'bg-purple-500/20 dawn:bg-purple-100 text-purple-200 dawn:text-purple-900 border-purple-400/40 dawn:border-purple-400',
    },
    4: {
      bgGradient: 'from-slate-950/28 via-amber-950/12 to-slate-950/48 dawn:from-amber-950/20 dawn:via-transparent dawn:to-amber-950/28',
      ambientAura: 'from-amber-400/20 via-orange-500/10 to-transparent',
      panelBg: 'bg-[#1c0f03]/78 dawn:bg-[#fffaf0]/92',
      panelBorder: 'border-amber-400/35 dawn:border-amber-500/55',
      compassIconColor: 'text-amber-300 dawn:text-amber-700',
      tabSelectedBg:
        'bg-gradient-to-r from-amber-950/88 to-orange-950/88 dawn:from-amber-100/95 dawn:to-orange-100/95 border-amber-400 dawn:border-amber-600 shadow-lg shadow-amber-950/60 dawn:shadow-amber-900/15',
      tabText: 'text-amber-300 dawn:text-amber-900',
      nodeCurrent:
        'bg-gradient-to-br from-amber-500 to-orange-700 border-2 border-amber-300 text-white shadow-xl shadow-amber-950/60',
      nodeCurrentRing: 'ring-4 ring-amber-400/40 animate-pulse',
      nodeSelectedRing: 'ring-4 ring-amber-300',
      actionBtnGradient:
        'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:from-amber-300 hover:to-yellow-400 shadow-xl shadow-amber-950/60 dawn:shadow-amber-900/25',
      actionBtnText: 'text-slate-950 font-black',
      storyBtnBorder: 'bg-amber-950/70 dawn:bg-[#fffaf0]/92 hover:bg-amber-900/75 dawn:hover:bg-amber-50 border-amber-400/45 dawn:border-amber-500/60 text-amber-100 dawn:text-amber-900',
      detailTitleColor: 'text-amber-300 dawn:text-amber-800',
      detailBorder: 'border-amber-400/45 dawn:border-amber-400/80 shadow-2xl shadow-amber-950/50 dawn:shadow-amber-950/15',
      accentBadge: 'bg-amber-500/20 dawn:bg-amber-100 text-amber-200 dawn:text-amber-900 border-amber-400/40 dawn:border-amber-400',
    },
  };

  const currentWeather = weatherInfo[selectedChapterId] || weatherInfo[1];
  const theme = chapterThemes[selectedChapterId] || chapterThemes[1];
  const claimableDailyCount = countClaimableDailyRewards(character.dailyQuests);

  return (
    <div className="relative w-full min-h-[calc(100vh-80px)] pb-28 md:pb-12 flex flex-col justify-between overflow-hidden">
      {/* Crisp 4K 3D Chapter Background Image */}
      <img
        src={currentChapter.bgImage}
        alt={currentChapter.name}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover transition-all duration-700 pointer-events-none"
        style={{
          opacity: 0.98,
          filter: 'contrast(1.06) brightness(1.02) saturate(1.08)',
        }}
      />
      <div
        className={`absolute inset-0 bg-gradient-to-b ${theme.bgGradient} transition-all duration-700 pointer-events-none`}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(2,6,23,0.48)_100%)] pointer-events-none transition-all duration-700" />
      <div
        className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-[750px] h-[550px] rounded-full bg-radial ${theme.ambientAura} blur-3xl pointer-events-none transition-all duration-700 opacity-50`}
      />

      {/* Dynamic Thematic Weather Layer */}
      <WeatherOverlay chapterId={selectedChapterId} />

      {/* Chapter Selection Bar */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-6">
        <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
          <div className="dawn:bg-[#fffaf0]/86 dawn:backdrop-blur-md dawn:px-4 dawn:py-3 dawn:rounded-2xl dawn:border dawn:border-amber-300/70 dawn:shadow-lg dawn:shadow-amber-950/15 transition-all">
            <h2 className="text-xl sm:text-2xl font-black font-rpg text-white dawn:text-stone-900 tracking-wide flex items-center gap-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] dawn:drop-shadow-none">
              <Compass className={`w-6 h-6 ${theme.compassIconColor}`} />
              <span>{currentChapter.name}</span>
            </h2>
            <p className="text-xs text-slate-300 dawn:text-stone-700 max-w-xl mt-1">{currentChapter.description}</p>
            {/* Thematic Atmospheric Weather Badge */}
            <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1 rounded-xl border border-slate-700/60 dawn:border-amber-300/80 bg-slate-950/40 dawn:bg-[#f3e7d3]/90 text-xs font-semibold backdrop-blur-md shadow-lg shadow-black/30 dawn:shadow-amber-950/10 transition-all animate-in fade-in">
              <div
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg border ${currentWeather.color}`}
              >
                {currentWeather.icon}
                <span>{currentWeather.title}</span>
              </div>
              <span className="hidden sm:inline text-[11px] text-slate-300 dawn:text-stone-700 opacity-90">
                {currentWeather.desc}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* 2-Mode Toggle: Normal vs Challenge (2x Rewards) */}
            <div className="flex items-center p-1 rounded-xl bg-slate-950/85 dawn:bg-[#fffaf0]/92 border border-slate-700/80 dawn:border-amber-300/80 backdrop-blur-md shadow-lg">
              <button
                onClick={() => {
                  sound.playClick();
                  onChangeGameMode('normal');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentMode === 'normal'
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
                }`}
                title="Normal Mode: 1x standard rewards & full clues"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Normal (1x)</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  onChangeGameMode('challenge');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentMode === 'challenge'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-900/40'
                    : 'text-slate-400 dawn:text-stone-600 hover:text-amber-300 dawn:hover:text-amber-800'
                }`}
                title="Challenge Mode: Double EXP & Gold rewards (2x)!"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Challenge (2x)</span>
              </button>
            </div>

            {/* Speedrun Timer Mode Toggle */}
            {onToggleSpeedrunMode && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onToggleSpeedrunMode();
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold backdrop-blur-md cursor-pointer transition-all shadow-lg active:scale-95 ${
                  character.speedrunMode
                    ? 'bg-gradient-to-r from-cyan-500/90 to-teal-500/90 border-cyan-200 text-slate-950 shadow-cyan-500/35'
                    : 'bg-slate-950/80 dawn:bg-[#fffaf0]/92 hover:bg-cyan-950/70 dawn:hover:bg-cyan-50 border-slate-700/80 dawn:border-amber-300/80 hover:border-cyan-400/50 text-slate-300 dawn:text-stone-700 hover:text-cyan-200 dawn:hover:text-cyan-900'
                }`}
                title="Speedrun Timer Mode: Track stage clear times and earn bonus Gold for fast clears!"
              >
                <Timer className="w-4 h-4" />
                <span>{character.speedrunMode ? 'Speedrun: ON' : 'Speedrun Timer'}</span>
              </button>
            )}

            {/* Rotating Daily Quests Board Button */}
            {onOpenDailyQuests && (
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenDailyQuests();
                }}
                className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold backdrop-blur-md cursor-pointer transition-all shadow-lg active:scale-95 ${
                  claimableDailyCount > 0
                    ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 border-amber-200 text-slate-950 shadow-amber-500/35'
                    : 'bg-slate-950/75 dawn:bg-[#fffaf0]/92 hover:bg-amber-950/70 dawn:hover:bg-amber-50 border-amber-400/50 dawn:border-amber-400/80 text-amber-200 dawn:text-amber-900'
                }`}
                title="Complete rotating Daily Math Quests for bonus Gold & EXP"
              >
                <ScrollText
                  className={`w-4 h-4 ${claimableDailyCount > 0 ? 'text-slate-950' : 'text-amber-300 dawn:text-amber-700'}`}
                />
                <span>Daily Quests</span>
                {claimableDailyCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-md bg-slate-950 text-amber-300 text-[10px] font-black font-mono tabular-nums">
                    {claimableDailyCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => {
                sound.playClick();
                onOpenStoryIntro(selectedChapterId);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold backdrop-blur-md cursor-pointer transition-all ${theme.storyBtnBorder}`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Chapter Lore</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onOpenResultReport();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 dawn:bg-amber-100/95 hover:bg-amber-500/30 dawn:hover:bg-amber-200 border border-amber-400/50 dawn:border-amber-400 text-amber-100 dawn:text-amber-900 text-xs font-bold backdrop-blur-md cursor-pointer transition-all shadow-md"
              title="Print or download certificate for your teacher"
            >
              <Printer className="w-4 h-4 text-amber-300 dawn:text-amber-700" />
              <span>Print Result</span>
            </button>

            {pendingFailedQuestions.length > 0 && (
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenParallelWorld();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-900/80 to-rose-900/80 dawn:from-rose-100 dawn:to-red-100 hover:from-red-800/85 hover:to-rose-800/85 dawn:hover:from-rose-200 dawn:hover:to-red-200 border border-red-500/60 dawn:border-rose-400 text-red-100 dawn:text-rose-900 text-xs font-bold backdrop-blur-md cursor-pointer transition-all shadow-lg shadow-red-950/40 dawn:shadow-rose-900/15"
              >
                <AlertCircle className="w-4 h-4 text-red-300 dawn:text-rose-700" />
                <span>Parallel World ({pendingFailedQuestions.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Chapter Tabs (All Unlocked - Free Chapter Selection) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {CHAPTERS.map((ch) => {
            const isSelected = ch.chapterId === selectedChapterId;
            const chStages = STAGES_BY_CHAPTER[ch.chapterId] || [];
            const chTotal = chStages.length;
            const completedCount = chStages.filter((s) =>
              character.journey.completedStages.includes(`${ch.chapterId}-${s.stageId}`)
            ).length;

            return (
              <button
                key={ch.chapterId}
                onClick={() => {
                  sound.playClick();
                  setSelectedChapterId(ch.chapterId);
                  onSelectChapter?.(ch.chapterId);
                }}
                className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer backdrop-blur-md ${
                  isSelected
                    ? theme.tabSelectedBg
                    : 'bg-slate-900/75 dawn:bg-[#fffaf0]/88 border-slate-700/80 dawn:border-amber-300/75 hover:border-slate-500 dawn:hover:border-amber-500 hover:bg-slate-800/75 dawn:hover:bg-[#fffaf0]'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className={`font-bold ${isSelected ? theme.tabText : 'text-slate-400 dawn:text-stone-500'}`}>
                    CHAPTER 0{ch.chapterId}
                  </span>
                  {completedCount >= chTotal && chTotal > 0 ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400 dawn:text-emerald-700" />
                  ) : (
                    <span className="text-[10px] text-teal-400 dawn:text-teal-700 font-mono font-bold">
                      {completedCount}/{chTotal}
                    </span>
                  )}
                </div>
                <div className="font-bold text-sm text-white dawn:text-stone-900 truncate">{ch.shortName}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Nodes Pathway & Selected Stage Details Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-auto">
        {/* Left Column: Transparent Connected Expedition Map over 4K 3D Chapter Backdrop */}
        <div
          className={`lg:col-span-8 bg-slate-950/15 dawn:bg-[#fffaf0]/12 backdrop-blur-[1.5px] border ${theme.panelBorder} rounded-3xl overflow-hidden shadow-[0_20px_55px_rgba(2,6,23,0.55)] dawn:shadow-[0_20px_50px_rgba(68,40,12,0.22)] transition-all duration-500`}
        >
          {/* Compact Frosted Map Header Bar */}
          <div className="px-4 sm:px-6 py-3.5 bg-slate-950/60 dawn:bg-[#fffaf0]/90 backdrop-blur-md border-b border-white/10 dawn:border-amber-300/70">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-200 dawn:text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
                EXPEDITION MAP ({filteredStages.length} STAGES)
              </span>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-teal-300 dawn:text-teal-800 font-mono text-[11px] font-semibold">
                  <Compass className="w-3.5 h-3.5 text-teal-300 dawn:text-teal-700" />
                  {currentMode === 'challenge'
                    ? 'Challenge Mode: 2x EXP & Gold'
                    : 'Connected Expedition Trail'}
                </span>
                <span className="text-amber-300 dawn:text-amber-800 font-bold flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" /> Stage {stages.length} Boss
                </span>
              </div>
            </div>

            {/* Topic Filter Bar for Chapters with Multiple Topics */}
            {categoryOptions.length > 1 && (
              <div className="mt-3 pt-2.5 border-t border-white/10 dawn:border-amber-200/80 flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-slate-300 dawn:text-stone-700 mr-1 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Topic:
                </span>
                <button
                  onClick={() => {
                    sound.playClick();
                    setSelectedCategory('ALL');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    selectedCategory === 'ALL'
                      ? 'bg-cyan-500/30 dawn:bg-cyan-100 border-cyan-300 dawn:border-cyan-500 text-cyan-100 dawn:text-cyan-900'
                      : 'bg-slate-950/70 dawn:bg-[#f3e7d3] border-slate-700/80 dawn:border-amber-300/70 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950'
                  }`}
                >
                  All ({stages.length})
                </button>
                {categoryOptions.map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => {
                      sound.playClick();
                      setSelectedCategory(cat.key);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      selectedCategory === cat.key
                        ? 'bg-cyan-500/30 dawn:bg-cyan-100 border-cyan-300 dawn:border-cyan-500 text-cyan-100 dawn:text-cyan-900'
                        : 'bg-slate-950/70 dawn:bg-[#f3e7d3] border-slate-700/80 dawn:border-amber-300/70 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Transparent Winding Map Surface with Connected SVG Paths & Themed Stage Frames */}
          <div className="p-3 sm:p-5 max-h-[580px] overflow-y-auto">
            <ChapterStageMap
              chapterId={selectedChapterId}
              stages={filteredStages}
              selectedStageId={selectedStage?.stageId ?? null}
              getStageStatus={getStageStatus}
              onSelectStage={handleSelectStage}
              onHoverStage={handleNodeHover}
            />
          </div>
        </div>

        {/* Right Column: Stage Detail Action Panel (Sticky on Desktop) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          {selectedStage ? (
            <div
              className={`${theme.panelBg} backdrop-blur-md border ${theme.detailBorder} rounded-3xl p-6 shadow-2xl animate-in fade-in transition-all duration-500`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`text-xs uppercase tracking-wider font-bold ${theme.detailTitleColor}`}
                >
                  STAGE DETAILS
                </span>
                {getStageStatus(selectedStage) === 'completed' && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 text-emerald-300 dawn:text-emerald-800 border border-emerald-500/30 dawn:border-emerald-400 font-semibold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Cleared
                  </span>
                )}
                {getStageStatus(selectedStage) === 'current' && (
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border ${theme.accentBadge} font-semibold flex items-center gap-1`}
                  >
                    <Sparkles className="w-3 h-3 text-amber-300 dawn:text-amber-600" /> Ready
                  </span>
                )}
                {getStageStatus(selectedStage) === 'locked' && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 dawn:bg-[#efe2cc] text-slate-500 dawn:text-stone-600 border border-slate-700 dawn:border-amber-300/70 font-semibold flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Locked
                  </span>
                )}
              </div>

              <h4 className="text-xl font-bold font-rpg text-white dawn:text-stone-900 mb-1">{selectedStage.title}</h4>
              <p className="text-xs text-amber-300 dawn:text-amber-800 font-semibold mb-3">
                Topic: {selectedStage.subtitle}
              </p>

              {/* Recommended Level & Enemy Type Row */}
              {(() => {
                const meta = getStageCombatMeta(selectedStage, stages.length);
                const levelDelta = character.stats.level - meta.recommendedLevel;
                const levelTone =
                  levelDelta >= 0
                    ? 'text-emerald-300 dawn:text-emerald-800 border-emerald-500/35 dawn:border-emerald-400 bg-emerald-950/40 dawn:bg-emerald-50'
                    : levelDelta === -1
                    ? 'text-amber-300 dawn:text-amber-800 border-amber-500/35 dawn:border-amber-400 bg-amber-950/40 dawn:bg-amber-50'
                    : 'text-rose-300 dawn:text-rose-800 border-rose-500/35 dawn:border-rose-400 bg-rose-950/40 dawn:bg-rose-50';
                return (
                  <div className="grid grid-cols-2 gap-2 mb-3.5 text-[11px]">
                    <div className={`px-2.5 py-2 rounded-xl border ${levelTone}`}>
                      <span className="text-[10px] uppercase tracking-wider opacity-80 block">
                        Rec. Level
                      </span>
                      <span className="font-bold font-mono tabular-nums flex items-center gap-1 mt-0.5">
                        <Shield className="w-3.5 h-3.5 shrink-0" />
                        Lv.{meta.recommendedLevel}
                        <span className="text-[10px] font-sans opacity-90">
                          ({levelDelta >= 0 ? 'Ready' : levelDelta === -1 ? 'Tough' : 'Risky'})
                        </span>
                      </span>
                    </div>
                    <div className="px-2.5 py-2 rounded-xl border border-slate-700/80 dawn:border-amber-200/90 bg-slate-950/70 dawn:bg-[#f3e7d3]/85 text-slate-200 dawn:text-stone-900">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 block">
                        Enemy Type
                      </span>
                      <span className="font-bold flex items-center gap-1 mt-0.5 truncate" title={`${meta.enemyName} (${meta.enemyCategory})`}>
                        <Swords className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-700 shrink-0" />
                        <span className="truncate">{meta.enemyName}</span>
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="p-4 rounded-xl bg-slate-950/70 dawn:bg-[#f3e7d3]/85 border border-slate-800 dawn:border-amber-200/90 text-xs text-slate-300 dawn:text-stone-700 leading-relaxed mb-4">
                {selectedStage.description}
              </div>

              {/* Active Reward Preview Box */}
              <div
                className={`p-3 rounded-xl border text-xs mb-4 flex items-center justify-between ${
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
                <span className="font-mono font-bold">
                  {getStageStatus(selectedStage) === 'completed'
                    ? currentMode === 'challenge'
                      ? '+20 EXP / +20G'
                      : '+10 EXP / +10G'
                    : currentMode === 'challenge'
                    ? '+200 EXP / +200G'
                    : '+100 EXP / +100G'}
                </span>
              </div>

              {/* Speedrun Timer Info & Personal Best Box */}
              {(() => {
                const stgKey = `${selectedStage.chapterId}-${selectedStage.stageId}`;
                const stgBestMs = character.records?.stageHistory?.[stgKey]?.bestTimeMs;
                const isReplay = getStageStatus(selectedStage) === 'completed';
                const mult = currentMode === 'challenge' ? 2 : 1;
                if (!character.speedrunMode && !stgBestMs) return null;

                return (
                  <div className="p-3 rounded-xl border border-cyan-500/35 dawn:border-cyan-400/80 bg-cyan-950/40 dawn:bg-cyan-50/90 text-xs mb-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-cyan-200 dawn:text-cyan-900 flex items-center gap-1.5">
                        <Timer className="w-3.5 h-3.5 text-cyan-300 dawn:text-cyan-700" />
                        <span>{character.speedrunMode ? 'Speedrun Timer Active' : 'Stage Speed Record'}</span>
                      </span>
                      {stgBestMs && (
                        <span className="font-mono font-black tabular-nums text-amber-300 dawn:text-amber-800">
                          Best: {formatSpeedrunTime(stgBestMs)}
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
                );
              })()}

              {/* Boss Showcase Card in details */}
              {selectedStage.isBoss && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/80 via-purple-950/80 to-slate-950 dawn:from-amber-100 dawn:via-orange-50 dawn:to-purple-100 border-2 border-amber-400/80 dawn:border-amber-500 shadow-xl text-amber-200 dawn:text-amber-950 text-xs mb-5 flex items-center gap-3.5 relative overflow-hidden">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-amber-400 dawn:border-amber-500 shrink-0 shadow-lg relative bg-slate-900 animate-idle-breathe">
                    {selectedStage.bossImage ? (
                      <img
                        src={selectedStage.bossImage}
                        alt={selectedStage.bossName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-amber-400">
                        <Crown className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-amber-300 dawn:text-amber-900 font-bold text-sm">
                      <Crown className="w-4 h-4 text-amber-400 dawn:text-amber-600" />
                      <span>{selectedStage.bossName}</span>
                    </div>
                    <p className="text-[11px] text-amber-200/90 dawn:text-purple-900 font-medium">
                      {selectedStage.bossTitle}
                    </p>
                    <p className="text-[10px] text-slate-300 dawn:text-stone-700 mt-0.5">
                      Final Boss Battle · Triumph to liberate the entire realm!
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <button
                  disabled={getStageStatus(selectedStage) === 'locked'}
                  onClick={handleStartStage}
                  className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                    getStageStatus(selectedStage) === 'locked'
                      ? 'bg-slate-800 dawn:bg-[#e8dcc8] text-slate-600 dawn:text-stone-500 border border-slate-800 dawn:border-amber-300/60 cursor-not-allowed'
                      : selectedStage.isBoss
                      ? 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-500 hover:to-orange-500 text-white shadow-xl shadow-amber-950/50 dawn:shadow-amber-900/25'
                      : `${theme.actionBtnGradient} ${theme.actionBtnText}`
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {getStageStatus(selectedStage) === 'completed'
                      ? 'REPLAY THIS STAGE'
                      : selectedStage.isBoss
                      ? 'CHALLENGE BOSS'
                      : 'ENTER STAGE →'}
                  </span>
                </button>

                {getStageStatus(selectedStage) === 'locked' && (
                  <p className="text-center text-xs text-slate-400 dawn:text-stone-600">
                    Clear Stage {selectedStage.stageId - 1} in this chapter to unlock this stage.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/60 dawn:bg-[#fffaf0]/90 border border-slate-800 dawn:border-amber-300/70 rounded-3xl p-8 text-center text-slate-500 dawn:text-stone-600">
              <p className="text-sm">Select a stage on the map to inspect its details.</p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Hover Tooltip for Map Stage Nodes (Viewport-Clamped, Never Clipped) */}
      {hoveredTooltip && (() => {
        const { stage, rect } = hoveredTooltip;
        const status = getStageStatus(stage);
        const meta = getStageCombatMeta(stage, stages.length);
        const stgKey = `${stage.chapterId}-${stage.stageId}`;
        const bestTimeMs = character.records?.stageHistory?.[stgKey]?.bestTimeMs;
        const levelDelta = character.stats.level - meta.recommendedLevel;
        const readinessLabel =
          levelDelta >= 0 ? 'Ready' : levelDelta === -1 ? 'Challenging' : 'High Risk';
        const readinessClass =
          levelDelta >= 0
            ? 'text-emerald-300 dawn:text-emerald-700'
            : levelDelta === -1
            ? 'text-amber-300 dawn:text-amber-700'
            : 'text-rose-300 dawn:text-rose-700';

        const tooltipWidth = 288;
        const margin = 12;
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const centerX = rect.left + rect.width / 2;
        const clampedLeft = Math.min(
          Math.max(margin, centerX - tooltipWidth / 2),
          Math.max(margin, vw - tooltipWidth - margin)
        );
        const showBelow = rect.top < 250;
        const topPos = showBelow ? rect.bottom + 12 : rect.top - 12;

        return (
          <div
            role="tooltip"
            onMouseEnter={clearHideTooltipTimer}
            onMouseLeave={() => handleNodeHover(null, null)}
            className="fixed z-50 w-72 rounded-2xl bg-[#0e1729]/96 dawn:bg-[#fffaf0]/98 backdrop-blur-xl border border-slate-600/80 dawn:border-amber-400/85 shadow-[0_20px_50px_rgba(2,6,23,0.85)] dawn:shadow-[0_20px_50px_rgba(68,40,12,0.25)] p-3.5 text-left animate-in fade-in zoom-in-95 duration-150"
            style={{
              left: `${clampedLeft}px`,
              top: `${topPos}px`,
              transform: showBelow ? 'translateY(0)' : 'translateY(-100%)',
            }}
          >
            {/* Header Badges */}
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                  stage.isBoss
                    ? 'bg-amber-500/20 dawn:bg-amber-100 border-amber-400/60 dawn:border-amber-400 text-amber-300 dawn:text-amber-900'
                    : 'bg-slate-800/90 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300/80 text-slate-200 dawn:text-stone-800'
                }`}
              >
                {stage.isBoss ? `Stage ${stage.stageId} · Boss` : `Stage ${stage.stageId}`}
              </span>

              {status === 'completed' ? (
                <span className="text-[10px] font-bold text-emerald-300 dawn:text-emerald-700 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Cleared
                </span>
              ) : status === 'current' ? (
                <span className="text-[10px] font-bold text-cyan-300 dawn:text-teal-700 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300 dawn:text-amber-600" /> Available
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-500 dawn:text-stone-500 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>

            {/* Stage Title & Topic */}
            <h5 className="text-sm font-black font-rpg text-white dawn:text-stone-900 leading-snug">
              {stage.title}
            </h5>
            <p className="text-[11px] text-amber-300 dawn:text-amber-800 font-semibold mt-0.5 truncate">
              Topic: {stage.subtitle}
            </p>
            <p className="text-[11px] text-slate-300 dawn:text-stone-700 leading-snug mt-1.5 line-clamp-2">
              {stage.description}
            </p>

            {/* Recommended Level & Enemy Type Chips */}
            <div className="grid grid-cols-2 gap-1.5 mt-3 pt-2.5 border-t border-slate-700/70 dawn:border-amber-200/90">
              <div className="p-2 rounded-xl bg-slate-950/80 dawn:bg-[#f3e7d3]/85 border border-slate-800 dawn:border-amber-200/80">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 font-bold">
                  Recommended
                </div>
                <div className={`text-xs font-black font-mono tabular-nums mt-0.5 ${readinessClass}`}>
                  Lv.{meta.recommendedLevel}{' '}
                  <span className="font-sans text-[10px] font-semibold">· {readinessLabel}</span>
                </div>
              </div>

              <div className="p-2 rounded-xl bg-slate-950/80 dawn:bg-[#f3e7d3]/85 border border-slate-800 dawn:border-amber-200/80">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 dawn:text-stone-600 font-bold">
                  Enemy Type
                </div>
                <div className="text-xs font-bold text-white dawn:text-stone-900 mt-0.5 truncate" title={meta.enemyName}>
                  {meta.enemyName}
                </div>
                <div className="text-[10px] text-amber-300/85 dawn:text-amber-800 truncate">{meta.enemyCategory}</div>
              </div>
            </div>

            {/* Speedrun Best Time (if recorded) */}
            {bestTimeMs && (
              <div className="mt-2 flex items-center justify-between px-2.5 py-1 rounded-lg bg-cyan-950/55 dawn:bg-cyan-50 border border-cyan-500/35 dawn:border-cyan-400/70 text-[11px]">
                <span className="text-cyan-200 dawn:text-cyan-900 font-semibold flex items-center gap-1">
                  <Timer className="w-3 h-3 text-cyan-300 dawn:text-cyan-700" />
                  Personal Best
                </span>
                <span className="font-mono font-black tabular-nums text-amber-300 dawn:text-amber-800">
                  {formatSpeedrunTime(bestTimeMs)}
                </span>
              </div>
            )}

            {/* Interactive Footer Actions */}
            <div className="mt-2.5 pt-2 border-t border-slate-800/90 dawn:border-amber-200/90 flex items-center justify-between gap-2">
              {status !== 'locked' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectStage(stage);
                      setHoveredTooltip(null);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] text-slate-200 dawn:text-stone-800 text-[11px] font-bold transition cursor-pointer"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHoveredTooltip(null);
                      if (stage.isBoss) {
                        sound.playBoss();
                      } else {
                        sound.playClick();
                      }
                      onEnterStage(stage.chapterId, stage.stageId);
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition cursor-pointer active:scale-95 ${
                      stage.isBoss
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:from-amber-400 hover:to-orange-400'
                        : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 hover:from-teal-400 hover:to-cyan-400'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{status === 'completed' ? 'Replay Stage' : 'Enter Stage'}</span>
                  </button>
                </>
              ) : (
                <span className="text-[11px] text-slate-400 dawn:text-stone-600 w-full text-center">
                  Clear Stage {stage.stageId - 1} to unlock this node
                </span>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
