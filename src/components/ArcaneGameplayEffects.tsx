/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HeroClass } from '../types/game';
import { HERO_PORTRAITS } from '../utils/heroAssets';
import { Shield, Heart, Sparkles } from 'lucide-react';

type ArcaneThemeTone = 'light' | 'dark' | 'boss' | 'parallel' | 'correct' | 'wrong';

interface PaletteSpec {
  primaryHex: string;
  secondaryHex: string;
  trailHex: string;
  runeTextClass: string;
  glowRgba: string;
  borderClass: string;
  moteBgClass: string;
}

const ARCANE_PALETTES: Record<ArcaneThemeTone, PaletteSpec> = {
  light: {
    primaryHex: '#fbbf24',
    secondaryHex: '#fde68a',
    trailHex: '#f59e0b',
    runeTextClass: 'text-amber-300/80 dawn:text-amber-700/90',
    glowRgba: 'rgba(251, 191, 36, 0.45)',
    borderClass: 'border-amber-400/50',
    moteBgClass: 'bg-amber-300',
  },
  dark: {
    primaryHex: '#a855f7',
    secondaryHex: '#38bdf8',
    trailHex: '#c084fc',
    runeTextClass: 'text-purple-300/80 dawn:text-purple-700/90',
    glowRgba: 'rgba(168, 85, 247, 0.45)',
    borderClass: 'border-purple-400/50',
    moteBgClass: 'bg-purple-300',
  },
  boss: {
    primaryHex: '#f59e0b',
    secondaryHex: '#c084fc',
    trailHex: '#fcd34d',
    runeTextClass: 'text-amber-200/85 dawn:text-amber-800/90',
    glowRgba: 'rgba(245, 158, 11, 0.5)',
    borderClass: 'border-amber-400/65',
    moteBgClass: 'bg-amber-200',
  },
  parallel: {
    primaryHex: '#f43f5e',
    secondaryHex: '#c084fc',
    trailHex: '#fb7185',
    runeTextClass: 'text-rose-300/85 dawn:text-rose-700/90',
    glowRgba: 'rgba(244, 63, 94, 0.48)',
    borderClass: 'border-rose-400/55',
    moteBgClass: 'bg-rose-300',
  },
  correct: {
    primaryHex: '#34d399',
    secondaryHex: '#fde047',
    trailHex: '#6ee7b7',
    runeTextClass: 'text-emerald-200 dawn:text-emerald-700',
    glowRgba: 'rgba(52, 211, 153, 0.65)',
    borderClass: 'border-emerald-400/80',
    moteBgClass: 'bg-emerald-300',
  },
  wrong: {
    primaryHex: '#ef4444',
    secondaryHex: '#fb923c',
    trailHex: '#f87171',
    runeTextClass: 'text-red-300/90 dawn:text-rose-700',
    glowRgba: 'rgba(239, 68, 68, 0.6)',
    borderClass: 'border-red-500/75',
    moteBgClass: 'bg-red-400',
  },
};

const HERO_CLASS_PALETTES: Record<
  HeroClass,
  {
    primaryHex: string;
    secondaryHex: string;
    ringTextClass: string;
    glowShadow: string;
    badgeBg: string;
    moteClass: string;
  }
> = {
  knight: {
    primaryHex: '#38bdf8',
    secondaryHex: '#93c5fd',
    ringTextClass: 'text-cyan-300 dawn:text-cyan-800',
    glowShadow: 'shadow-[0_0_24px_rgba(56,189,248,0.42)]',
    badgeBg: 'from-sky-600 to-cyan-500 border-cyan-300/80',
    moteClass: 'bg-cyan-300',
  },
  mage: {
    primaryHex: '#c084fc',
    secondaryHex: '#f0abfc',
    ringTextClass: 'text-purple-300 dawn:text-purple-800',
    glowShadow: 'shadow-[0_0_24px_rgba(192,132,252,0.45)]',
    badgeBg: 'from-purple-600 to-fuchsia-500 border-purple-300/80',
    moteClass: 'bg-fuchsia-300',
  },
  light_monk: {
    primaryHex: '#fbbf24',
    secondaryHex: '#fef08a',
    ringTextClass: 'text-amber-300 dawn:text-amber-800',
    glowShadow: 'shadow-[0_0_24px_rgba(251,191,36,0.45)]',
    badgeBg: 'from-amber-500 to-yellow-500 border-amber-200/90',
    moteClass: 'bg-amber-200',
  },
};

