/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useMemo, useState } from 'react';
import { CharacterData } from '../types/game';
import {
  AchievementCategory,
  AchievementDefinition,
  AchievementIconKey,
  AchievementRarity,
  evaluateCharacterAchievements,
} from '../data/achievements';
import { formatSpeedrunTime } from '../data/speedrun';
import {
  Award,
  Check,
  Coins,
  Compass,
  Crown,
  Flag,
  Flame,
  Gem,
  Lock,
  Map as MapIcon,
  ScrollText,
  Swords,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { sound } from '../utils/sound';

interface AchievementShowcaseProps {
  character: CharacterData;
}

interface BeamPalette {
  beamCore: string;
  beamMid: string;
  beamEdge: string;
  pedestalGlow: string;
  glare: string;
  sparkPrimary: string;
  sparkAccent: string;
}

interface TiltState {
  rx: number;
  ry: number;
  gx: number;
  gy: number;
  hovered: boolean;
}

const DEFAULT_TILT: TiltState = {
  rx: 0,
  ry: 0,
  gx: 50,
  gy: 35,
  hovered: false,
};

const RARITY_STYLES: Record<
  AchievementRarity,
  {
    label: string;
    cardUnlocked: string;
    emblemUnlocked: string;
    pill: string;
    bar: string;
    beam: BeamPalette;
  }
> = {
  bronze: {
    label: 'Bronze',
    cardUnlocked:
      'bg-gradient-to-br from-amber-950/60 via-orange-950/35 to-slate-950/90 dawn:from-amber-100/90 dawn:via-orange-50 dawn:to-[#fffaf0] border-amber-600/60 dawn:border-amber-400 shadow-lg shadow-amber-950/30 dawn:shadow-amber-900/10',
    emblemUnlocked:
      'bg-gradient-to-br from-amber-700 via-orange-600 to-amber-800 border-amber-400/80 text-amber-100',
    pill: 'bg-amber-950/80 dawn:bg-amber-100 text-amber-300 dawn:text-amber-900 border-amber-600/50 dawn:border-amber-400',
    bar: 'from-amber-600 to-orange-400',
    beam: {
      beamCore: 'rgba(254, 215, 170, 0.72)',
      beamMid: 'rgba(249, 115, 22, 0.34)',
      beamEdge: 'rgba(217, 119, 6, 0)',
      pedestalGlow: 'rgba(251, 146, 60, 0.5)',
      glare: 'rgba(254, 215, 170, 0.28)',
      sparkPrimary: '#fed7aa',
      sparkAccent: '#fb923c',
    },
  },
  silver: {
    label: 'Silver',
    cardUnlocked:
      'bg-gradient-to-br from-slate-800/80 via-sky-950/45 to-slate-950/95 dawn:from-sky-100/80 dawn:via-slate-50 dawn:to-[#fffaf0] border-sky-400/60 dawn:border-sky-400 shadow-lg shadow-sky-950/35 dawn:shadow-sky-900/10',
    emblemUnlocked:
      'bg-gradient-to-br from-slate-300 via-sky-200 to-slate-500 border-white/80 text-slate-950',
    pill: 'bg-sky-950/80 dawn:bg-sky-100 text-sky-200 dawn:text-sky-900 border-sky-400/50 dawn:border-sky-400',
    bar: 'from-sky-400 to-cyan-300',
    beam: {
      beamCore: 'rgba(224, 242, 254, 0.78)',
      beamMid: 'rgba(56, 189, 248, 0.38)',
      beamEdge: 'rgba(14, 165, 233, 0)',
      pedestalGlow: 'rgba(125, 211, 252, 0.55)',
      glare: 'rgba(224, 242, 254, 0.3)',
      sparkPrimary: '#e0f2fe',
      sparkAccent: '#38bdf8',
    },
  },
  gold: {
    label: 'Gold',
    cardUnlocked:
      'bg-gradient-to-br from-amber-900/55 via-yellow-950/45 to-slate-950/95 dawn:from-amber-100 dawn:via-yellow-50 dawn:to-[#fffaf0] border-amber-400/80 dawn:border-amber-500 shadow-xl shadow-amber-900/35 dawn:shadow-amber-900/10',
    emblemUnlocked:
      'bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 border-yellow-200 text-slate-950',
    pill: 'bg-amber-500/20 dawn:bg-amber-100 text-amber-200 dawn:text-amber-900 border-amber-400/60 dawn:border-amber-500',
    bar: 'from-amber-400 to-yellow-300',
    beam: {
      beamCore: 'rgba(254, 249, 195, 0.85)',
      beamMid: 'rgba(251, 191, 36, 0.42)',
      beamEdge: 'rgba(245, 158, 11, 0)',
      pedestalGlow: 'rgba(251, 191, 36, 0.62)',
      glare: 'rgba(254, 240, 138, 0.34)',
      sparkPrimary: '#fef08a',
      sparkAccent: '#f59e0b',
    },
  },
  legendary: {
    label: 'Legendary',
    cardUnlocked:
      'bg-gradient-to-br from-purple-950/75 via-amber-950/55 to-slate-950/95 dawn:from-purple-100/90 dawn:via-amber-50 dawn:to-[#fffaf0] border-amber-300/90 dawn:border-purple-400 shadow-2xl shadow-amber-500/25 dawn:shadow-purple-900/10',
    emblemUnlocked:
      'bg-gradient-to-br from-amber-300 via-fuchsia-400 to-amber-500 border-amber-200 text-slate-950',
    pill: 'bg-gradient-to-r from-amber-500/25 to-fuchsia-500/25 dawn:from-amber-100 dawn:to-purple-100 text-amber-200 dawn:text-purple-900 border-amber-300/70 dawn:border-purple-400',
    bar: 'from-amber-400 via-fuchsia-400 to-cyan-300',
    beam: {
      beamCore: 'rgba(254, 240, 138, 0.9)',
      beamMid: 'rgba(232, 121, 249, 0.42)',
      beamEdge: 'rgba(56, 189, 248, 0)',
      pedestalGlow: 'rgba(232, 121, 249, 0.58)',
      glare: 'rgba(250, 204, 21, 0.36)',
      sparkPrimary: '#fef08a',
      sparkAccent: '#e879f9',
    },
  },
};

const LOCKED_BEAM_PALETTE: BeamPalette = {
  beamCore: 'rgba(203, 213, 225, 0.42)',
  beamMid: 'rgba(148, 163, 184, 0.18)',
  beamEdge: 'rgba(100, 116, 139, 0)',
  pedestalGlow: 'rgba(148, 163, 184, 0.25)',
  glare: 'rgba(226, 232, 240, 0.2)',
  sparkPrimary: '#e2e8f0',
  sparkAccent: '#94a3b8',
};

const getTrophyBeamPalette = (
  icon: AchievementIconKey,
  rarity: AchievementRarity,
  unlocked: boolean
): BeamPalette => {
  if (!unlocked) return LOCKED_BEAM_PALETTE;
  if (icon === 'trophy_crystal') {
    return {
      beamCore: 'rgba(207, 250, 254, 0.88)',
      beamMid: 'rgba(34, 211, 238, 0.42)',
      beamEdge: 'rgba(6, 182, 212, 0)',
      pedestalGlow: 'rgba(34, 211, 238, 0.6)',
      glare: 'rgba(165, 243, 252, 0.35)',
      sparkPrimary: '#cffafe',
      sparkAccent: '#22d3ee',
    };
  }
  if (icon === 'trophy_sky') {
    return {
      beamCore: 'rgba(219, 234, 254, 0.88)',
      beamMid: 'rgba(96, 165, 250, 0.44)',
      beamEdge: 'rgba(37, 99, 235, 0)',
      pedestalGlow: 'rgba(96, 165, 250, 0.6)',
      glare: 'rgba(191, 219, 254, 0.35)',
      sparkPrimary: '#dbeafe',
      sparkAccent: '#60a5fa',
    };
  }
  if (icon === 'trophy_swamp') {
    return {
      beamCore: 'rgba(243, 232, 255, 0.88)',
      beamMid: 'rgba(192, 132, 252, 0.44)',
      beamEdge: 'rgba(147, 51, 234, 0)',
      pedestalGlow: 'rgba(192, 132, 252, 0.6)',
      glare: 'rgba(233, 213, 255, 0.35)',
      sparkPrimary: '#f3e8ff',
      sparkAccent: '#c084fc',
    };
  }
  return RARITY_STYLES[rarity].beam;
};

const renderBadgeIcon = (icon: AchievementIconKey, className: string) => {
  switch (icon) {
    case 'compass':
      return <Compass className={className} />;
    case 'map':
      return <MapIcon className={className} />;
    case 'flag':
      return <Flag className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'zap':
    case 'bolt':
      return <Zap className={className} />;
    case 'timer':
    case 'stopwatch':
      return <Timer className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'gem':
      return <Gem className={className} />;
    case 'scroll':
      return <ScrollText className={className} />;
    case 'swords':
      return <Swords className={className} />;
    case 'trophy_crown':
      return <Crown className={className} />;
    default:
      return <Trophy className={className} />;
  }
};

const SparkleStarSvg: React.FC<{ color: string; className: string }> = ({ color, className }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8 0L9.9 6.1L16 8L9.9 9.9L8 16L6.1 9.9L0 8L6.1 6.1Z" fill={color} />
  </svg>
);

/**
 * Volumetric glittering particle beam & rising stardust motes behind/around
 * trophy statues and achievement badge medallions.
 */
const GlitterParticleBeam: React.FC<{
  variant: 'trophy' | 'badge';
  palette: BeamPalette;
  unlocked: boolean;
  hovered: boolean;
  tiltY: number;
}> = ({ variant, palette, unlocked, hovered, tiltY }) => {
  const showBeam = unlocked || hovered;
  const beamIntensity = hovered ? (unlocked ? 1 : 0.72) : unlocked ? 0.64 : 0;

  if (variant === 'trophy') {
    return (
      <div
        className="pointer-events-none absolute -inset-x-4 -top-6 -bottom-2 overflow-visible transition-opacity duration-300"
        style={{ opacity: showBeam ? beamIntensity : 0 }}
        aria-hidden="true"
      >
        {/* Tilting Volumetric Light Shaft */}
        <div
          className="absolute left-1/2 bottom-1 w-24 h-36 origin-bottom transition-transform duration-150"
          style={{
            transform: `translateX(-50%) rotate(${tiltY * 0.55}deg) scaleX(${hovered ? 1.18 : 1})`,
          }}
        >
          <div
            className="absolute inset-x-0 bottom-0 h-full animate-trophy-beam-pulse"
            style={{
              left: '50%',
              width: '100%',
              background: `linear-gradient(to top, ${palette.beamCore} 0%, ${palette.beamMid} 46%, ${palette.beamEdge} 100%)`,
              clipPath: 'polygon(14% 0%, 86% 0%, 72% 100%, 28% 100%)',
              filter: 'blur(4px)',
            }}
          />
          {/* Narrow Razor Core Beam */}
          <div
            className="absolute left-1/2 bottom-0 -translate-x-1/2 w-7 h-32"
            style={{
              background: `linear-gradient(to top, ${palette.beamCore} 0%, ${palette.beamMid} 58%, transparent 100%)`,
              filter: 'blur(2px)',
              opacity: hovered ? 0.95 : 0.65,
            }}
          />
        </div>

        {/* Luminous Pedestal Pool Glow */}
        <div
          className="absolute left-1/2 bottom-1 -translate-x-1/2 w-20 h-4 rounded-full transition-all duration-300"
          style={{
            background: `radial-gradient(ellipse at center, ${palette.pedestalGlow} 0%, transparent 72%)`,
            transform: `translateX(-50%) scale(${hovered ? 1.28 : 1})`,
            filter: 'blur(4px)',
          }}
        />

        {/* Rising Glittering Star Particles inside Beam */}
        <span className="absolute left-[26%] bottom-3 animate-glitter-rise-1">
          <SparkleStarSvg color={palette.sparkPrimary} className="w-3 h-3 drop-shadow-[0_0_6px_rgba(255,255,255,0.85)]" />
        </span>
        <span className="absolute left-[66%] bottom-4 animate-glitter-rise-2">
          <SparkleStarSvg color={palette.sparkAccent} className="w-2.5 h-2.5 drop-shadow-[0_0_5px_rgba(255,255,255,0.75)]" />
        </span>
        <span className="absolute left-[47%] bottom-2 animate-glitter-rise-3">
          <SparkleStarSvg color={palette.sparkPrimary} className="w-2.5 h-2.5 drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
        </span>
        <span className="absolute left-[36%] bottom-5 animate-glitter-rise-4">
          <span
            className="block w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: palette.sparkPrimary,
              boxShadow: `0 0 8px ${palette.sparkAccent}`,
            }}
          />
        </span>
        <span className="absolute left-[58%] bottom-6 animate-glitter-rise-5">
          <span
            className="block w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: palette.sparkAccent,
              boxShadow: `0 0 8px ${palette.sparkPrimary}`,
            }}
          />
        </span>

        {/* Corner Twinkling Glints */}
        <span className="absolute right-[18%] top-4 animate-glitter-twinkle">
          <SparkleStarSvg color={palette.sparkPrimary} className="w-2.5 h-2.5" />
        </span>
        <span
          className="absolute left-[18%] top-8 animate-glitter-twinkle"
          style={{ animationDelay: '0.9s' }}
        >
          <SparkleStarSvg color={palette.sparkAccent} className="w-2 h-2" />
        </span>
      </div>
    );
  }

  // Compact Medallion Badge Glittering Beam
  return (
    <div
      className="pointer-events-none absolute -inset-3 overflow-visible transition-opacity duration-300"
      style={{ opacity: showBeam ? beamIntensity : 0 }}
      aria-hidden="true"
    >
      {/* Focused Upward Light Cone Behind Medallion */}
      <div
        className="absolute left-1/2 bottom-1 w-14 h-20 origin-bottom transition-transform duration-150"
        style={{
          transform: `translateX(-50%) rotate(${tiltY * 0.6}deg) scale(${hovered ? 1.2 : 1})`,
        }}
      >
        <div
          className="absolute inset-x-0 bottom-0 h-full animate-trophy-beam-pulse"
          style={{
            left: '50%',
            width: '100%',
            background: `linear-gradient(to top, ${palette.beamCore} 0%, ${palette.beamMid} 52%, ${palette.beamEdge} 100%)`,
            clipPath: 'polygon(12% 0%, 88% 0%, 72% 100%, 28% 100%)',
            filter: 'blur(3px)',
          }}
        />
      </div>

      {/* Rising Micro-Glitter Stars around Medallion */}
      <span className="absolute left-[22%] bottom-2 animate-glitter-rise-1">
        <SparkleStarSvg color={palette.sparkPrimary} className="w-2.5 h-2.5" />
      </span>
      <span className="absolute right-[20%] bottom-3 animate-glitter-rise-2">
        <SparkleStarSvg color={palette.sparkAccent} className="w-2 h-2" />
      </span>
      <span className="absolute left-[48%] bottom-1 animate-glitter-rise-3">
        <span
          className="block w-1.5 h-1.5 rounded-full"
          style={{
            backgroundColor: palette.sparkPrimary,
            boxShadow: `0 0 6px ${palette.sparkAccent}`,
          }}
        />
      </span>
      {hovered && (
        <span className="absolute right-[12%] top-1 animate-glitter-twinkle">
          <SparkleStarSvg color={palette.sparkPrimary} className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
};

/** Sculpted SVG Goblet / Crown Trophy for the Trophy Hall Pedestals */
const SculptedTrophyArt: React.FC<{
  icon: AchievementIconKey;
  unlocked: boolean;
  hovered?: boolean;
}> = ({ icon, unlocked, hovered = false }) => {
  const palette =
    icon === 'trophy_crystal'
      ? { top: '#67e8f9', mid: '#06b6d4', base: '#0e7490', glow: 'rgba(34,211,238,0.65)' }
      : icon === 'trophy_sky'
      ? { top: '#bfdbfe', mid: '#3b82f6', base: '#1d4ed8', glow: 'rgba(96,165,250,0.65)' }
      : icon === 'trophy_swamp'
      ? { top: '#e9d5ff', mid: '#a855f7', base: '#6b21a8', glow: 'rgba(192,132,252,0.65)' }
      : { top: '#fef08a', mid: '#f59e0b', base: '#b45309', glow: 'rgba(251,191,36,0.78)' };

  const gradId = `trophy-grad-${icon}-${unlocked ? 'on' : 'off'}`;

  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 sm:w-20 sm:h-20 mx-auto transition-[filter] duration-300"
      style={{
        filter: unlocked
          ? hovered
            ? `drop-shadow(0 8px 18px ${palette.glow}) drop-shadow(0 0 10px rgba(255,255,255,0.45))`
            : `drop-shadow(0 0 14px ${palette.glow})`
          : hovered
          ? 'drop-shadow(0 6px 12px rgba(148,163,184,0.4))'
          : 'none',
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? palette.top : '#64748b'} />
          <stop offset="52%" stopColor={unlocked ? palette.mid : '#334155'} />
          <stop offset="100%" stopColor={unlocked ? palette.base : '#1e293b'} />
        </linearGradient>
      </defs>

      {icon === 'trophy_crown' ? (
        <>
          {/* Grand Odyssey Sovereign Crown */}
          <path
            d="M14 50 L18 24 L31 36 L40 16 L49 36 L62 24 L66 50 Z"
            fill={`url(#${gradId})`}
            stroke={unlocked ? '#fef9c3' : '#64748b'}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect
            x="15"
            y="50"
            width="50"
            height="9"
            rx="3"
            fill={unlocked ? '#d97706' : '#1e293b'}
            stroke={unlocked ? '#fde68a' : '#475569'}
            strokeWidth="1.8"
          />
          <circle cx="40" cy="14" r="3.5" fill={unlocked ? '#fef08a' : '#64748b'} />
          <circle cx="17" cy="22" r="2.8" fill={unlocked ? '#67e8f9' : '#64748b'} />
          <circle cx="63" cy="22" r="2.8" fill={unlocked ? '#e879f9' : '#64748b'} />
          <path
            d="M24 64 H56 L60 71 H20 Z"
            fill={unlocked ? '#78350f' : '#0f172a'}
            stroke={unlocked ? '#fbbf24' : '#334155'}
            strokeWidth="1.5"
          />
        </>
      ) : (
        <>
          {/* Sculpted Goblet Handles */}
          <path
            d="M22 22 C10 22 10 38 22 40"
            fill="none"
            stroke={unlocked ? palette.top : '#475569'}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M58 22 C70 22 70 38 58 40"
            fill="none"
            stroke={unlocked ? palette.top : '#475569'}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Goblet Chalice */}
          <path
            d="M22 16 H58 L54 38 C52 46 47 50 40 50 C33 50 28 46 26 38 Z"
            fill={`url(#${gradId})`}
            stroke={unlocked ? '#ffffff' : '#64748b'}
            strokeOpacity={unlocked ? '0.72' : '0.5'}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Emblem Gem inside Chalice */}
          <polygon
            points="40,23 46,31 40,39 34,31"
            fill={unlocked ? '#fef9c3' : '#1e293b'}
            fillOpacity={unlocked ? '0.92' : '0.8'}
          />
          {/* Stem & Pedestal Base */}
          <rect
            x="36"
            y="50"
            width="8"
            height="11"
            rx="2"
            fill={unlocked ? palette.mid : '#334155'}
          />
          <path
            d="M25 61 H55 L59 69 H21 Z"
            fill={unlocked ? '#1e293b' : '#0f172a'}
            stroke={unlocked ? palette.top : '#334155'}
            strokeWidth="1.8"
          />
        </>
      )}
    </svg>
  );
};

