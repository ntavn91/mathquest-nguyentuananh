/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { StageDefinition } from '../types/game';
import { Check, Crown, Lock } from 'lucide-react';

interface ChapterStageMapProps {
  chapterId: number;
  stages: StageDefinition[];
  selectedStageId: number | null;
  getStageStatus: (stage: StageDefinition) => 'completed' | 'current' | 'locked';
  onSelectStage: (stage: StageDefinition) => void;
  onHoverStage?: (stage: StageDefinition | null, anchorRect: DOMRect | null) => void;
}

interface PaletteConfig {
  pathActiveStart: string;
  pathActiveEnd: string;
  pathGlow: string;
  pathLocked: string;
  currentFillTop: string;
  currentFillBottom: string;
  currentStroke: string;
  completedFillTop: string;
  completedFillBottom: string;
  completedStroke: string;
  lockedFillTop: string;
  lockedFillBottom: string;
  lockedStroke: string;
  selectedRing: string;
  badgeText: string;
  frameLabel: string;
}

const CHAPTER_MAP_PALETTE: Record<number, PaletteConfig> = {
  1: {
    pathActiveStart: '#22d3ee',
    pathActiveEnd: '#38bdf8',
    pathGlow: 'rgba(34, 211, 238, 0.72)',
    pathLocked: 'rgba(148, 163, 184, 0.42)',
    currentFillTop: '#0891b2',
    currentFillBottom: '#1d4ed8',
    currentStroke: '#67e8f9',
    completedFillTop: '#065f46',
    completedFillBottom: '#0f766e',
    completedStroke: '#34d399',
    lockedFillTop: 'rgba(15, 23, 42, 0.86)',
    lockedFillBottom: 'rgba(15, 23, 42, 0.94)',
    lockedStroke: 'rgba(103, 232, 249, 0.28)',
    selectedRing: 'drop-shadow(0 0 14px rgba(103, 232, 249, 0.95))',
    badgeText: 'text-cyan-200',
    frameLabel: 'Crystal Shard',
  },
  2: {
    pathActiveStart: '#38bdf8',
    pathActiveEnd: '#fbbf24',
    pathGlow: 'rgba(251, 191, 36, 0.65)',
    pathLocked: 'rgba(203, 213, 225, 0.42)',
    currentFillTop: '#0284c7',
    currentFillBottom: '#3730a3',
    currentStroke: '#fde68a',
    completedFillTop: '#047857',
    completedFillBottom: '#0f766e',
    completedStroke: '#6ee7b7',
    lockedFillTop: 'rgba(15, 23, 42, 0.86)',
    lockedFillBottom: 'rgba(30, 41, 59, 0.92)',
    lockedStroke: 'rgba(186, 230, 253, 0.32)',
    selectedRing: 'drop-shadow(0 0 14px rgba(253, 230, 138, 0.95))',
    badgeText: 'text-sky-200',
    frameLabel: 'Sky Archway',
  },
  3: {
    pathActiveStart: '#c084fc',
    pathActiveEnd: '#34d399',
    pathGlow: 'rgba(192, 132, 252, 0.72)',
    pathLocked: 'rgba(167, 139, 250, 0.35)',
    currentFillTop: '#7e22ce',
    currentFillBottom: '#a21caf',
    currentStroke: '#e879f9',
    completedFillTop: '#065f46',
    completedFillBottom: '#115e59',
    completedStroke: '#5eead4',
    lockedFillTop: 'rgba(23, 12, 38, 0.88)',
    lockedFillBottom: 'rgba(15, 23, 42, 0.94)',
    lockedStroke: 'rgba(192, 132, 252, 0.3)',
    selectedRing: 'drop-shadow(0 0 14px rgba(232, 121, 249, 0.95))',
    badgeText: 'text-purple-200',
    frameLabel: 'Lotus Crest',
  },
  4: {
    pathActiveStart: '#fbbf24',
    pathActiveEnd: '#f97316',
    pathGlow: 'rgba(251, 191, 36, 0.78)',
    pathLocked: 'rgba(217, 119, 6, 0.38)',
    currentFillTop: '#d97706',
    currentFillBottom: '#9a3412',
    currentStroke: '#fde047',
    completedFillTop: '#065f46',
    completedFillBottom: '#047857',
    completedStroke: '#6ee7b7',
    lockedFillTop: 'rgba(28, 17, 7, 0.88)',
    lockedFillBottom: 'rgba(15, 23, 42, 0.94)',
    lockedStroke: 'rgba(251, 191, 36, 0.32)',
    selectedRing: 'drop-shadow(0 0 15px rgba(253, 224, 71, 0.95))',
    badgeText: 'text-amber-200',
    frameLabel: 'Golden Vault',
  },
};