interface FloatingRuneSpec {
  glyph: string;
  positionClass: string;
  animClass: string;
  delay: string;
  sizeClass: string;
}

const QUESTION_CARD_RUNES: FloatingRuneSpec[] = [
  { glyph: '∑', positionClass: '-top-3 left-6', animClass: 'animate-arcane-drift-a', delay: '0s', sizeClass: 'text-sm sm:text-base' },
  { glyph: 'π', positionClass: '-top-3.5 right-10', animClass: 'animate-arcane-drift-b', delay: '0.8s', sizeClass: 'text-sm sm:text-base' },
  { glyph: '∞', positionClass: 'top-1/4 -left-2.5 sm:-left-3.5', animClass: 'animate-arcane-drift-c', delay: '1.4s', sizeClass: 'text-xs sm:text-sm' },
  { glyph: 'Δ', positionClass: 'top-1/3 -right-2.5 sm:-right-3.5', animClass: 'animate-arcane-drift-a', delay: '2.1s', sizeClass: 'text-xs sm:text-sm' },
  { glyph: '∫', positionClass: 'bottom-1/4 -left-2.5 sm:-left-3', animClass: 'animate-arcane-drift-b', delay: '0.5s', sizeClass: 'text-sm sm:text-base' },
  { glyph: 'Ω', positionClass: 'bottom-1/4 -right-2.5 sm:-right-3', animClass: 'animate-arcane-drift-c', delay: '1.7s', sizeClass: 'text-xs sm:text-sm' },
  { glyph: '✦', positionClass: '-bottom-2.5 left-14', animClass: 'animate-arcane-drift-a', delay: '1.1s', sizeClass: 'text-xs' },
  { glyph: '◈', positionClass: '-bottom-2.5 right-16', animClass: 'animate-arcane-drift-b', delay: '2.4s', sizeClass: 'text-xs' },
];

const QUESTION_PARTICLE_TRAILS = [
  { left: '6%', bottom: '-10px', delay: '0s', duration: '3.4s', height: 22 },
  { left: '24%', bottom: '-12px', delay: '1.1s', duration: '3.9s', height: 18 },
  { left: '76%', bottom: '-12px', delay: '0.6s', duration: '3.5s', height: 20 },
  { left: '93%', bottom: '-10px', delay: '1.6s', duration: '3.8s', height: 24 },
  { left: '-6px', top: '42%', delay: '0.9s', duration: '3.3s', height: 18 },
  { left: 'calc(100% + 4px)', top: '46%', delay: '2.2s', duration: '3.7s', height: 18 },
  { left: '18%', top: '-8px', delay: '1.4s', duration: '4.0s', height: 14 },
  { left: '82%', top: '-8px', delay: '2.5s', duration: '3.8s', height: 14 },
];

interface QuestionCardArcaneAuraProps {
  cardType: 'light' | 'dark';
  isBoss: boolean;
  isParallelWorld: boolean;
  answerStatus: 'idle' | 'correct' | 'wrong';
}

/**
 * Perimeter arcane rune filigree, drifting mathematical runes, and twin glowing particle trails
 * that frame the active question card without obstructing text legibility.
 */