interface InteractiveTrophyCardProps {
  definition: AchievementDefinition;
  progress: number;
  target: number;
  unlocked: boolean;
  unlockedAt?: number;
}

const InteractiveTrophyCard: React.FC<InteractiveTrophyCardProps> = ({
  definition,
  progress,
  target,
  unlocked,
  unlockedAt,
}) => {
  const [tilt, setTilt] = useState<TiltState>(DEFAULT_TILT);
  const rarity = RARITY_STYLES[definition.rarity];
  const beamPalette = getTrophyBeamPalette(definition.icon, definition.rarity, unlocked);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const nx = (px - 0.5) * 2;
    const ny = (py - 0.5) * 2;
    setTilt({
      rx: -ny * 10,
      ry: nx * 11,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setTilt(DEFAULT_TILT);
  }, []);

  return (
    <div
      className="trophy-tilt-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        className={`trophy-tilt-surface group relative rounded-2xl p-4 border text-center overflow-hidden select-none ${
          unlocked
            ? rarity.cardUnlocked
            : 'bg-slate-950/65 dawn:bg-[#f3e7d3]/85 border-slate-800/90 dawn:border-amber-200/80 opacity-85 hover:opacity-100'
        }`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.hovered ? -4 : 0}px)`,
          transition: tilt.hovered
            ? 'transform 110ms ease-out, box-shadow 220ms ease-out, border-color 220ms ease-out'
            : 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 350ms ease-out',
        }}
      >
        {/* Dynamic Cursor-Reactive Specular Holographic Glare */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.hovered ? 1 : 0,
            background: `radial-gradient(circle 140px at ${tilt.gx}% ${tilt.gy}%, ${beamPalette.glare}, transparent 72%)`,
          }}
          aria-hidden="true"
        />

        {/* Diagonal Glitter Beam Sweep */}
        {(unlocked || tilt.hovered) && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div
              className="absolute inset-y-0 left-0 w-1/2 animate-trophy-beam-sweep"
              style={{
                background: `linear-gradient(90deg, transparent, ${beamPalette.glare}, rgba(255,255,255,0.45), transparent)`,
              }}
            />
          </div>
        )}

        <div className="relative z-10 flex items-center justify-between mb-1">
          <span
            className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
              unlocked
                ? rarity.pill
                : 'bg-slate-900 dawn:bg-white/70 border-slate-800 dawn:border-amber-200 text-slate-500 dawn:text-stone-500'
            }`}
          >
            {rarity.label}
          </span>
          {unlocked ? (
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-400/60 dawn:border-emerald-400 flex items-center justify-center text-emerald-300 dawn:text-emerald-700">
              <Check className="w-3 h-3" />
            </span>
          ) : (
            <Lock className="w-3.5 h-3.5 text-slate-600 dawn:text-stone-400" />
          )}
        </div>

        {/* 3D Floating Trophy Showcase with Glittering Particle Beam */}
        <div className="relative my-3 py-1 flex items-center justify-center">
          <GlitterParticleBeam
            variant="trophy"
            palette={beamPalette}
            unlocked={unlocked}
            hovered={tilt.hovered}
            tiltY={tilt.ry}
          />
          <div
            className="trophy-tilt-pop relative z-10"
            style={{
              transform: `translate3d(${tilt.ry * 0.45}px, ${-tilt.rx * 0.35}px, ${tilt.hovered ? 34 : 12}px) rotateX(${tilt.rx * 0.6}deg) rotateY(${tilt.ry * 0.75}deg) scale(${tilt.hovered ? 1.1 : 1})`,
              transition: tilt.hovered
                ? 'transform 110ms ease-out'
                : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <SculptedTrophyArt icon={definition.icon} unlocked={unlocked} hovered={tilt.hovered} />
          </div>
        </div>

        <h5
          className={`relative z-10 text-xs sm:text-sm font-black font-rpg leading-tight ${
            unlocked
              ? 'text-amber-100 dawn:text-stone-900'
              : 'text-slate-400 dawn:text-stone-600'
          }`}
        >
          {definition.title}
        </h5>
        <p className="relative z-10 text-[10px] text-slate-400 dawn:text-stone-600 mt-1 leading-snug">
          {definition.description}
        </p>

        <div className="relative z-10 mt-2.5 pt-2 border-t border-white/5 dawn:border-amber-300/40 text-[10px] font-mono tabular-nums">
          {unlocked ? (
            <span className="text-emerald-300 dawn:text-emerald-700 font-bold">
              Earned{' '}
              {unlockedAt
                ? new Date(unlockedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })
                : ''}
            </span>
          ) : (
            <span className="text-slate-500 dawn:text-stone-500">
              Progress: {progress}/{target}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

interface InteractiveBadgeCardProps {
  definition: AchievementDefinition;
  progress: number;
  target: number;
  unlocked: boolean;
  unlockedAt?: number;
}

const InteractiveBadgeCard: React.FC<InteractiveBadgeCardProps> = ({
  definition,
  progress,
  target,
  unlocked,
  unlockedAt,
}) => {
  const [tilt, setTilt] = useState<TiltState>(DEFAULT_TILT);
  const rarity = RARITY_STYLES[definition.rarity];
  const beamPalette = unlocked ? rarity.beam : LOCKED_BEAM_PALETTE;
  const pct = Math.min(100, Math.round((progress / Math.max(1, target)) * 100));

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const nx = (px - 0.5) * 2;
    const ny = (py - 0.5) * 2;
    setTilt({
      rx: -ny * 7.5,
      ry: nx * 8.5,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setTilt(DEFAULT_TILT);
  }, []);

  return (
    <div
      className="trophy-tilt-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        className={`trophy-tilt-surface group relative rounded-2xl p-3.5 border flex items-start gap-3 overflow-hidden select-none ${
          unlocked
            ? rarity.cardUnlocked
            : 'bg-slate-950/60 dawn:bg-[#f3e7d3]/85 border-slate-800/90 dawn:border-amber-200/80 opacity-85 hover:opacity-100'
        }`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.hovered ? -2 : 0}px)`,
          transition: tilt.hovered
            ? 'transform 110ms ease-out, box-shadow 220ms ease-out'
            : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease-out',
        }}
      >
        {/* Dynamic Cursor-Following Light Sheen */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.hovered ? 1 : 0,
            background: `radial-gradient(circle 130px at ${tilt.gx}% ${tilt.gy}%, ${beamPalette.glare}, transparent 70%)`,
          }}
          aria-hidden="true"
        />

        {/* 3D Interactive Metallic Emblem Medallion + Glittering Particle Beam */}
        <div className="relative shrink-0 mt-0.5">
          <GlitterParticleBeam
            variant="badge"
            palette={beamPalette}
            unlocked={unlocked}
            hovered={tilt.hovered}
            tiltY={tilt.ry}
          />
          <div
            className={`trophy-tilt-pop relative z-10 w-11 h-11 rounded-2xl border-2 flex items-center justify-center overflow-hidden ${
              unlocked
                ? rarity.emblemUnlocked
                : 'bg-slate-900 dawn:bg-[#e8dcc8] border-slate-700 dawn:border-amber-300/70 text-slate-500 dawn:text-stone-500'
            }`}
            style={{
              transform: `translate3d(${tilt.ry * 0.35}px, ${-tilt.rx * 0.35}px, ${tilt.hovered ? 26 : 10}px) rotateX(${tilt.rx * 0.9}deg) rotateY(${tilt.ry * 1.05}deg) scale(${tilt.hovered ? 1.13 : 1})`,
              boxShadow: tilt.hovered
                ? `0 10px 20px -4px ${beamPalette.pedestalGlow}, 0 0 12px ${beamPalette.beamCore}`
                : unlocked
                ? `0 4px 12px -2px ${beamPalette.pedestalGlow}`
                : undefined,
              transition: tilt.hovered
                ? 'transform 105ms ease-out, box-shadow 180ms ease-out'
                : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease-out',
            }}
          >
            {/* Specular Foil Glint on Medallion Surface */}
            <span
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: tilt.hovered ? 0.85 : unlocked ? 0.3 : 0,
                background: `radial-gradient(circle 28px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.75), transparent 65%)`,
              }}
              aria-hidden="true"
            />
            {/* Periodic Shimmer Sweep Across Medallion */}
            {(unlocked || tilt.hovered) && (
              <span
                className="pointer-events-none absolute inset-y-0 left-0 w-2/3 animate-trophy-beam-sweep"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.58), transparent)',
                }}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
              {unlocked ? renderBadgeIcon(definition.icon, 'w-5 h-5') : <Lock className="w-4 h-4" />}
            </span>
          </div>
        </div>

        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <h5
              className={`text-xs font-extrabold font-rpg truncate ${
                unlocked
                  ? 'text-white dawn:text-stone-900'
                  : 'text-slate-400 dawn:text-stone-600'
              }`}
            >
              {definition.title}
            </h5>
            <span
              className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase border shrink-0 ${
                unlocked
                  ? rarity.pill
                  : 'bg-slate-900 dawn:bg-white/75 border-slate-800 dawn:border-amber-200 text-slate-500 dawn:text-stone-500'
              }`}
            >
              {rarity.label}
            </span>
          </div>

          <p className="text-[11px] text-slate-400 dawn:text-stone-600 mt-0.5 leading-snug">
            {definition.description}
          </p>

          {unlocked ? (
            <div className="mt-2 flex items-center gap-1.5 text-[10px] font-bold text-emerald-300 dawn:text-emerald-700">
              <Check className="w-3 h-3" />
              <span>
                Unlocked
                {unlockedAt
                  ? ` · ${new Date(unlockedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}`
                  : ''}
              </span>
            </div>
          ) : (
            <div className="mt-2">
              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500 dawn:text-stone-500 mb-1">
                <span>Progress</span>
                <span>
                  {progress}/{target}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-900 dawn:bg-amber-100 overflow-hidden border border-slate-800 dawn:border-amber-200">
                <div
                  className={`h-full bg-gradient-to-r ${rarity.bar} transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const AchievementShowcase: React.FC<AchievementShowcaseProps> = ({ character }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AchievementCategory>('all');

  const evaluated = useMemo(() => evaluateCharacterAchievements(character), [character]);
  const trophies = useMemo(
    () => evaluated.filter((item) => item.definition.kind === 'trophy'),
    [evaluated]
  );
  const badges = useMemo(
    () => evaluated.filter((item) => item.definition.kind === 'badge'),
    [evaluated]
  );

  const filteredBadges = useMemo(() => {
    if (selectedCategory === 'all') return badges;
    return badges.filter((item) => item.definition.category === selectedCategory);
  }, [badges, selectedCategory]);

  const unlockedTotal = evaluated.filter((e) => e.unlocked).length;
  const completionPct = Math.round((unlockedTotal / evaluated.length) * 100);

  const fastestMs = character.records?.fastestClearMs ?? null;
  const fastClears = character.records?.fastClears || 0;
  const totalSpeedrunGold = character.records?.totalSpeedrunBonusGold || 0;

  return (
    <div className="bg-slate-900/90 dawn:bg-[#fffaf0]/95 border border-amber-500/35 dawn:border-amber-300/80 rounded-3xl p-6 sm:p-7 backdrop-blur-md shadow-2xl dawn:shadow-amber-900/10 mb-8">
      {/* Header & Overall Completion Bar */}
      <div className="flex items-start sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-800 dawn:border-amber-200/80 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative inline-flex items-center justify-center">
              <span
                className="pointer-events-none absolute -inset-1.5 rounded-full blur-sm opacity-65 animate-pulse"
                style={{
                  background:
                    'radial-gradient(circle, rgba(251,191,36,0.55) 0%, rgba(251,191,36,0) 72%)',
                }}
                aria-hidden="true"
              />
              <Trophy className="relative w-5 h-5 text-amber-400 dawn:text-amber-600" />
            </span>
            <h4 className="text-base sm:text-lg font-black font-rpg text-white dawn:text-stone-900 uppercase tracking-wider">
              Trophy Hall &amp; Achievement Badges
            </h4>
          </div>
          <p className="text-xs text-slate-400 dawn:text-stone-600 mt-1">
            Hover trophies and badges to inspect their 3D lustre and glittering realm beams.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-black font-mono tabular-nums text-amber-300 dawn:text-amber-800">
              {unlockedTotal} / {evaluated.length} Unlocked
            </div>
            <div className="w-32 h-2 rounded-full bg-slate-950 dawn:bg-amber-100 border border-slate-800 dawn:border-amber-300 overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-teal-400 transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Speedrun Personal Records Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/45 via-slate-950/80 to-amber-950/35 dawn:from-cyan-50/90 dawn:via-[#f5ebd9] dawn:to-amber-50/90 border border-cyan-500/25 dawn:border-amber-300/80">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 dawn:bg-cyan-100 border border-cyan-400/40 dawn:border-cyan-300 flex items-center justify-center text-cyan-300 dawn:text-cyan-700 shrink-0">
            <Timer className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dawn:text-stone-600">
              Fastest Stage Clear
            </div>
            <div className="text-sm font-black font-mono tabular-nums text-cyan-200 dawn:text-cyan-900">
              {fastestMs ? formatSpeedrunTime(fastestMs) : '--.--s'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 dawn:bg-emerald-100 border border-emerald-400/40 dawn:border-emerald-300 flex items-center justify-center text-emerald-300 dawn:text-emerald-700 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dawn:text-stone-600">
              Speedrun Fast Clears
            </div>
            <div className="text-sm font-black font-mono tabular-nums text-emerald-200 dawn:text-emerald-900">
              {fastClears}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 dawn:bg-amber-100 border border-amber-400/40 dawn:border-amber-300 flex items-center justify-center text-amber-300 dawn:text-amber-700 shrink-0">
            <Coins className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dawn:text-stone-600">
              Speedrun Bonus Gold
            </div>
            <div className="text-sm font-black font-mono tabular-nums text-amber-300 dawn:text-amber-800">
              +{totalSpeedrunGold.toLocaleString()}G
            </div>
          </div>
        </div>
      </div>

      {/* Grand Sculpted Trophies Pedestal Row */}
      <div className="mb-7">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs uppercase tracking-wider font-bold text-amber-300 dawn:text-amber-800 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
            Realm Victory Trophies ({trophies.filter((t) => t.unlocked).length}/{trophies.length})
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {trophies.map(({ definition, progress, target, unlocked, unlockedAt }) => (
            <InteractiveTrophyCard
              key={definition.id}
              definition={definition}
              progress={progress}
              target={target}
              unlocked={unlocked}
              unlockedAt={unlockedAt}
            />
          ))}
        </div>
      </div>

      {/* Achievement Badges Filter + Grid */}
      <div>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3.5">
          <span className="text-xs uppercase tracking-wider font-bold text-slate-300 dawn:text-stone-700 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-purple-400 dawn:text-purple-700" />
            Hero Badges ({badges.filter((b) => b.unlocked).length}/{badges.length})
          </span>

          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'exploration', label: 'Exploration' },
                { key: 'mastery', label: 'Mastery' },
                { key: 'speedrun', label: 'Speedrun' },
                { key: 'collection', label: 'Collection' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  sound.playClick('tab');
                  setSelectedCategory(tab.key);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  selectedCategory === tab.key
                    ? 'bg-purple-600/35 dawn:bg-purple-600 border-purple-400 dawn:border-purple-600 text-purple-100 dawn:text-white'
                    : 'bg-slate-950/75 dawn:bg-[#f3e7d3] border-slate-800 dawn:border-amber-200 text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredBadges.map(({ definition, progress, target, unlocked, unlockedAt }) => (
            <InteractiveBadgeCard
              key={definition.id}
              definition={definition}
              progress={progress}
              target={target}
              unlocked={unlocked}
              unlockedAt={unlockedAt}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
