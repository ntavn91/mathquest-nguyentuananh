/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Crown,
  Compass,
  Landmark,
  Lock,
  Music,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  CheckCircle2,
  Images,
  Quote,
} from 'lucide-react';
import { CharacterData } from '../types/game';
import { CHAPTERS, STAGES_BY_CHAPTER } from '../data/chapters';
import { CHAPTER_CODEX_ENTRIES } from '../data/chapterCodex';
import { sound } from '../utils/sound';

interface ChapterCodexPanelProps {
  character: CharacterData;
  onOpenRealmGallery?: () => void;
}

type CodexSectionTab = 'history' | 'guardian' | 'landmarks';

const CHAPTER_CODEX_ACCENT: Record<
  number,
  {
    ring: string;
    eraText: string;
    bar: string;
    subtleBg: string;
    subtleBorder: string;
    badgeText: string;
  }
> = {
  1: {
    ring: 'ring-cyan-400/80 border-cyan-400/85',
    eraText: 'text-cyan-300',
    bar: 'from-cyan-400 to-teal-400',
    subtleBg: 'bg-cyan-950/35 dawn:bg-cyan-50/90',
    subtleBorder: 'border-cyan-500/35 dawn:border-cyan-400/75',
    badgeText: 'text-cyan-300 dawn:text-cyan-800',
  },
  2: {
    ring: 'ring-sky-400/80 border-sky-400/85',
    eraText: 'text-sky-300',
    bar: 'from-sky-400 to-indigo-400',
    subtleBg: 'bg-sky-950/35 dawn:bg-sky-50/90',
    subtleBorder: 'border-sky-500/35 dawn:border-sky-400/75',
    badgeText: 'text-sky-300 dawn:text-sky-800',
  },
  3: {
    ring: 'ring-purple-400/80 border-purple-400/85',
    eraText: 'text-purple-300',
    bar: 'from-purple-400 to-fuchsia-400',
    subtleBg: 'bg-purple-950/35 dawn:bg-purple-50/90',
    subtleBorder: 'border-purple-500/35 dawn:border-purple-400/75',
    badgeText: 'text-purple-300 dawn:text-purple-800',
  },
  4: {
    ring: 'ring-amber-400/85 border-amber-400/90',
    eraText: 'text-amber-300',
    bar: 'from-amber-400 to-yellow-300',
    subtleBg: 'bg-amber-950/35 dawn:bg-amber-50/95',
    subtleBorder: 'border-amber-500/40 dawn:border-amber-400/80',
    badgeText: 'text-amber-300 dawn:text-amber-800',
  },
};

