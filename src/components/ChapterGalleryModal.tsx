/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Lock,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Sparkles,
  Crown,
  Compass,
  BookOpen,
  Music,
  CheckCircle2,
  Images,
} from 'lucide-react';
import { CharacterData, ChapterDefinition } from '../types/game';
import { CHAPTERS, STAGES_BY_CHAPTER, getTotalStagesCount } from '../data/chapters';
import { BOSS_PORTRAITS_URI, CHAPTER_BG_URI } from '../assets/svgArt';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';
import { WeatherOverlay } from './WeatherOverlay';
import { sound } from '../utils/sound';

interface ChapterGalleryModalProps {
  character: CharacterData | null;
  onClose: () => void;
  initialChapterId?: number;
  onJumpToChapter?: (chapterId: number) => void;
}

interface RealmArtworkMeta {
  roman: string;
  atmosphereLabel: string;
  fallbackGradient: string;
  accentText: string;
  accentRing: string;
  accentBar: string;
}

const REALM_ARTWORK_META: Record<number, RealmArtworkMeta> = {
  1: {
    roman: 'I',
    atmosphereLabel: 'Crystalline Snowfall',
    fallbackGradient: 'from-slate-950 via-cyan-950 to-indigo-950',
    accentText: 'text-cyan-300',
    accentRing: 'ring-cyan-400/80 border-cyan-400/80',
    accentBar: 'from-cyan-400 to-teal-400',
  },
  2: {
    roman: 'II',
    atmosphereLabel: 'High-Altitude Clouds',
    fallbackGradient: 'from-slate-950 via-sky-950 to-indigo-950',
    accentText: 'text-sky-300',
    accentRing: 'ring-sky-400/80 border-sky-400/80',
    accentBar: 'from-sky-400 to-indigo-400',
  },
  3: {
    roman: 'III',
    atmosphereLabel: 'Mist Rain & Bioluminescent Spores',
    fallbackGradient: 'from-slate-950 via-purple-950 to-emerald-950',
    accentText: 'text-purple-300',
    accentRing: 'ring-purple-400/80 border-purple-400/80',
    accentBar: 'from-purple-400 to-fuchsia-400',
  },
  4: {
    roman: 'IV',
    atmosphereLabel: 'Golden Wisdom Embers',
    fallbackGradient: 'from-slate-950 via-amber-950 to-stone-950',
    accentText: 'text-amber-300',
    accentRing: 'ring-amber-400/80 border-amber-400/80',
    accentBar: 'from-amber-400 to-yellow-300',
  },
};

export interface RealmUnlockStatus {
  chapter: ChapterDefinition;
  isUnlocked: boolean;
  completedCount: number;
  totalStages: number;
  bossCleared: boolean;
  bossName: string;
  bossTitle: string;
  bossImage: string;
  unlockRequirement: string;
}

export function getRealmGalleryStatuses(character: CharacterData | null): RealmUnlockStatus[] {
  const completedSet = new Set(character?.journey?.completedStages ?? []);
  const currentChapterId = character?.journey?.chapterId ?? 1;

  return CHAPTERS.map((chapter) => {
    const stages = STAGES_BY_CHAPTER[chapter.chapterId] ?? [];
    const totalStages = stages.length || chapter.stagesCount;
    const bossStage = stages.find((s) => s.isBoss) ?? stages[stages.length - 1];

    let completedCount = 0;
    for (const stage of stages) {
      if (completedSet.has(`${chapter.chapterId}-${stage.stageId}`)) {
        completedCount += 1;
      }
    }

    const bossCleared = bossStage
      ? completedSet.has(`${chapter.chapterId}-${bossStage.stageId}`)
      : false;

    const prevChapter = CHAPTERS.find((c) => c.chapterId === chapter.chapterId - 1);
    const prevStages = prevChapter ? STAGES_BY_CHAPTER[prevChapter.chapterId] ?? [] : [];
    const prevBossStage = prevStages.find((s) => s.isBoss) ?? prevStages[prevStages.length - 1];
    const prevBossCleared =
      prevChapter && prevBossStage
        ? completedSet.has(`${prevChapter.chapterId}-${prevBossStage.stageId}`)
        : false;

    // Chapter 1 is always unlocked as the starting realm; Chapters 2-4 unlock once visited, progressed, or after the prior boss falls.
    const isUnlocked =
      chapter.chapterId === 1 ||
      (character !== null &&
        (currentChapterId === chapter.chapterId || completedCount > 0 || prevBossCleared));

    const unlockRequirement = character
      ? `Visit ${chapter.shortName} on the World Map, clear Stage ${chapter.chapterId}-1, or defeat the Chapter ${chapter.chapterId - 1} Boss to unseal this artwork.`
      : `Create or load a hero profile and travel to ${chapter.shortName} to unseal this realm artwork.`;

    return {
      chapter,
      isUnlocked,
      completedCount,
      totalStages,
      bossCleared,
      bossName: bossStage?.bossName ?? 'Realm Guardian',
      bossTitle: bossStage?.bossTitle ?? 'Chapter Boss',
      bossImage: bossStage?.bossImage ?? BOSS_PORTRAITS_URI[chapter.chapterId] ?? '',
      unlockRequirement,
    };
  });
}

