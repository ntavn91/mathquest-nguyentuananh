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
  ArrowUpDown,
  Globe,
  Layers,
  Clock,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { WeatherOverlay } from './WeatherOverlay';
import { ChapterStageMap } from './ChapterStageMap';
import { StageQuickLaunchModal } from './StageQuickLaunchModal';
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
  const [filterScope, setFilterScope] = useState<'chapter' | 'all'>('chapter');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'boss'>('all');
  const [sortBy, setSortBy] = useState<
    'stage-asc' | 'stage-desc' | 'status-ready' | 'level-asc' | 'level-desc'
  >('stage-asc');
  const [quickLaunchStage, setQuickLaunchStage] = useState<StageDefinition | null>(null);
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

  const allStagesAcrossChapters = useMemo<StageDefinition[]>(
    () => CHAPTERS.flatMap((ch) => STAGES_BY_CHAPTER[ch.chapterId] || []),
    []
  );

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

  // Base stages pool for current scope (this chapter vs. all 4 chapters)
  const scopedBaseStages = useMemo(() => {
    if (filterScope === 'all') {
      return allStagesAcrossChapters;
    }
    if (selectedCategory === 'ALL' || categoryOptions.length === 0) {
      return stages;
    }
    return stages.filter((s) => s.category === selectedCategory);
  }, [filterScope, allStagesAcrossChapters, stages, selectedCategory, categoryOptions.length]);

  // Live filter pill counts for the active scope
  const filterCounts = useMemo(() => {
    let completed = 0;
    let pending = 0;
    let boss = 0;
    for (const stg of scopedBaseStages) {
      const st = getStageStatus(stg);
      if (st === 'completed') completed += 1;
      else pending += 1;
      if (stg.isBoss) boss += 1;
    }
    return {
      all: scopedBaseStages.length,
      completed,
      pending,
      boss,
    };
  }, [scopedBaseStages, character.journey.completedStages]);

  // Filtered + sorted stages list
  const filteredStages = useMemo(() => {
    let list = scopedBaseStages;
    if (statusFilter === 'completed') {
      list = list.filter((s) => getStageStatus(s) === 'completed');
    } else if (statusFilter === 'pending') {
      list = list.filter((s) => getStageStatus(s) !== 'completed');
    } else if (statusFilter === 'boss') {
      list = list.filter((s) => s.isBoss);
    }

    const sorted = [...list];
    const statusPriority: Record<'current' | 'locked' | 'completed', number> = {
      current: 0,
      locked: 1,
      completed: 2,
    };

    sorted.sort((a, b) => {
      if (sortBy === 'stage-asc') {
        return a.chapterId !== b.chapterId ? a.chapterId - b.chapterId : a.stageId - b.stageId;
      }
      if (sortBy === 'stage-desc') {
        return a.chapterId !== b.chapterId ? b.chapterId - a.chapterId : b.stageId - a.stageId;
      }
      if (sortBy === 'status-ready') {
        const pa = statusPriority[getStageStatus(a)];
        const pb = statusPriority[getStageStatus(b)];
        if (pa !== pb) return pa - pb;
        return a.chapterId !== b.chapterId ? a.chapterId - b.chapterId : a.stageId - b.stageId;
      }
      const totalA = (STAGES_BY_CHAPTER[a.chapterId] || []).length;
      const totalB = (STAGES_BY_CHAPTER[b.chapterId] || []).length;
      const lvlA = getStageCombatMeta(a, totalA).recommendedLevel;
      const lvlB = getStageCombatMeta(b, totalB).recommendedLevel;
      if (lvlA !== lvlB) {
        return sortBy === 'level-asc' ? lvlA - lvlB : lvlB - lvlA;
      }
      return a.chapterId !== b.chapterId ? a.chapterId - b.chapterId : a.stageId - b.stageId;
    });

    return sorted;
  }, [scopedBaseStages, statusFilter, sortBy, character.journey.completedStages]);

  const isUsingFilteredCardView =
    filterScope === 'all' || statusFilter !== 'all' || sortBy !== 'stage-asc';

  const handleSelectStage = (stage: StageDefinition) => {
    sound.playClick();
    setHoveredTooltip(null);
    setSelectedStage(stage);
    setQuickLaunchStage(stage);
  };

  const launchStageImmediately = (stage: StageDefinition) => {
    const status = getStageStatus(stage);
    if (status === 'locked') return;

    setQuickLaunchStage(null);
    setHoveredTooltip(null);
    setSelectedStage(stage);

    if (stage.chapterId !== selectedChapterId) {
      setSelectedChapterId(stage.chapterId);
      onSelectChapter?.(stage.chapterId);
    }

    if (stage.isBoss) {
      sound.playBoss();
    } else {
      sound.playClick();
    }
    onEnterStage(stage.chapterId, stage.stageId);
  };

  const handleStartStage = () => {
    if (!selectedStage) return;
    launchStageImmediately(selectedStage);
  };

  const handleResetFilters = () => {
    sound.playClick('soft');
    setFilterScope('chapter');
    setStatusFilter('all');
    setSortBy('stage-asc');
    setSelectedCategory('ALL');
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
                  setFilterScope('chapter');
                  setSelectedChapterId(ch.chapterId);
                  onSelectChapter?.(ch.chapterId);
                }}
                className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer backdrop-blur-md ${
                  isSelected && filterScope === 'chapter'
                    ? theme.tabSelectedBg
                    : 'bg-slate-900/75 dawn:bg-[#fffaf0]/88 border-slate-700/80 dawn:border-amber-300/75 hover:border-slate-500 dawn:hover:border-amber-500 hover:bg-slate-800/75 dawn:hover:bg-[#fffaf0]'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span
                    className={`font-bold ${
                      isSelected && filterScope === 'chapter'
                        ? theme.tabText
                        : 'text-slate-400 dawn:text-stone-500'
                    }`}
                  >
                    CHAPTER 0{ch.chapterId}
                  </span>
                  {completedCount >= chTotal && chTotal > 0 ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400 dawn:text-emerald-700" />
                  ) : (
                    <span className="text-[10px] text-teal-400 dawn:text-teal-700 font-mono font-bold tabular-nums">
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
        {/* Left Column: Transparent Connected Expedition Map / Cross-Chapter Directory */}
        <div
          className={`lg:col-span-8 bg-slate-950/15 dawn:bg-[#fffaf0]/12 backdrop-blur-[1.5px] border ${theme.panelBorder} rounded-3xl overflow-hidden shadow-[0_20px_55px_rgba(2,6,23,0.55)] dawn:shadow-[0_20px_50px_rgba(68,40,12,0.22)] transition-all duration-500`}
        >
          {/* Compact Frosted Map Header Bar */}
          <div className="px-4 sm:px-6 py-3.5 bg-slate-950/70 dawn:bg-[#fffaf0]/92 backdrop-blur-md border-b border-white/10 dawn:border-amber-300/70 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-200 dawn:text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
                {filterScope === 'all'
                  ? `ALL CHAPTERS DIRECTORY (${filteredStages.length} STAGES)`
                  : `EXPEDITION MAP (${filteredStages.length} STAGES)`}
              </span>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-teal-300 dawn:text-teal-800 font-mono text-[11px] font-semibold">
                  <Compass className="w-3.5 h-3.5 text-teal-300 dawn:text-teal-700" />
                  {currentMode === 'challenge'
                    ? 'Challenge Mode: 2x EXP & Gold'
                    : 'Click any stage to enter'}
                </span>
                {filterScope === 'chapter' && (
                  <span className="text-amber-300 dawn:text-amber-800 font-bold flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> Stage {stages.length} Boss
                  </span>
                )}
              </div>
            </div>

            {/* Stage Scope, Status Filters (Completed / Pending / Boss), and Sort Controls */}
            <div className="pt-2.5 border-t border-white/10 dawn:border-amber-200/80 flex flex-wrap items-center justify-between gap-2.5">
              {/* Scope Toggle: Current Chapter vs. All 4 Chapters */}
              <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-900/90 dawn:bg-[#f3e7d3] border border-slate-700/80 dawn:border-amber-300/80">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setFilterScope('chapter');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                    filterScope === 'chapter'
                      ? 'bg-slate-700 dawn:bg-white text-white dawn:text-stone-900 shadow-sm'
                      : 'text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>Ch.{selectedChapterId}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setFilterScope('all');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                    filterScope === 'all'
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 dawn:text-stone-600 hover:text-amber-200 dawn:hover:text-amber-900'
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  <span>All Chapters</span>
                </button>
              </div>

              {/* Status Filter Controls: All / Completed / Pending / Boss Stages */}
              <div
                key={`status-filters-${filterScope}-${selectedChapterId}`}
                role="group"
                aria-label="Filter stages by status"
                className="flex items-center gap-1.5 flex-wrap"
              >
                {(
                  [
                    {
                      id: 'all',
                      label: 'All',
                      count: filterCounts.all,
                      icon: <Filter className="w-3 h-3" />,
                      activeClass:
                        'bg-cyan-500/25 dawn:bg-cyan-100 border-cyan-300 dawn:border-cyan-500 text-cyan-100 dawn:text-cyan-900',
                      glow: 'rgba(34, 211, 238, 0.62)',
                      glowSoft: 'rgba(34, 211, 238, 0.32)',
                    },
                    {
                      id: 'completed',
                      label: 'Completed',
                      count: filterCounts.completed,
                      icon: <CheckCircle2 className="w-3 h-3" />,
                      activeClass:
                        'bg-emerald-500/25 dawn:bg-emerald-100 border-emerald-300 dawn:border-emerald-500 text-emerald-100 dawn:text-emerald-900',
                      glow: 'rgba(52, 211, 153, 0.62)',
                      glowSoft: 'rgba(52, 211, 153, 0.32)',
                    },
                    {
                      id: 'pending',
                      label: 'Pending',
                      count: filterCounts.pending,
                      icon: <Clock className="w-3 h-3" />,
                      activeClass:
                        'bg-sky-500/25 dawn:bg-sky-100 border-sky-300 dawn:border-sky-500 text-sky-100 dawn:text-sky-900',
                      glow: 'rgba(56, 189, 248, 0.62)',
                      glowSoft: 'rgba(56, 189, 248, 0.32)',
                    },
                    {
                      id: 'boss',
                      label: 'Boss Stages',
                      count: filterCounts.boss,
                      icon: <Crown className="w-3 h-3" />,
                      activeClass:
                        'bg-amber-500/30 dawn:bg-amber-100 border-amber-300 dawn:border-amber-500 text-amber-100 dawn:text-amber-900',
                      glow: 'rgba(251, 191, 36, 0.7)',
                      glowSoft: 'rgba(251, 191, 36, 0.36)',
                    },
                  ] as const
                ).map((item, idx) => {
                  const active = statusFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        sound.playClick('soft');
                        setStatusFilter(item.id);
                      }}
                      style={
                        {
                          animationDelay: `${idx * 45}ms`,
                          '--filter-glow': item.glow,
                          '--filter-glow-soft': item.glowSoft,
                        } as React.CSSProperties
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all duration-200 cursor-pointer flex items-center gap-1 whitespace-nowrap active:scale-95 ${
                        active
                          ? `${item.activeClass} map-filter-btn-active`
                          : 'map-filter-btn-enter bg-slate-950/70 dawn:bg-[#f3e7d3] border-slate-700/80 dawn:border-amber-300/75 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950 hover:border-slate-500 dawn:hover:border-amber-400 hover:-translate-y-px'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                      <span className="font-mono tabular-nums text-[10px] opacity-85">
                        ({item.count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Sort Dropdown */}
              <label className="map-filter-btn-enter flex items-center gap-1.5 text-[11px] font-bold text-slate-300 dawn:text-stone-700" style={{ animationDelay: '180ms' }}>
                <ArrowUpDown className="w-3.5 h-3.5 text-amber-300 dawn:text-amber-700 shrink-0" />
                <select
                  aria-label="Sort stages"
                  value={sortBy}
                  onChange={(e) => {
                    sound.playClick('soft');
                    setSortBy(e.target.value as typeof sortBy);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-900/95 dawn:bg-[#fffaf0] border border-slate-700/90 dawn:border-amber-300/90 text-[11px] font-bold text-slate-100 dawn:text-stone-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400/70"
                >
                  <option value="stage-asc">Stage: 1 → End</option>
                  <option value="stage-desc">Stage: End → 1</option>
                  <option value="status-ready">Ready First</option>
                  <option value="level-asc">Level: Low → High</option>
                  <option value="level-desc">Level: High → Low</option>
                </select>
              </label>
            </div>

            {/* Topic Filter Bar for Single Chapter with Multiple Topics */}
            {filterScope === 'chapter' && categoryOptions.length > 1 && (
              <div
                key={`topic-filters-${selectedChapterId}`}
                className="pt-2.5 border-t border-white/10 dawn:border-amber-200/80 flex items-center gap-1.5 flex-wrap"
              >
                <span className="text-[11px] font-bold text-slate-300 dawn:text-stone-700 mr-1 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Topic:
                </span>
                <button
                  type="button"
                  aria-pressed={selectedCategory === 'ALL'}
                  onClick={() => {
                    sound.playClick();
                    setSelectedCategory('ALL');
                  }}
                  style={
                    {
                      animationDelay: '0ms',
                      '--filter-glow': 'rgba(34, 211, 238, 0.58)',
                      '--filter-glow-soft': 'rgba(34, 211, 238, 0.28)',
                    } as React.CSSProperties
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all duration-200 cursor-pointer active:scale-95 ${
                    selectedCategory === 'ALL'
                      ? 'bg-cyan-500/30 dawn:bg-cyan-100 border-cyan-300 dawn:border-cyan-500 text-cyan-100 dawn:text-cyan-900 map-filter-btn-active'
                      : 'map-filter-btn-enter bg-slate-950/70 dawn:bg-[#f3e7d3] border-slate-700/80 dawn:border-amber-300/70 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950'
                  }`}
                >
                  All ({stages.length})
                </button>
                {categoryOptions.map((cat, idx) => {
                  const isTopicActive = selectedCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      aria-pressed={isTopicActive}
                      onClick={() => {
                        sound.playClick();
                        setSelectedCategory(cat.key);
                      }}
                      style={
                        {
                          animationDelay: `${Math.min(idx + 1, 8) * 35}ms`,
                          '--filter-glow': 'rgba(34, 211, 238, 0.58)',
                          '--filter-glow-soft': 'rgba(34, 211, 238, 0.28)',
                        } as React.CSSProperties
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all duration-200 cursor-pointer active:scale-95 ${
                        isTopicActive
                          ? 'bg-cyan-500/30 dawn:bg-cyan-100 border-cyan-300 dawn:border-cyan-500 text-cyan-100 dawn:text-cyan-900 map-filter-btn-active'
                          : 'map-filter-btn-enter bg-slate-950/70 dawn:bg-[#f3e7d3] border-slate-700/80 dawn:border-amber-300/70 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Transparent Winding Map Surface OR Filtered/Sorted Cross-Chapter Directory */}
          <div className="p-3 sm:p-5 max-h-[580px] overflow-y-auto">
            {filteredStages.length === 0 ? (
              <div className="py-14 px-6 text-center rounded-2xl bg-slate-950/70 dawn:bg-[#fffaf0]/92 border border-slate-700/80 dawn:border-amber-300/80">
                <Sparkles className="w-8 h-8 text-amber-300 dawn:text-amber-700 mx-auto mb-3 opacity-80" />
                <h4 className="text-base font-bold font-rpg text-white dawn:text-stone-900 mb-1">
                  No Stages Match This Filter
                </h4>
                <p className="text-xs text-slate-400 dawn:text-stone-600 mb-4 max-w-sm mx-auto">
                  {statusFilter === 'completed'
                    ? 'You have not completed any stages in this view yet. Clear a stage to see it here.'
                    : statusFilter === 'pending'
                    ? 'Every stage in this view is already completed! Amazing mastery.'
                    : 'Try adjusting your chapter scope or status filters.'}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              </div>
            ) : !isUsingFilteredCardView ? (
              <ChapterStageMap
                chapterId={selectedChapterId}
                stages={filteredStages}
                selectedStageId={selectedStage?.stageId ?? null}
                getStageStatus={getStageStatus}
                onSelectStage={handleSelectStage}
                onHoverStage={handleNodeHover}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredStages.map((stg) => {
                  const status = getStageStatus(stg);
                  const chInfo = CHAPTERS.find((c) => c.chapterId === stg.chapterId) || CHAPTERS[0];
                  const chTotal = (STAGES_BY_CHAPTER[stg.chapterId] || []).length;
                  const meta = getStageCombatMeta(stg, chTotal);
                  const stgKey = `${stg.chapterId}-${stg.stageId}`;
                  const bestTimeMs = character.records?.stageHistory?.[stgKey]?.bestTimeMs;
                  const isSelected =
                    selectedStage?.chapterId === stg.chapterId &&
                    selectedStage?.stageId === stg.stageId;

                  const chapterTagClass: Record<number, string> = {
                    1: 'text-cyan-300 dawn:text-cyan-800',
                    2: 'text-sky-300 dawn:text-sky-800',
                    3: 'text-purple-300 dawn:text-purple-800',
                    4: 'text-amber-300 dawn:text-amber-800',
                  };

                  const chapterGlowVar: Record<number, { strong: string; soft: string }> = {
                    1: { strong: 'rgba(34, 211, 238, 0.45)', soft: 'rgba(34, 211, 238, 0.22)' },
                    2: { strong: 'rgba(56, 189, 248, 0.45)', soft: 'rgba(56, 189, 248, 0.22)' },
                    3: { strong: 'rgba(192, 132, 252, 0.45)', soft: 'rgba(192, 132, 252, 0.22)' },
                    4: { strong: 'rgba(251, 191, 36, 0.48)', soft: 'rgba(251, 191, 36, 0.24)' },
                  };
                  const cardGlow = chapterGlowVar[stg.chapterId] || chapterGlowVar[1];

                  return (
                    <button
                      key={stgKey}
                      type="button"
                      onClick={() => handleSelectStage(stg)}
                      style={
                        {
                          '--node-glow': stg.isBoss ? 'rgba(251, 191, 36, 0.55)' : cardGlow.strong,
                          '--node-glow-soft': stg.isBoss ? 'rgba(251, 191, 36, 0.26)' : cardGlow.soft,
                          animationDelay: status === 'locked' ? `${(stg.stageId % 6) * 0.35}s` : undefined,
                        } as React.CSSProperties
                      }
                      className={`group text-left p-3.5 rounded-2xl border backdrop-blur-md transition-all cursor-pointer relative overflow-hidden ${
                        status === 'current'
                          ? 'map-card-active-glow'
                          : status === 'locked'
                          ? 'map-card-uncompleted-pulse'
                          : ''
                      } ${
                        isSelected
                          ? 'bg-slate-900/95 dawn:bg-[#fffaf0] border-amber-400 dawn:border-amber-500 shadow-lg ring-2 ring-amber-400/40'
                          : stg.isBoss
                          ? 'bg-gradient-to-br from-amber-950/75 via-purple-950/70 to-slate-950/85 dawn:from-amber-50 dawn:via-orange-50 dawn:to-[#fffaf0] border-amber-400/55 dawn:border-amber-400 hover:border-amber-300 hover:-translate-y-0.5'
                          : status === 'locked'
                          ? 'bg-slate-950/75 dawn:bg-[#f6ede0]/90 border-slate-800/90 dawn:border-amber-200/80 opacity-85 hover:opacity-100 hover:border-slate-600'
                          : 'bg-slate-900/85 dawn:bg-[#fffaf0]/95 border-slate-700/85 dawn:border-amber-300/80 hover:border-cyan-400/70 dawn:hover:border-amber-500 hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px]">
                        <span className="font-mono font-bold truncate">
                          <span className={chapterTagClass[stg.chapterId] || chapterTagClass[1]}>
                            Ch.{stg.chapterId}
                          </span>
                          <span className="mx-1.5 text-slate-500">·</span>
                          <span className="text-slate-200 dawn:text-stone-800">
                            {stg.isBoss ? `Stage ${stg.stageId} Boss` : `Stage ${stg.stageId}`}
                          </span>
                        </span>

                        {status === 'completed' ? (
                          <span className="text-[11px] font-bold text-emerald-300 dawn:text-emerald-700 flex items-center gap-1 shrink-0">
                            <Check className="w-3.5 h-3.5" /> Cleared
                          </span>
                        ) : status === 'current' ? (
                          <span className="text-[11px] font-bold text-cyan-300 dawn:text-teal-700 flex items-center gap-1 shrink-0">
                            <Sparkles className="w-3.5 h-3.5 text-amber-300 dawn:text-amber-600" /> Ready
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-slate-400 dawn:text-stone-500 flex items-center gap-1 shrink-0">
                            <Lock className="w-3 h-3" /> Locked
                          </span>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-sm font-extrabold font-rpg text-white dawn:text-stone-900 truncate flex items-center gap-1.5">
                            {stg.isBoss && (
                              <Crown className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 shrink-0" />
                            )}
                            <span className="truncate">{stg.title}</span>
                          </h4>
                          <p className="text-[11px] text-amber-300/90 dawn:text-amber-800 font-semibold truncate mt-0.5">
                            {chInfo.shortName} · {stg.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-white/10 dawn:border-amber-200/80 flex items-center justify-between gap-2 text-[11px] text-slate-300 dawn:text-stone-700">
                        <span className="font-mono tabular-nums flex items-center gap-2 truncate">
                          <span>Lv.{meta.recommendedLevel}</span>
                          <span className="text-slate-600 dawn:text-stone-400">·</span>
                          <span className="font-sans truncate">{meta.enemyName}</span>
                        </span>

                        {bestTimeMs ? (
                          <span className="font-mono font-bold tabular-nums text-amber-300 dawn:text-amber-800 flex items-center gap-1 shrink-0">
                            <Timer className="w-3 h-3" />
                            {formatSpeedrunTime(bestTimeMs)}
                          </span>
                        ) : status !== 'locked' ? (
                          <span className="text-teal-300 dawn:text-teal-800 font-bold flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
                            <Play className="w-3 h-3 fill-current" />
                            <span>{status === 'completed' ? 'Replay' : 'Enter'}</span>
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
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
                const selectedChapterTotal = (STAGES_BY_CHAPTER[selectedStage.chapterId] || []).length;
                const meta = getStageCombatMeta(selectedStage, selectedChapterTotal);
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
                    onClick={() => launchStageImmediately(stage)}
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

      {/* Quick-Launch Stage Popup Modal (Click any stage -> instant Enter Stage without scrolling) */}
      {quickLaunchStage && (() => {
        const chStages = STAGES_BY_CHAPTER[quickLaunchStage.chapterId] || [];
        const modalStatus = getStageStatus(quickLaunchStage);
        const modalMeta = getStageCombatMeta(quickLaunchStage, chStages.length);
        const nextPlayableInChapter =
          chStages.find((s) => getStageStatus(s) === 'current') || null;

        return (
          <StageQuickLaunchModal
            stage={quickLaunchStage}
            status={modalStatus}
            combatMeta={modalMeta}
            character={character}
            currentMode={currentMode}
            recommendedNextStage={
              modalStatus === 'locked' ? nextPlayableInChapter : null
            }
            onClose={() => setQuickLaunchStage(null)}
            onEnterStage={launchStageImmediately}
            onJumpToRecommendedStage={(nextStage) => {
              setSelectedStage(nextStage);
              setQuickLaunchStage(nextStage);
            }}
          />
        );
      })()}
    </div>
  );
};