export const ChapterCodexPanel: React.FC<ChapterCodexPanelProps> = ({
  character,
  onOpenRealmGallery,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<number>(
    character.journey?.chapterId || 1
  );
  const [activeSection, setActiveSection] = useState<CodexSectionTab>('history');
  const [playingThemeId, setPlayingThemeId] = useState<number | null>(null);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const progressByChapter = useMemo(() => {
    const completedSet = new Set(character.journey?.completedStages ?? []);
    const map: Record<number, { cleared: number; total: number; bossCleared: boolean }> = {};
    for (const ch of CHAPTERS) {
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
      map[ch.chapterId] = { cleared, total, bossCleared };
    }
    return map;
  }, [character.journey?.completedStages]);

  const vanquishedGuardiansCount = useMemo(
    () => Object.values(progressByChapter).filter((p) => p.bossCleared).length,
    [progressByChapter]
  );

  const activeEntry =
    CHAPTER_CODEX_ENTRIES.find((e) => e.chapterId === selectedChapterId) ??
    CHAPTER_CODEX_ENTRIES[0];
  const activeChapterDef =
    CHAPTERS.find((c) => c.chapterId === activeEntry.chapterId) ?? CHAPTERS[0];
  const activeProgress = progressByChapter[activeEntry.chapterId] ?? {
    cleared: 0,
    total: activeChapterDef.stagesCount,
    bossCleared: false,
  };
  const accent = CHAPTER_CODEX_ACCENT[activeEntry.chapterId] ?? CHAPTER_CODEX_ACCENT[1];
  const progressPct =
    activeProgress.total > 0
      ? Math.min(100, Math.round((activeProgress.cleared / activeProgress.total) * 100))
      : 0;

  const handleToggleRealmTheme = () => {
    sound.playClick('soft');
    if (playingThemeId === activeEntry.chapterId) {
      setPlayingThemeId(null);
      sound.startChapterBGM(character.journey?.chapterId || 1);
      return;
    }
    sound.startChapterBGM(activeEntry.chapterId, true);
    setPlayingThemeId(activeEntry.chapterId);
  };

  return (
    <section aria-label="Chapter Codex" className="space-y-6">
      {/* Codex Archive Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-300 dawn:text-amber-800 font-bold block mb-1">
            GRAND ARCHIVES OF THE ODYSSEY
          </span>
          <h3 className="text-2xl sm:text-3xl font-black font-rpg text-white dawn:text-stone-900 tracking-wide flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-amber-400 dawn:text-amber-700 shrink-0" />
            <span>CHAPTER CODEX</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 dawn:text-stone-600 mt-1">
            4 Magical Realms · {vanquishedGuardiansCount} / 4 Legendary Guardians Vanquished
          </p>
        </div>

        {onOpenRealmGallery && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenRealmGallery();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/90 dawn:bg-amber-50 hover:bg-slate-800 dawn:hover:bg-amber-100 border border-slate-700/85 dawn:border-amber-300 text-xs font-bold text-teal-200 dawn:text-amber-900 transition cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Images className="w-4 h-4 text-teal-300 dawn:text-amber-700" />
            <span>View Fullscreen Realm Artworks</span>
          </button>
        )}
      </div>

      {/* 4-Realm Selector Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CHAPTER_CODEX_ENTRIES.map((entry) => {
          const isSelected = entry.chapterId === activeEntry.chapterId;
          const prog = progressByChapter[entry.chapterId] ?? {
            cleared: 0,
            total: 1,
            bossCleared: false,
          };
          const cardAccent = CHAPTER_CODEX_ACCENT[entry.chapterId] ?? CHAPTER_CODEX_ACCENT[1];
          const pct = prog.total > 0 ? Math.round((prog.cleared / prog.total) * 100) : 0;

          return (
            <button
              key={entry.chapterId}
              type="button"
              onClick={() => {
                sound.playClick('soft');
                setSelectedChapterId(entry.chapterId);
              }}
              className={`group relative rounded-2xl overflow-hidden border text-left transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                isSelected
                  ? `${cardAccent.ring} ring-2 shadow-xl scale-[1.015]`
                  : 'border-slate-700/80 dawn:border-amber-300/80 opacity-85 hover:opacity-100 hover:border-slate-500 dawn:hover:border-amber-500'
              }`}
            >
              <div className="relative h-24 sm:h-28 w-full bg-slate-950 overflow-hidden">
                <img
                  src={entry.bgImage}
                  alt={entry.realmName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/20" />

                {prog.bossCleared && (
                  <div
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md"
                    title="Guardian Defeated · Secret Epilogue Unsealed"
                  >
                    <Crown className="w-3.5 h-3.5" />
                  </div>
                )}

                <div className="absolute bottom-0 inset-x-0 p-3">
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase tracking-wider mb-0.5">
                    <span className={`font-bold ${cardAccent.eraText}`}>
                      Chapter {entry.roman}
                    </span>
                    <span className="text-slate-300 tabular-nums font-bold">
                      {prog.cleared}/{prog.total}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold font-rpg text-white truncate">
                    {entry.shortName}
                  </div>
                  <div className="mt-1.5 h-1 w-full rounded-full bg-white/15 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${cardAccent.bar} transition-all duration-300`}
                      style={{ width: `${Math.max(pct, 5)}%` }}
                    />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Realm Grimoire Container */}
      <div className="bg-slate-900/92 dawn:bg-[#fffaf0]/96 border border-slate-700/80 dawn:border-amber-300/85 rounded-3xl overflow-hidden shadow-2xl dawn:shadow-amber-950/12">
        {/* Cinematic Realm Header Banner */}
        <div className="relative min-h-[210px] sm:min-h-[245px] flex flex-col justify-end overflow-hidden bg-slate-950">
          <AnimatePresence mode="wait">
            <motion.img
              key={activeEntry.chapterId}
              src={activeEntry.bgImage}
              alt={activeEntry.realmName}
              referrerPolicy="no-referrer"
              initial={prefersReducedMotion ? false : { opacity: 0.4, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0.4 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/72 to-slate-950/25" />

          {/* Top-right Ambient Theme Preview Control */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleRealmTheme}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold backdrop-blur-md border transition cursor-pointer whitespace-nowrap ${
                playingThemeId === activeEntry.chapterId
                  ? 'bg-amber-500/25 border-amber-300/75 text-amber-200'
                  : 'bg-slate-950/65 border-white/15 text-slate-200 hover:bg-slate-900/85 hover:border-white/30'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>
                {playingThemeId === activeEntry.chapterId ? 'Playing Realm Theme' : 'Listen to Theme'}
              </span>
            </button>
          </div>

          <div className="relative z-10 p-5 sm:p-7">
            <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono uppercase tracking-[0.18em] mb-1.5">
              <span className={`font-bold ${accent.eraText}`}>
                Chapter {activeEntry.roman} · {activeEntry.eraTag}
              </span>
              {activeProgress.bossCleared && (
                <>
                  <span className="text-slate-500">·</span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                    <Crown className="w-3.5 h-3.5" />
                    Realm Liberated
                  </span>
                </>
              )}
            </div>

            <h4 className="text-2xl sm:text-4xl font-black font-rpg text-white drop-shadow-md leading-tight">
              {activeEntry.realmName}
            </h4>

            <p className="mt-2.5 text-xs sm:text-sm text-amber-100/90 italic max-w-3xl leading-relaxed flex items-start gap-2">
              <Quote className="w-4 h-4 text-amber-300/80 shrink-0 mt-0.5" />
              <span>&ldquo;{activeEntry.epigraph}&rdquo;</span>
            </p>

            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
              <span>
                <strong className="text-white">Climate:</strong> {activeEntry.climate}
              </span>
              <span className="text-slate-500">·</span>
              <span>
                <strong className="text-white">Relic:</strong> {activeEntry.sacredRelic}
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono tabular-nums text-amber-200">
                {activeProgress.cleared}/{activeProgress.total} Stages ({progressPct}%)
              </span>
            </div>
          </div>
        </div>

        {/* Codex Inner Reading Tabs */}
        <div className="px-5 sm:px-7 pt-4 border-b border-slate-800/90 dawn:border-amber-200/90 bg-slate-950/45 dawn:bg-[#f6ecdc]/75 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'history', label: 'Realm History', icon: <ScrollText className="w-4 h-4" /> },
              { id: 'guardian', label: 'Legendary Guardian', icon: <Crown className="w-4 h-4" /> },
              { id: 'landmarks', label: 'Sacred Landmarks', icon: <Landmark className="w-4 h-4" /> },
            ] as const
          ).map((tab) => {
            const selected = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sound.playClick('tab');
                  setActiveSection(tab.id);
                }}
                className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'border-amber-400 dawn:border-amber-600 text-amber-200 dawn:text-amber-950 bg-slate-900/80 dawn:bg-[#fffaf0]'
                    : 'border-transparent text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Codex Reading Body */}
        <div className="p-5 sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeEntry.chapterId}-${activeSection}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* TAB 1: REALM HISTORY */}
              {activeSection === 'history' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Main Chronicle Columns */}
                  <div className="lg:col-span-8 space-y-5">
                    {activeEntry.history.map((section, idx) => (
                      <article
                        key={section.heading}
                        className="p-5 rounded-2xl bg-slate-950/65 dawn:bg-[#f6ecdc]/75 border border-slate-800/90 dawn:border-amber-200/90"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                          <span className={`text-[10px] font-mono uppercase tracking-[0.18em] font-bold ${accent.badgeText}`}>
                            Chronicle 0{idx + 1} · {section.era}
                          </span>
                        </div>
                        <h5 className="text-lg font-bold font-rpg text-white dawn:text-stone-900 mb-2.5">
                          {section.heading}
                        </h5>
                        <p className="text-sm text-slate-300 dawn:text-stone-700 leading-relaxed">
                          {section.body}
                        </p>
                      </article>
                    ))}
                  </div>

                  {/* Archivist Sidebar: Discipline, Relic & Unsealable Epilogue */}
                  <aside className="lg:col-span-4 space-y-4">
                    <div className={`p-5 rounded-2xl border ${accent.subtleBg} ${accent.subtleBorder} space-y-3.5`}>
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dawn:text-stone-600 block mb-0.5">
                          Arcane Discipline
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-white dawn:text-stone-900 leading-snug">
                          {activeEntry.arcaneDiscipline}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/10 dawn:border-amber-300/60">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dawn:text-stone-600 block mb-0.5">
                          Sacred Relic
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-amber-300 dawn:text-amber-900 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>{activeEntry.sacredRelic}</span>
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/10 dawn:border-amber-300/60">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-300 dawn:text-stone-700 font-semibold">
                            Exploration Progress
                          </span>
                          <span className="font-mono tabular-nums font-bold text-white dawn:text-stone-900">
                            {activeProgress.cleared}/{activeProgress.total}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-900/90 dawn:bg-amber-200/70 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${accent.bar} transition-all duration-500`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Secret Chronicle / Victory Epilogue */}
                    <div className="p-5 rounded-2xl bg-slate-950/75 dawn:bg-[#faf2e4] border border-amber-500/35 dawn:border-amber-400/80">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 dawn:text-amber-800 flex items-center gap-1.5">
                          {activeProgress.bossCleared ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 dawn:text-emerald-700" />
                          ) : (
                            <Lock className="w-4 h-4 text-amber-400 dawn:text-amber-700" />
                          )}
                          <span>Victory Epilogue</span>
                        </span>
                        <span className="text-[10px] font-mono uppercase text-slate-400 dawn:text-stone-600">
                          {activeProgress.bossCleared ? 'Unsealed' : 'Sealed'}
                        </span>
                      </div>

                      {activeProgress.bossCleared ? (
                        <div className="space-y-2.5 text-xs text-slate-200 dawn:text-stone-800 leading-relaxed">
                          {activeChapterDef.storyCompletion.map((line, i) => (
                            <p key={i}>{line}</p>
                          ))}
                          <p className="pt-2 border-t border-amber-500/20 dawn:border-amber-300/70 italic text-amber-200/90 dawn:text-amber-900">
                            {activeEntry.guardian.secretReflection}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 dawn:text-stone-600 leading-relaxed">
                          Defeat{' '}
                          <strong className="text-amber-300 dawn:text-amber-900">
                            {activeEntry.guardian.name}
                          </strong>{' '}
                          at Stage {activeProgress.total} to unseal this realm&apos;s Victory
                          Epilogue and the Guardian&apos;s secret reflection.
                        </p>
                      )}
                    </div>
                  </aside>
                </div>
              )}

              {/* TAB 2: LEGENDARY GUARDIAN */}
              {activeSection === 'guardian' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Guardian Portrait Column */}
                    <div className="lg:col-span-4 flex flex-col items-center text-center p-5 rounded-2xl bg-gradient-to-b from-slate-950/90 via-slate-950/75 to-slate-900/90 dawn:from-amber-50 dawn:via-[#faf2e4] dawn:to-[#f3e7d3] border border-amber-400/45 dawn:border-amber-400/85">
                      <div className="relative mb-4">
                        <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-3xl overflow-hidden border-2 border-amber-400/80 dawn:border-amber-500 shadow-[0_0_32px_rgba(251,191,36,0.28)] bg-slate-950">
                          <img
                            src={activeEntry.guardian.portrait}
                            alt={activeEntry.guardian.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold">
                          {activeProgress.bossCleared ? (
                            <span className="inline-flex items-center gap-1 text-emerald-300 dawn:text-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Guardian Vanquished
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-300 dawn:text-amber-800">
                              <Crown className="w-3.5 h-3.5" />
                              Stage {activeProgress.total} Final Boss
                            </span>
                          )}
                        </div>
                      </div>

                      <h5 className="text-xl font-black font-rpg text-white dawn:text-stone-900">
                        {activeEntry.guardian.name}
                      </h5>
                      <p className="text-xs font-bold text-amber-300 dawn:text-amber-800 mt-0.5">
                        {activeEntry.guardian.title}
                      </p>
                      <p className="text-[11px] text-slate-400 dawn:text-stone-600 mt-1">
                        {activeEntry.guardian.epithet}
                      </p>

                      <blockquote className="mt-4 pt-3.5 border-t border-slate-800 dawn:border-amber-300/75 text-xs italic text-slate-300 dawn:text-stone-700 leading-relaxed">
                        &ldquo;{activeEntry.guardian.quote}&rdquo;
                      </blockquote>
                    </div>

                    {/* Guardian Lore & Battle Doctrine */}
                    <div className="lg:col-span-8 space-y-4">
                      <div className="p-5 rounded-2xl bg-slate-950/65 dawn:bg-[#f6ecdc]/75 border border-slate-800/90 dawn:border-amber-200/90">
                        <h6 className="text-xs font-mono uppercase tracking-[0.18em] font-bold text-amber-300 dawn:text-amber-800 mb-2">
                          Origin &amp; Legend
                        </h6>
                        <p className="text-sm text-slate-200 dawn:text-stone-800 leading-relaxed">
                          {activeEntry.guardian.originStory}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-950/65 dawn:bg-[#f6ecdc]/75 border border-slate-800/90 dawn:border-amber-200/90">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300 dawn:text-rose-800 mb-2">
                            <Swords className="w-4 h-4 shrink-0" />
                            <span>Signature Trial</span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-300 dawn:text-stone-700 leading-relaxed">
                            {activeEntry.guardian.signatureTrial}
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-950/65 dawn:bg-[#f6ecdc]/75 border border-slate-800/90 dawn:border-amber-200/90">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300 dawn:text-teal-800 mb-2">
                            <Shield className="w-4 h-4 shrink-0" />
                            <span>Archivist&apos;s Strategy</span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-300 dawn:text-stone-700 leading-relaxed">
                            {activeEntry.guardian.tacticalInsight}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Realm Vanguard Bestiary */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h6 className="text-sm font-extrabold font-rpg uppercase tracking-wider text-white dawn:text-stone-900 flex items-center gap-2">
                        <Swords className="w-4 h-4 text-amber-400 dawn:text-amber-700" />
                        <span>Vanguard Guardians of {activeEntry.shortName}</span>
                      </h6>
                      <span className="text-[11px] font-mono text-slate-400 dawn:text-stone-600">
                        4 Recorded Archetypes
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {activeEntry.guardian.vanguard.map((foe) => (
                        <div
                          key={foe.name}
                          className="p-4 rounded-2xl bg-slate-950/65 dawn:bg-[#f6ecdc]/75 border border-slate-800/90 dawn:border-amber-200/90"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-bold font-rpg text-white dawn:text-stone-900">
                              {foe.name}
                            </span>
                            <span className={`text-[11px] font-mono font-bold ${accent.badgeText}`}>
                              {foe.role}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 dawn:text-stone-700 leading-relaxed">
                            {foe.lore}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SACRED LANDMARKS */}
              {activeSection === 'landmarks' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {activeEntry.landmarks.map((site, idx) => (
                      <article
                        key={site.name}
                        className="p-5 rounded-2xl bg-slate-950/65 dawn:bg-[#f6ecdc]/75 border border-slate-800/90 dawn:border-amber-200/90 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className={`text-[10px] font-mono uppercase tracking-[0.16em] font-bold ${accent.badgeText}`}>
                              Site 0{idx + 1} · {site.aspect}
                            </span>
                            <Compass className="w-3.5 h-3.5 text-slate-500 dawn:text-stone-500 shrink-0" />
                          </div>
                          <h5 className="text-base font-bold font-rpg text-white dawn:text-stone-900 mb-2">
                            {site.name}
                          </h5>
                          <p className="text-xs sm:text-[13px] text-slate-300 dawn:text-stone-700 leading-relaxed">
                            {site.description}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Official Expedition Prologue Record */}
                  <div className={`p-5 rounded-2xl border ${accent.subtleBg} ${accent.subtleBorder}`}>
                    <h6 className="text-xs font-mono uppercase tracking-[0.18em] font-bold text-amber-300 dawn:text-amber-800 mb-2.5 flex items-center gap-2">
                      <ScrollText className="w-4 h-4" />
                      <span>Expedition Entry Record · {activeEntry.realmName}</span>
                    </h6>
                    <div className="space-y-2 text-xs sm:text-sm text-slate-200 dawn:text-stone-800 leading-relaxed">
                      {activeChapterDef.storyIntro.map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