export const QuestionCardArcaneAura: React.FC<QuestionCardArcaneAuraProps> = ({
  cardType,
  isBoss,
  isParallelWorld,
  answerStatus,
}) => {
  const tone: ArcaneThemeTone =
    answerStatus === 'correct'
      ? 'correct'
      : answerStatus === 'wrong'
      ? 'wrong'
      : isParallelWorld
      ? 'parallel'
      : isBoss
      ? 'boss'
      : cardType;

  const palette = ARCANE_PALETTES[tone];
  const gradIdPrimary = `q-trail-a-${tone}`;
  const gradIdSecondary = `q-trail-b-${tone}`;

  return (
    <>
      {/* Ambient Outer Arcane Halo (behind card surface) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-[1.2rem] opacity-75 blur-md transition-all duration-500 z-0"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${palette.glowRgba}, transparent 68%), radial-gradient(ellipse at 50% 100%, ${palette.glowRgba}, transparent 72%)`,
        }}
      />

      {/* Crisp Perimeter Trails, Filigree Corners, Runes & Comet Wisps (above card border, strictly outer rim) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible z-20">

      {/* Perimeter Twin Glowing Particle Trails (SVG path runners around card border) */}
      <svg
        viewBox="0 0 1000 320"
        preserveAspectRatio="none"
        className="absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] overflow-visible"
      >
        <defs>
          <linearGradient id={gradIdPrimary} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={palette.primaryHex} stopOpacity="0" />
            <stop offset="50%" stopColor={palette.primaryHex} stopOpacity="0.95" />
            <stop offset="100%" stopColor={palette.secondaryHex} stopOpacity="1" />
          </linearGradient>
          <linearGradient id={gradIdSecondary} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.secondaryHex} stopOpacity="0" />
            <stop offset="55%" stopColor={palette.trailHex} stopOpacity="0.85" />
            <stop offset="100%" stopColor={palette.primaryHex} stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Faint inscribed perimeter hairline */}
        <rect
          x="2"
          y="2"
          width="996"
          height="316"
          rx="18"
          ry="18"
          fill="none"
          stroke={palette.primaryHex}
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />

        {/* Luminous Trail #1 gliding clockwise */}
        <rect
          x="2"
          y="2"
          width="996"
          height="316"
          rx="18"
          ry="18"
          fill="none"
          stroke={`url(#${gradIdPrimary})`}
          strokeWidth="2.8"
          strokeLinecap="round"
          pathLength={1000}
          className="animate-arcane-trail-cw"
          style={{
            filter: `drop-shadow(0 0 6px ${palette.primaryHex})`,
          }}
        />

        {/* Luminous Trail #2 gliding counter-clockwise */}
        <rect
          x="2"
          y="2"
          width="996"
          height="316"
          rx="18"
          ry="18"
          fill="none"
          stroke={`url(#${gradIdSecondary})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          pathLength={1000}
          className="animate-arcane-trail-ccw"
          style={{
            filter: `drop-shadow(0 0 5px ${palette.secondaryHex})`,
          }}
        />
      </svg>

      {/* Ornate Corner Arcane Filigree Brackets (4 corners) */}
      {[
        'top-1.5 left-1.5',
        'top-1.5 right-1.5 -scale-x-100',
        'bottom-1.5 left-1.5 -scale-y-100',
        'bottom-1.5 right-1.5 -scale-x-100 -scale-y-100',
      ].map((cornerClass, idx) => (
        <svg
          key={idx}
          viewBox="0 0 36 36"
          className={`absolute w-7 h-7 sm:w-8 sm:h-8 ${cornerClass} animate-arcane-sigil-breathe`}
          style={{ animationDelay: `${idx * 0.45}s` }}
        >
          <path
            d="M3 20 L3 7 Q3 3 7 3 L20 3"
            fill="none"
            stroke={palette.primaryHex}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeOpacity="0.78"
          />
          <path
            d="M8 14 L8 9 Q8 8 9 8 L14 8"
            fill="none"
            stroke={palette.secondaryHex}
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeOpacity="0.6"
          />
          <polygon
            points="5,5 8,5 5,8"
            fill={palette.secondaryHex}
            fillOpacity="0.85"
          />
        </svg>
      ))}

      {/* Subtle Side Astrolabe Arc Accents */}
      <svg
        viewBox="0 0 60 120"
        className="hidden sm:block absolute left-1 top-1/2 -translate-y-1/2 w-6 h-24 opacity-30"
      >
        <path
          d="M 4 12 A 48 48 0 0 1 4 108"
          fill="none"
          stroke={palette.primaryHex}
          strokeWidth="1.2"
          strokeDasharray="3 5"
        />
        <circle cx="14" cy="60" r="2.2" fill={palette.secondaryHex} />
      </svg>
      <svg
        viewBox="0 0 60 120"
        className="hidden sm:block absolute right-1 top-1/2 -translate-y-1/2 w-6 h-24 opacity-30 -scale-x-100"
      >
        <path
          d="M 4 12 A 48 48 0 0 1 4 108"
          fill="none"
          stroke={palette.primaryHex}
          strokeWidth="1.2"
          strokeDasharray="3 5"
        />
        <circle cx="14" cy="60" r="2.2" fill={palette.secondaryHex} />
      </svg>

      {/* Drifting Floating Arcane Mathematical Runes around Outer Perimeter */}
      {QUESTION_CARD_RUNES.map((rune, idx) => (
        <span
          key={idx}
          style={{
            animationDelay: rune.delay,
            textShadow: `0 0 10px ${palette.glowRgba}`,
          }}
          className={`absolute font-serif font-bold select-none ${rune.positionClass} ${rune.animClass} ${rune.sizeClass} ${palette.runeTextClass}`}
        >
          {rune.glyph}
        </span>
      ))}

      {/* Rising Magical Particle Trails (Elongated Comet Wisps) */}
      {QUESTION_PARTICLE_TRAILS.map((mote, idx) => (
        <span
          key={idx}
          style={{
            left: mote.left,
            bottom: mote.bottom,
            top: mote.top,
            animationDelay: mote.delay,
            animationDuration: mote.duration,
          }}
          className="absolute flex flex-col items-center animate-arcane-mote-trail"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${palette.moteBgClass}`}
            style={{
              boxShadow: `0 0 8px ${palette.primaryHex}, 0 0 14px ${palette.secondaryHex}`,
            }}
          />
          <span
            className="w-[1.5px] rounded-full -mt-0.5"
            style={{
              height: `${mote.height}px`,
              background: `linear-gradient(to bottom, ${palette.secondaryHex}, transparent)`,
            }}
          />
        </span>
      ))}
      </div>
    </>
  );
};