export const ChapterGalleryModal: React.FC<ChapterGalleryModalProps> = ({
  character,
  onClose,
  initialChapterId,
  onJumpToChapter,
}) => {
  const realmStatuses = useMemo(() => getRealmGalleryStatuses(character), [character]);
  const totalStagesAcrossRealms = useMemo(() => getTotalStagesCount(), []);
  const unlockedCount = useMemo(
    () => realmStatuses.filter((r) => r.isUnlocked).length,
    [realmStatuses]
  );
  const totalClearedCount = character?.journey?.completedStages?.length ?? 0;

  const defaultSelectedId = useMemo(() => {
    if (initialChapterId && CHAPTERS.some((c) => c.chapterId === initialChapterId)) {
      return initialChapterId;
    }
    const currentId = character?.journey?.chapterId;
    if (currentId && realmStatuses.some((r) => r.chapter.chapterId === currentId && r.isUnlocked)) {
      return currentId;
    }
    return 1;
  }, [initialChapterId, character?.journey?.chapterId, realmStatuses]);

  const [selectedChapterId, setSelectedChapterId] = useState<number>(defaultSelectedId);
  const [cleanView, setCleanView] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [loreMode, setLoreMode] = useState<'intro' | 'epilogue'>('intro');
  const [bgmPreviewId, setBgmPreviewId] = useState<number | null>(null);
  const [weatherEnabled, setWeatherEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });

  const activeRealm =
    realmStatuses.find((r) => r.chapter.chapterId === selectedChapterId) ?? realmStatuses[0];
  const activeMeta = REALM_ARTWORK_META[activeRealm.chapter.chapterId] ?? REALM_ARTWORK_META[1];
  const activeArtworkSrc =
    CHAPTER_BG_URI[activeRealm.chapter.chapterId] ?? activeRealm.chapter.bgImage;

  // Reset lore view when changing chapters
  useEffect(() => {
    setLoreMode('intro');
  }, [selectedChapterId]);

  const handleSelectChapter = (chapterId: number) => {
    if (chapterId === selectedChapterId) return;
    sound.playClick('soft');
    setSelectedChapterId(chapterId);
  };

  const handleStep = (delta: number) => {
    const idx = CHAPTERS.findIndex((c) => c.chapterId === selectedChapterId);
    const nextIdx = (idx + delta + CHAPTERS.length) % CHAPTERS.length;
    sound.playClick('soft');
    setSelectedChapterId(CHAPTERS[nextIdx].chapterId);
  };

  const handlePreviewRealmMusic = () => {
    sound.playClick();
    if (bgmPreviewId === activeRealm.chapter.chapterId) {
      setBgmPreviewId(null);
      if (character?.journey?.chapterId) {
        sound.startChapterBGM(character.journey.chapterId);
      }
      return;
    }
    sound.startChapterBGM(activeRealm.chapter.chapterId, true);
    setBgmPreviewId(activeRealm.chapter.chapterId);
  };

  // Keyboard navigation: Left / Right to browse realms, Escape to exit expanded or close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (isExpanded) {
          setIsExpanded(false);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedChapterId, isExpanded, onClose]);

  const progressPct =
    activeRealm.totalStages > 0
      ? Math.min(100, Math.round((activeRealm.completedCount / activeRealm.totalStages) * 100))
      : 0;

  const loreParagraphs =
    loreMode === 'epilogue' && activeRealm.bossCleared
      ? activeRealm.chapter.storyCompletion
      : activeRealm.chapter.storyIntro;

  return (
    <ModalBackdrop
      className="fixed inset-0 z-50 bg-slate-950/85 dawn:bg-stone-900/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <ModalSpringDialog
        role="dialog"
        aria-modal="true"
        aria-label="Chapter Background Gallery"
        className={`w-full transition-all duration-300 my-auto bg-[#0f172a] dawn:bg-[#fffaf0] border border-slate-700/80 dawn:border-amber-300/90 rounded-3xl shadow-[0_28px_70px_rgba(2,6,23,0.8)] dawn:shadow-[0_24px_60px_rgba(120,76,20,0.22)] overflow-hidden flex flex-col ${
          isExpanded ? 'max-w-6xl' : 'max-w-4xl'
        }`}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-800/90 dawn:border-amber-200/90 bg-slate-900/70 dawn:bg-[#f6ebda]/85">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-purple-600/25 dawn:from-amber-200/90 dawn:to-orange-100 border border-amber-400/40 dawn:border-amber-400/80 flex items-center justify-center shrink-0">
              <Images className="w-5 h-5 text-amber-300 dawn:text-amber-800" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold font-rpg tracking-wide text-white dawn:text-stone-900 truncate">
                REALM ARTWORK GALLERY
              </h2>
              <p className="text-xs text-slate-400 dawn:text-stone-600 font-mono tabular-nums truncate">
                {unlockedCount} / {CHAPTERS.length} Realms Unsealed · {totalClearedCount} /{' '}
                {totalStagesAcrossRealms} Stages Cleared
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {activeRealm.isUnlocked && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setWeatherEnabled((prev) => !prev);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                    weatherEnabled
                      ? 'bg-cyan-500/15 dawn:bg-amber-100 border-cyan-400/50 dawn:border-amber-400 text-cyan-200 dawn:text-amber-900'
                      : 'bg-slate-800/80 dawn:bg-white/80 border-slate-700 dawn:border-amber-200 text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
                  }`}
                  title="Toggle live ambient weather particles"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Atmosphere</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setCleanView((prev) => !prev);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                    cleanView
                      ? 'bg-purple-500/20 dawn:bg-purple-100 border-purple-400/60 dawn:border-purple-400 text-purple-200 dawn:text-purple-900'
                      : 'bg-slate-800/80 dawn:bg-white/80 border-slate-700 dawn:border-amber-200 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950'
                  }`}
                  title={cleanView ? 'Show realm details overlay' : 'Hide overlay for pure artwork view'}
                >
                  {cleanView ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{cleanView ? 'Show Details' : 'Clean View'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                sound.playClick('soft');
                setIsExpanded((prev) => !prev);
              }}
              className="hidden sm:flex items-center justify-center p-2 rounded-xl bg-slate-800/80 dawn:bg-white/80 hover:bg-slate-700 dawn:hover:bg-amber-100 border border-slate-700 dawn:border-amber-200 text-slate-300 dawn:text-stone-700 transition cursor-pointer"
              title={isExpanded ? 'Restore gallery size' : 'Expand wide preview'}
              aria-label={isExpanded ? 'Restore gallery size' : 'Expand wide preview'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center p-2 rounded-xl bg-slate-800/90 dawn:bg-white/90 hover:bg-rose-500/20 dawn:hover:bg-rose-100 border border-slate-700 dawn:border-amber-200 hover:border-rose-400/50 text-slate-300 dawn:text-stone-700 hover:text-rose-200 dawn:hover:text-rose-800 transition cursor-pointer"
              aria-label="Close Realm Artwork Gallery"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Cinematic Showcase */}
        <div className="p-4 sm:p-6 space-y-4">
          <div
            className={`relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-slate-700/80 dawn:border-amber-300/90 bg-gradient-to-br ${activeMeta.fallbackGradient} shadow-2xl select-none`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeRealm.chapter.chapterId}-${activeRealm.isUnlocked ? 'open' : 'locked'}`}
                initial={{ opacity: 0, scale: 1.035 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                {activeRealm.isUnlocked ? (
                  <>
                    <img
                      src={activeArtworkSrc}
                      alt={activeRealm.chapter.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {weatherEnabled && (
                      <div className="absolute inset-0 pointer-events-none">
                        <WeatherOverlay chapterId={activeRealm.chapter.chapterId} />
                      </div>
                    )}
                  </>
                ) : (
                  /* Sealed Realm Preview (intentionally obscured so locked artwork remains a discovery) */
                  <div className="relative w-full h-full flex items-center justify-center p-6">
                    <img
                      src={activeArtworkSrc}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-20 saturate-50 pointer-events-none"
                    />
                    <div className="absolute inset-0 bg-slate-950/75" />

                    <div className="relative z-10 max-w-md w-full text-center px-6 py-7 rounded-2xl bg-slate-900/85 border border-slate-700/80 backdrop-blur-md shadow-2xl">
                      <div className="w-12 h-12 rounded-2xl bg-slate-800/90 border border-slate-600/80 flex items-center justify-center mx-auto mb-3.5 text-slate-300">
                        <Lock className="w-5 h-5" />
                      </div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400 mb-1">
                        Chapter {activeMeta.roman} · Sealed Realm
                      </p>
                      <h3 className="text-xl sm:text-2xl font-extrabold font-rpg text-white mb-2">
                        {activeRealm.chapter.shortName}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                        {activeRealm.unlockRequirement}
                      </p>

                      {onJumpToChapter && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onJumpToChapter(activeRealm.chapter.chapterId);
                            onClose();
                          }}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-extrabold shadow-lg transition cursor-pointer whitespace-nowrap active:scale-95"
                        >
                          <Compass className="w-4 h-4" />
                          <span>Travel to Realm &amp; Unseal</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Left / Right Realm Carousel Arrows */}
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-950/65 hover:bg-slate-900/90 border border-white/15 hover:border-amber-300/60 text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer active:scale-95"
              aria-label="Previous realm artwork"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-950/65 hover:bg-slate-900/90 border border-white/15 hover:border-amber-300/60 text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer active:scale-95"
              aria-label="Next realm artwork"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Unlocked Artwork Overlays (hidden in Clean View) */}
            {activeRealm.isUnlocked && !cleanView && (
              <>
                {/* Top Scrim Metadata Row */}
                <div className="absolute top-0 inset-x-0 z-10 p-3.5 sm:p-4 bg-gradient-to-b from-slate-950/80 via-slate-950/35 to-transparent flex items-center justify-between gap-3">
                  <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-200/95 drop-shadow">
                    <span className={activeMeta.accentText}>Chapter {activeMeta.roman}</span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span>{activeMeta.atmosphereLabel}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePreviewRealmMusic}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold backdrop-blur-md border transition cursor-pointer whitespace-nowrap ${
                        bgmPreviewId === activeRealm.chapter.chapterId
                          ? 'bg-amber-500/25 border-amber-300/70 text-amber-200'
                          : 'bg-slate-950/60 border-white/15 text-slate-200 hover:bg-slate-900/80 hover:border-white/30'
                      }`}
                      title="Listen to this realm's ambient melody"
                    >
                      <Music className="w-3 h-3" />
                      <span>
                        {bgmPreviewId === activeRealm.chapter.chapterId
                          ? 'Playing Realm Theme'
                          : 'Play Theme'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Bottom Measured Scrim: Title, Lore, Boss Guardian & Progress */}
                <div className="absolute bottom-0 inset-x-0 z-10 px-4 sm:px-6 pt-14 pb-4 sm:pb-5 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap mb-1">
                        <h3 className="text-lg sm:text-2xl font-extrabold font-rpg text-white drop-shadow-md">
                          {activeRealm.chapter.name}
                        </h3>
                        {activeRealm.bossCleared && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                            <Crown className="w-3.5 h-3.5" />
                            <span>Realm Mastered</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-medium text-slate-300 mb-2">
                        {activeRealm.chapter.description}
                      </p>

                      <p className="text-xs sm:text-[13px] text-slate-200/90 leading-relaxed line-clamp-2 max-w-2xl">
                        {loreParagraphs[0]}
                      </p>

                      {activeRealm.bossCleared && (
                        <div className="flex items-center gap-3 mt-2 text-[11px] font-semibold">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick('soft');
                              setLoreMode('intro');
                            }}
                            className={`inline-flex items-center gap-1 transition cursor-pointer ${
                              loreMode === 'intro'
                                ? 'text-amber-300 underline underline-offset-4'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>Opening Chronicle</span>
                          </button>
                          <span className="text-slate-600">·</span>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick('soft');
                              setLoreMode('epilogue');
                            }}
                            className={`inline-flex items-center gap-1 transition cursor-pointer ${
                              loreMode === 'epilogue'
                                ? 'text-amber-300 underline underline-offset-4'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Victory Epilogue</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Right Column: Boss Guardian Thumbnail + Stage Completion + Travel CTA */}
                    <div className="flex items-center md:flex-col md:items-end justify-between gap-3 shrink-0">
                      <div className="flex items-center gap-2.5 bg-slate-950/70 backdrop-blur-md border border-white/15 rounded-xl px-2.5 py-2">
                        {activeRealm.bossImage && (
                          <img
                            src={activeRealm.bossImage}
                            alt={activeRealm.bossName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-amber-400/40 shrink-0 bg-slate-900"
                          />
                        )}
                        <div className="text-left min-w-0">
                          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                            Realm Guardian
                          </div>
                          <div className="text-xs font-bold text-white truncate max-w-[140px]">
                            {activeRealm.bossName}
                          </div>
                          <div className="text-[10px] font-mono tabular-nums text-slate-300">
                            {activeRealm.completedCount} / {activeRealm.totalStages} stages ·{' '}
                            {progressPct}%
                          </div>
                        </div>
                      </div>

                      {onJumpToChapter && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onJumpToChapter(activeRealm.chapter.chapterId);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-extrabold shadow-lg transition cursor-pointer whitespace-nowrap active:scale-95"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>Explore on Map</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* 4-Realm Thumbnail Selector Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {realmStatuses.map((realm) => {
              const meta = REALM_ARTWORK_META[realm.chapter.chapterId] ?? REALM_ARTWORK_META[1];
              const thumbSrc = CHAPTER_BG_URI[realm.chapter.chapterId] ?? realm.chapter.bgImage;
              const isSelected = realm.chapter.chapterId === selectedChapterId;
              const pct =
                realm.totalStages > 0
                  ? Math.round((realm.completedCount / realm.totalStages) * 100)
                  : 0;

              return (
                <button
                  key={realm.chapter.chapterId}
                  type="button"
                  onClick={() => handleSelectChapter(realm.chapter.chapterId)}
                  className={`group relative rounded-xl overflow-hidden text-left border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isSelected
                      ? `${meta.accentRing} ring-2 shadow-lg scale-[1.015]`
                      : 'border-slate-700/80 dawn:border-amber-200/90 hover:border-slate-500 dawn:hover:border-amber-400 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`relative aspect-[16/9] w-full bg-gradient-to-br ${meta.fallbackGradient} overflow-hidden`}
                  >
                    {realm.isUnlocked ? (
                      <img
                        src={thumbSrc}
                        alt={realm.chapter.shortName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <>
                        <img
                          src={thumbSrc}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover blur-md scale-110 opacity-20 saturate-50"
                        />
                        <div className="absolute inset-0 bg-slate-950/65 flex flex-col items-center justify-center gap-1">
                          <Lock className="w-4 h-4 text-slate-300" />
                          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-300">
                            Sealed
                          </span>
                        </div>
                      </>
                    )}

                    {/* Top-right completion crown */}
                    {realm.bossCleared && (
                      <div
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow"
                        title="Chapter Boss Defeated"
                      >
                        <Crown className="w-3 h-3" />
                      </div>
                    )}

                    {/* Bottom caption scrim */}
                    <div className="absolute bottom-0 inset-x-0 px-2.5 py-1.5 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-white truncate">
                          {meta.roman}. {realm.chapter.shortName}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-slate-300 shrink-0">
                          {realm.completedCount}/{realm.totalStages}
                        </span>
                      </div>
                      <div className="mt-1 h-1 w-full rounded-full bg-white/15 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${meta.accentBar} transition-all duration-300`}
                          style={{ width: `${realm.isUnlocked ? Math.max(pct, 6) : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subtle keyboard hint footer */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 dawn:text-stone-500 pt-1">
            <span>Use ← / → arrow keys to browse mystical realms</span>
            <span className="hidden sm:inline">Press Esc to close</span>
          </div>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