/** Responsive column count for clean winding path across desktop, tablet, and mobile */
function useMapColumns(): number {
  const getCols = () => {
    if (typeof window === 'undefined') return 5;
    if (window.innerWidth < 520) return 3;
    if (window.innerWidth < 768) return 4;
    return 5;
  };
  const [cols, setCols] = useState<number>(getCols);

  useEffect(() => {
    const onResize = () => setCols(getCols());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return cols;
}

/** Chapter-themed sculpted SVG stage emblem (Crystal / Sky Arch / Mystic Lotus / Golden Octagon) */
const ThemedNodeFrame: React.FC<{
  chapterId: number;
  stageId: number;
  status: 'completed' | 'current' | 'locked';
  isBoss: boolean;
  isSelected: boolean;
  palette: PaletteConfig;
}> = ({ chapterId, stageId, status, isBoss, isSelected, palette }) => {
  const gradId = `node-grad-${chapterId}-${stageId}`;

  let fillTop = palette.lockedFillTop;
  let fillBottom = palette.lockedFillBottom;
  let strokeColor = palette.lockedStroke;

  if (isBoss) {
    if (status === 'completed') {
      fillTop = '#d97706';
      fillBottom = '#eab308';
      strokeColor = '#fef08a';
    } else if (status === 'current') {
      fillTop = '#7e22ce';
      fillBottom = '#b45309';
      strokeColor = '#fbbf24';
    } else {
      fillTop = 'rgba(24, 16, 36, 0.9)';
      fillBottom = 'rgba(15, 23, 42, 0.95)';
      strokeColor = 'rgba(251, 191, 36, 0.45)';
    }
  } else if (status === 'completed') {
    fillTop = palette.completedFillTop;
    fillBottom = palette.completedFillBottom;
    strokeColor = palette.completedStroke;
  } else if (status === 'current') {
    fillTop = palette.currentFillTop;
    fillBottom = palette.currentFillBottom;
    strokeColor = palette.currentStroke;
  }

  const strokeWidth = isSelected ? 3.5 : isBoss || status === 'current' ? 2.8 : 2;

  return (
    <svg
      viewBox="0 0 88 88"
      className="w-full h-full overflow-visible transition-all duration-300"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={fillTop} />
          <stop offset="100%" stopColor={fillBottom} />
        </linearGradient>
      </defs>

      {/* Chapter 1: Faceted Crystal Shard Hexagon */}
      {chapterId === 1 && (
        <g>
          <polygon
            points="44,4 78,24 78,64 44,84 10,64 10,24"
            fill={`url(#${gradId})`}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <polygon
            points="44,11 71,27 71,61 44,77 17,61 17,27"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
          />
          {/* Crystal top specular ridge */}
          <polyline
            points="44,4 44,16 17,27"
            fill="none"
            stroke="rgba(186,230,253,0.45)"
            strokeWidth="1.2"
          />
          <line
            x1="44"
            y1="16"
            x2="71"
            y2="27"
            stroke="rgba(186,230,253,0.28)"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* Chapter 2: Classical Marble Observatory Archway */}
      {chapterId === 2 && (
        <g>
          <path
            d="M 14 75 L 14 39 A 30 30 0 0 1 74 39 L 74 75 L 79 80 L 9 80 Z"
            fill={`url(#${gradId})`}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          {/* Inner sanctuary arch outline */}
          <path
            d="M 21 73 L 21 40 A 23 23 0 0 1 67 40 L 67 73 Z"
            fill="none"
            stroke="rgba(254,243,199,0.28)"
            strokeWidth="1.3"
          />
          {/* Top keystone diamond */}
          <polygon
            points="44,4 50,11 44,17 38,11"
            fill={strokeColor}
            opacity={status === 'locked' ? 0.45 : 0.9}
          />
        </g>
      )}

      {/* Chapter 3: Mystic Lotus / Runic Teardrop Medallion */}
      {chapterId === 3 && (
        <g>
          <path
            d="M 44 4 C 66 16 82 34 76 58 C 72 74 58 83 44 85 C 30 83 16 74 12 58 C 6 34 22 16 44 4 Z"
            fill={`url(#${gradId})`}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <path
            d="M 44 12 C 60 22 72 36 68 56 C 65 68 55 76 44 78 C 33 76 23 68 20 56 C 16 36 28 22 44 12 Z"
            fill="none"
            stroke="rgba(240,171,252,0.28)"
            strokeWidth="1.2"
          />
          {/* Glowing spore accents */}
          <circle cx="44" cy="12" r="2.6" fill={strokeColor} opacity={status === 'locked' ? 0.35 : 0.9} />
          <circle cx="20" cy="54" r="2" fill="#5eead4" opacity={status === 'locked' ? 0.25 : 0.75} />
          <circle cx="68" cy="54" r="2" fill="#5eead4" opacity={status === 'locked' ? 0.25 : 0.75} />
        </g>
      )}

      {/* Chapter 4: Ornate Golden Octagon / Astrolabe Vault Seal */}
      {chapterId === 4 && (
        <g>
          <polygon
            points="28,6 60,6 82,28 82,60 60,82 28,82 6,60 6,28"
            fill={`url(#${gradId})`}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <polygon
            points="31,13 57,13 75,31 75,57 57,75 31,75 13,57 13,31"
            fill="none"
            stroke="rgba(254,240,138,0.34)"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          {/* Compass-point golden rivets */}
          <circle cx="44" cy="9" r="2.3" fill={strokeColor} opacity={status === 'locked' ? 0.4 : 0.95} />
          <circle cx="44" cy="79" r="2.3" fill={strokeColor} opacity={status === 'locked' ? 0.4 : 0.95} />
          <circle cx="9" cy="44" r="2.3" fill={strokeColor} opacity={status === 'locked' ? 0.4 : 0.95} />
          <circle cx="79" cy="44" r="2.3" fill={strokeColor} opacity={status === 'locked' ? 0.4 : 0.95} />
        </g>
      )}
    </svg>
  );
};

export const ChapterStageMap: React.FC<ChapterStageMapProps> = ({
  chapterId,
  stages,
  selectedStageId,
  getStageStatus,
  onSelectStage,
  onHoverStage,
}) => {
  const cols = useMapColumns();
  const palette = CHAPTER_MAP_PALETTE[chapterId] || CHAPTER_MAP_PALETTE[1];

  // Build serpentine (winding S-curve) coordinates for every stage
  const layout = useMemo(() => {
    const rowHeight = 132;
    const topPad = 68;
    const bottomPad = 82;

    // Horizontal slot percentages (centered with comfortable edge margins)
    const xColsByCount: Record<number, number[]> = {
      3: [17, 50, 83],
      4: [14, 38, 62, 86],
      5: [11, 30.5, 50, 69.5, 89],
    };
    const waveOffsetsByCount: Record<number, number[]> = {
      3: [6, -12, 6],
      4: [6, -12, 10, -8],
      5: [6, -13, 10, -11, 4],
    };

    const xSlots = xColsByCount[cols] || xColsByCount[5];
    const waveY = waveOffsetsByCount[cols] || waveOffsetsByCount[5];

    const nodes = stages.map((stage, idx) => {
      const row = Math.floor(idx / cols);
      const colInRow = idx % cols;
      const isReversed = row % 2 === 1;
      const visualCol = isReversed ? cols - 1 - colInRow : colInRow;

      const xPercent = xSlots[visualCol];
      const yPx = topPad + row * rowHeight + waveY[visualCol];

      return {
        stage,
        idx,
        row,
        visualCol,
        isReversed,
        xPercent,
        xSvg: xPercent * 10, // Maps 0..100% -> 0..1000 SVG width
        yPx,
      };
    });

    const totalRows = Math.max(1, Math.ceil(stages.length / cols));
    const totalHeight = topPad + (totalRows - 1) * rowHeight + bottomPad;

    // Compute smooth cubic Bézier segments between consecutive nodes
    const segments = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      let d: string;

      if (a.row === b.row) {
        // Horizontal wave connection within same row
        const midX = (a.xSvg + b.xSvg) / 2;
        d = `M ${a.xSvg} ${a.yPx} C ${midX} ${a.yPx}, ${midX} ${b.yPx}, ${b.xSvg} ${b.yPx}`;
      } else {
        // Sweeping outer S-bend around row turn
        const bendOut = a.xSvg > 500 ? 78 : -78;
        const cp1x = Math.min(985, Math.max(15, a.xSvg + bendOut));
        const cp2x = Math.min(985, Math.max(15, b.xSvg + bendOut));
        const cp1y = a.yPx + rowHeight * 0.42;
        const cp2y = b.yPx - rowHeight * 0.42;
        d = `M ${a.xSvg} ${a.yPx} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${b.xSvg} ${b.yPx}`;
      }

      const statusA = getStageStatus(a.stage);
      const statusB = getStageStatus(b.stage);
      const isPathActive = statusA === 'completed' || (statusA === 'current' && statusB !== 'locked');

      segments.push({
        key: `${a.stage.stageId}-${b.stage.stageId}`,
        d,
        isPathActive,
      });
    }

    return { nodes, segments, totalHeight };
  }, [stages, cols, getStageStatus]);

  return (
    <div
      className="relative w-full max-h-[580px] overflow-y-auto overflow-x-hidden rounded-2xl pr-1"
      onScroll={() => onHoverStage?.(null, null)}
    >
      <div className="relative w-full" style={{ height: `${layout.totalHeight}px` }}>
        {/* Winding Map Trail SVG Layer */}
        <svg
          viewBox={`0 0 1000 ${layout.totalHeight}`}
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`trail-active-${chapterId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.pathActiveStart} />
              <stop offset="100%" stopColor={palette.pathActiveEnd} />
            </linearGradient>
          </defs>

          {layout.segments.map((seg) => (
            <g key={seg.key}>
              {/* High-contrast shadow bed so trail reads crisply over bright 4K artwork */}
              <path
                d={seg.d}
                fill="none"
                stroke="rgba(2, 6, 23, 0.72)"
                strokeWidth="12"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />

              {seg.isPathActive ? (
                <>
                  {/* Soft colored aura */}
                  <path
                    d={seg.d}
                    fill="none"
                    stroke={palette.pathGlow}
                    strokeWidth="8"
                    strokeLinecap="round"
                    opacity="0.45"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Core luminous path */}
                  <path
                    d={seg.d}
                    fill="none"
                    stroke={`url(#trail-active-${chapterId})`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Animated flowing energy dashes */}
                  <path
                    d={seg.d}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.65"
                    className="animate-energy-line"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              ) : (
                /* Uncharted dotted expedition trail */
                <path
                  d={seg.d}
                  fill="none"
                  stroke={palette.pathLocked}
                  strokeWidth="3"
                  strokeDasharray="7 8"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </g>
          ))}
        </svg>

        {/* Interactive Themed Stage Nodes Positioned Along the Winding Trail */}
        {layout.nodes.map(({ stage, xPercent, yPx }) => {
          const status = getStageStatus(stage);
          const isSelected = selectedStageId === stage.stageId;
          const cleanLabel = stage.title.replace(/^Stage \d+:\s*(BOSS\s*—\s*)?/i, '');

          return (
            <div
              key={stage.stageId}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
              style={{ left: `${xPercent}%`, top: `${yPx}px` }}
            >
              {/* Mystical Radiant Halo & Expanding Pulse Rings for Active (Playable) Stage Node */}
              {status === 'current' && (
                <div
                  aria-hidden="true"
                  className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[66%] pointer-events-none flex items-center justify-center ${
                    stage.isBoss ? 'w-24 h-24 sm:w-28 sm:h-28' : 'w-20 h-20 sm:w-22 sm:h-22'
                  }`}
                >
                  <span
                    className="map-node-active-aura absolute inset-1 rounded-full blur-md"
                    style={{
                      background: `radial-gradient(circle, ${palette.pathGlow} 0%, transparent 72%)`,
                    }}
                  />
                  <span
                    className="map-node-active-ring absolute inset-2 rounded-full border-2"
                    style={{ borderColor: palette.currentStroke }}
                  />
                  <span
                    className="map-node-active-ring-delayed absolute inset-2 rounded-full border"
                    style={{ borderColor: palette.pathActiveStart }}
                  />
                </div>
              )}

              {/* Subtle Dormant Runestone Aura for Uncompleted (Locked) Stage Nodes */}
              {status === 'locked' && (
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[66%] w-16 h-16 sm:w-18 sm:h-18 pointer-events-none flex items-center justify-center"
                >
                  <span
                    className="map-node-active-aura absolute inset-1 rounded-full blur-md opacity-45"
                    style={{
                      background: `radial-gradient(circle, ${palette.lockedStroke} 0%, transparent 72%)`,
                      animationDuration: '4.2s',
                      animationDelay: `${(stage.stageId % 6) * 0.45}s`,
                    }}
                  />
                </div>
              )}

              {/* Rotating Magic Rune Rings for Boss Node */}
              {stage.isBoss && (
                <div className="absolute -top-3 w-22 h-22 sm:w-24 sm:h-24 flex items-center justify-center pointer-events-none">
                  <div className="absolute inset-0 rounded-full border-2 border-amber-400/60 border-dashed animate-rune-spin shadow-[0_0_22px_rgba(245,158,11,0.35)]" />
                  <div className="absolute inset-2 rounded-full border border-purple-300/45 border-dotted animate-rune-spin-reverse" />
                </div>
              )}

              <button
                type="button"
                onClick={() => onSelectStage(stage)}
                onMouseEnter={(e) =>
                  onHoverStage?.(stage, e.currentTarget.getBoundingClientRect())
                }
                onMouseLeave={() => onHoverStage?.(null, null)}
                onFocus={(e) =>
                  onHoverStage?.(stage, e.currentTarget.getBoundingClientRect())
                }
                onBlur={() => onHoverStage?.(null, null)}
                aria-label={`${stage.title} (${status})`}
                className={`relative group flex items-center justify-center transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 rounded-full ${
                  stage.isBoss ? 'w-16 h-16 sm:w-18 sm:h-18' : 'w-14 h-14 sm:w-16 sm:h-16'
                } ${
                  isSelected
                    ? 'scale-115 z-20'
                    : status === 'current'
                    ? 'scale-108 hover:scale-115'
                    : 'hover:scale-110'
                }`}
                style={
                  {
                    '--node-glow': stage.isBoss
                      ? 'rgba(251, 191, 36, 0.88)'
                      : palette.pathGlow,
                    '--node-glow-soft': stage.isBoss
                      ? 'rgba(251, 191, 36, 0.48)'
                      : palette.lockedStroke,
                    filter: isSelected
                      ? palette.selectedRing
                      : status === 'completed'
                      ? 'drop-shadow(0 6px 10px rgba(2, 6, 23, 0.72))'
                      : undefined,
                  } as React.CSSProperties
                }
              >
                {/* Sculpted Chapter-Themed SVG Frame with Active Glow or Uncompleted Mystical Pulse */}
                <div
                  className={`w-full h-full ${
                    status === 'current'
                      ? 'map-node-active-glow'
                      : status === 'locked'
                      ? 'map-node-uncompleted-pulse'
                      : ''
                  }`}
                  style={
                    status === 'locked'
                      ? { animationDelay: `${(stage.stageId % 6) * 0.42}s` }
                      : undefined
                  }
                >
                  <ThemedNodeFrame
                    chapterId={chapterId}
                    stageId={stage.stageId}
                    status={status}
                    isBoss={stage.isBoss}
                    isSelected={isSelected}
                    palette={palette}
                  />
                </div>

                {/* Center Stage Icon / Number */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {stage.isBoss ? (
                    <Crown
                      className={`w-6 h-6 sm:w-7 sm:h-7 ${
                        status === 'completed'
                          ? 'text-amber-100 drop-shadow'
                          : 'text-amber-300 animate-bounce drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                      }`}
                    />
                  ) : status === 'completed' ? (
                    <Check className="w-6 h-6 text-emerald-200 stroke-[3] drop-shadow" />
                  ) : status === 'locked' ? (
                    <Lock className="w-4 h-4 text-slate-400" />
                  ) : (
                    <span className="text-base sm:text-lg font-black font-rpg text-white tabular-nums drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
                      {stage.stageId}
                    </span>
                  )}
                </div>

                {/* Crisp Stage Tag at Bottom of Emblem */}
                <span
                  className={`absolute -bottom-2.5 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wider bg-slate-950/90 dawn:bg-[#fffaf0]/95 border shadow-md whitespace-nowrap tabular-nums ${
                    stage.isBoss
                      ? 'border-amber-400/70 dawn:border-amber-500 text-amber-300 dawn:text-amber-800'
                      : isSelected
                      ? 'border-white/70 dawn:border-amber-600 text-white dawn:text-stone-900'
                      : 'border-slate-700/80 dawn:border-amber-300/80 text-slate-200 dawn:text-stone-800'
                  }`}
                >
                  {stage.isBoss ? 'BOSS' : `S${stage.stageId}`}
                </span>
              </button>

              {/* High-contrast Frosted Caption over 4K Background */}
              <span
                title={stage.title}
                className={`mt-3.5 px-2 py-0.5 rounded-md text-[10px] font-semibold text-center truncate max-w-[96px] sm:max-w-[112px] bg-slate-950/72 dawn:bg-[#fffaf0]/92 backdrop-blur-sm border border-white/10 dawn:border-amber-300/80 shadow-md ${
                  isSelected ? 'text-white dawn:text-stone-950 border-white/30 dawn:border-amber-500' : 'text-slate-100 dawn:text-stone-800'
                }`}
              >
                {cleanLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