interface HeroPortraitArcaneFrameProps {
  heroClass: HeroClass;
  heroName: string;
  level: number;
  hp: number;
  maxHp: number;
  hasShieldActive?: boolean;
  answerStatus?: 'idle' | 'correct' | 'wrong';
  streak?: number;
  compact?: boolean;
}

/**
 * Hero Portrait surrounded by counter-rotating SVG arcane rune rings,
 * orbiting particle comet trails, class-tinted energy wisps, and reactive battle aura.
 */
export const HeroPortraitArcaneFrame: React.FC<HeroPortraitArcaneFrameProps> = ({
  heroClass,
  heroName,
  level,
  hp,
  maxHp,
  hasShieldActive = false,
  answerStatus = 'idle',
  streak = 0,
  compact = false,
}) => {
  const heroMeta = HERO_PORTRAITS[heroClass];
  const classPalette = HERO_CLASS_PALETTES[heroClass];
  const isDanger = hp <= 1;

  const activePrimary =
    answerStatus === 'correct'
      ? '#34d399'
      : answerStatus === 'wrong' || isDanger
      ? '#f87171'
      : hasShieldActive
      ? '#60a5fa'
      : classPalette.primaryHex;

  const activeSecondary =
    answerStatus === 'correct'
      ? '#fde047'
      : answerStatus === 'wrong' || isDanger
      ? '#fb923c'
      : hasShieldActive
      ? '#93c5fd'
      : classPalette.secondaryHex;

  const frameSize = compact ? 'w-16 h-16 sm:w-[72px] sm:h-[72px]' : 'w-16 h-16 sm:w-20 sm:h-20';
  const hpPercent = Math.min(100, Math.max(0, (hp / Math.max(1, maxHp)) * 100));

  return (
    <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
      {/* Arcane Medallion Wrapper */}
      <div className={`relative shrink-0 ${frameSize} flex items-center justify-center overflow-visible`}>
        {/* Soft Radial Class Aura Glow */}
        <div
          aria-hidden="true"
          className="absolute -inset-3 rounded-full blur-lg opacity-60 transition-colors duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${activePrimary}55 0%, ${activeSecondary}18 55%, transparent 75%)`,
          }}
        />

        {/* Outer Rotating Arcane Rune Ring SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="absolute -inset-3.5 w-[calc(100%+28px)] h-[calc(100%+28px)] animate-rune-spin pointer-events-none overflow-visible"
        >
          <circle
            cx="60"
            cy="60"
            r="53"
            fill="none"
            stroke={activePrimary}
            strokeWidth="1.25"
            strokeDasharray="6 5"
            strokeOpacity="0.65"
          />
          <circle
            cx="60"
            cy="60"
            r="47"
            fill="none"
            stroke={activeSecondary}
            strokeWidth="0.85"
            strokeOpacity="0.35"
          />
          {/* Inscribed Arcane Runes along cardinal & diagonal vertices */}
          <text x="60" y="9" textAnchor="middle" fill={activeSecondary} fontSize="7.5" fontFamily="serif" opacity="0.9">
            ∑
          </text>
          <text x="111" y="62.5" textAnchor="middle" fill={activePrimary} fontSize="7.5" fontFamily="serif" opacity="0.9">
            π
          </text>
          <text x="60" y="116" textAnchor="middle" fill={activeSecondary} fontSize="7.5" fontFamily="serif" opacity="0.9">
            ∞
          </text>
          <text x="9" y="62.5" textAnchor="middle" fill={activePrimary} fontSize="7.5" fontFamily="serif" opacity="0.9">
            Δ
          </text>
          {/* Orbiting Comet Particle Trail #1 (arc + glowing head) */}
          <path
            d="M 24 22 A 53 53 0 0 1 60 7"
            fill="none"
            stroke={activeSecondary}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          <circle
            cx="60"
            cy="7"
            r="3"
            fill="#ffffff"
            style={{ filter: `drop-shadow(0 0 5px ${activePrimary})` }}
          />
        </svg>

        {/* Inner Counter-Rotating Geometric Sigil + Orbiting Comet Trail #2 */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] animate-rune-spin-reverse pointer-events-none overflow-visible"
        >
          <polygon
            points="60,11 103,36 103,84 60,109 17,84 17,36"
            fill="none"
            stroke={activeSecondary}
            strokeWidth="0.9"
            strokeOpacity="0.38"
          />
          <path
            d="M 96 98 A 50 50 0 0 1 60 110"
            fill="none"
            stroke={activePrimary}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          <circle
            cx="60"
            cy="110"
            r="2.6"
            fill={activeSecondary}
            style={{ filter: `drop-shadow(0 0 5px ${activeSecondary})` }}
          />
        </svg>

        {/* Rising Micro Particle Trails Around Portrait */}
        {[
          { left: '8%', bottom: '6%', delay: '0s', h: 12 },
          { left: '88%', bottom: '12%', delay: '0.9s', h: 14 },
          { left: '52%', top: '-8%', delay: '1.6s', h: 10 },
        ].map((p, i) => (
          <span
            key={i}
            aria-hidden="true"
            style={{
              left: p.left,
              bottom: p.bottom,
              top: p.top,
              animationDelay: p.delay,
              animationDuration: '2.8s',
            }}
            className="pointer-events-none absolute flex flex-col items-center animate-arcane-mote-trail z-20"
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: activeSecondary,
                boxShadow: `0 0 7px ${activePrimary}`,
              }}
            />
            <span
              className="w-[1.5px] rounded-full -mt-0.5"
              style={{
                height: `${p.h}px`,
                background: `linear-gradient(to bottom, ${activePrimary}, transparent)`,
              }}
            />
          </span>
        ))}

        {/* Hero Portrait Image */}
        <div
          className={`relative z-10 w-full h-full rounded-2xl overflow-hidden border-2 bg-slate-900 transition-all duration-300 ${
            answerStatus === 'correct'
              ? 'border-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.6)] scale-105'
              : answerStatus === 'wrong'
              ? 'border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.55)]'
              : hasShieldActive
              ? 'border-blue-300 shadow-[0_0_22px_rgba(96,165,250,0.55)]'
              : `${heroMeta.accentBorder} ${classPalette.glowShadow}`
          }`}
        >
          <img
            src={heroMeta.image}
            alt={heroName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover animate-idle-breathe"
          />
          <div className="absolute inset-0 animate-shimmer pointer-events-none" />
          {hasShieldActive && (
            <div className="absolute inset-0 bg-blue-400/15 ring-2 ring-inset ring-blue-300/60 pointer-events-none" />
          )}
        </div>

        {/* Level Badge */}
        <div
          className={`absolute -bottom-1.5 -right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-gradient-to-r ${classPalette.badgeBg} border text-[9px] font-black text-white shadow-md tabular-nums`}
        >
          Lv.{level}
        </div>

        {/* Active Heart Shield Indicator */}
        {hasShieldActive && (
          <div
            title="Heartguard Shield Active"
            className="absolute -top-1.5 -right-1.5 z-20 w-5 h-5 rounded-full bg-blue-600 border border-blue-200 flex items-center justify-center text-white shadow-md"
          >
            <Shield className="w-3 h-3 fill-blue-200/30" />
          </div>
        )}
      </div>

      {/* Hero Battle Readout */}
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm sm:text-base font-bold font-rpg text-white dawn:text-stone-900 truncate max-w-[150px] sm:max-w-[200px]">
            {heroName}
          </span>
          <span className={`text-[11px] font-semibold ${classPalette.ringTextClass}`}>
            {heroMeta.classNameEn}
          </span>
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 dawn:text-amber-700 tabular-nums">
              <Sparkles className="w-3 h-3 text-amber-400 dawn:text-amber-600" />
              {streak} Streak
            </span>
          )}
        </div>

        {/* Compact HP Bar */}
        <div className="mt-1.5 flex items-center gap-2 max-w-[210px]">
          <Heart
            className={`w-3.5 h-3.5 shrink-0 fill-current ${
              isDanger ? 'text-red-400 dawn:text-rose-600 animate-pulse' : 'text-rose-400 dawn:text-rose-600'
            }`}
          />
          <div className="flex-1 h-1.5 rounded-full bg-slate-900/90 dawn:bg-amber-100 border border-slate-700/80 dawn:border-amber-300/80 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isDanger
                  ? 'bg-gradient-to-r from-red-600 to-rose-400'
                  : 'bg-gradient-to-r from-rose-500 to-pink-400'
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
          <span className="text-[11px] font-mono font-bold tabular-nums text-slate-200 dawn:text-stone-800 shrink-0">
            {hp}/{maxHp}
          </span>
        </div>

        {hasShieldActive && (
          <p className="mt-1 text-[10px] font-semibold text-blue-300 dawn:text-blue-700">
            Arcane Heartguard Ward Active
          </p>
        )}
      </div>
    </div>
  );
};

interface TopHudPortraitArcaneHaloProps {
  heroClass: HeroClass;
}

/**
 * Lightweight orbiting arcane rune ring & micro particle trail for the TopHUD hero portrait.
 */
export const TopHudPortraitArcaneHalo: React.FC<TopHudPortraitArcaneHaloProps> = ({
  heroClass,
}) => {
  const palette = HERO_CLASS_PALETTES[heroClass];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      className="pointer-events-none absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] animate-rune-spin overflow-visible z-0"
    >
      <circle
        cx="40"
        cy="40"
        r="36"
        fill="none"
        stroke={palette.primaryHex}
        strokeWidth="1"
        strokeDasharray="4 6"
        strokeOpacity="0.48"
      />
      <path
        d="M 18 12 A 36 36 0 0 1 40 4"
        fill="none"
        stroke={palette.secondaryHex}
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <circle
        cx="40"
        cy="4"
        r="2.2"
        fill="#ffffff"
        style={{ filter: `drop-shadow(0 0 4px ${palette.primaryHex})` }}
      />
    </svg>
  );
};
