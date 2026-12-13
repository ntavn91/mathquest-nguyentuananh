/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from 'motion/react';
import { GameMode, HeroClass } from '../types/game';
import { Sun, Moon, Sparkles, HelpCircle, RotateCcw, Flame } from 'lucide-react';
import { sound } from '../utils/sound';

interface CardSelectModalProps {
  heroClass: HeroClass;
  hasFateCard: boolean;
  onUseFateCard: () => void;
  onConfirmCardChoice: (cardType: 'light' | 'dark') => void;
  stageTitle: string;
  gameMode: GameMode;
  bgImage?: string;
}

interface CardSlot {
  id: number;
  type: 'light' | 'dark';
}

interface DestinyCard3DProps {
  card: CardSlot;
  idx: number;
  totalCards: number;
  dealRound: number;
  isDealing: boolean;
  isReshuffling: boolean;
  hasLanded: boolean;
  isRevealed: boolean;
  isDimmed: boolean;
  reducedMotion: boolean;
  onPick: (index: number) => void;
}

const REVEAL_MOTES = [
  { x: -34, y: -14, delay: 0.04, size: 5 },
  { x: 36, y: -22, delay: 0.09, size: 4 },
  { x: -24, y: 18, delay: 0.14, size: 4 },
  { x: 28, y: 14, delay: 0.18, size: 5 },
  { x: -6, y: -32, delay: 0.06, size: 4 },
  { x: 10, y: 26, delay: 0.12, size: 3.5 },
];

const DestinyCard3D: React.FC<DestinyCard3DProps> = ({
  card,
  idx,
  totalCards,
  dealRound,
  isDealing,
  isReshuffling,
  hasLanded,
  isRevealed,
  isDimmed,
  reducedMotion,
  onPick,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const centerIndex = (totalCards - 1) / 2;
  const offsetFromCenter = idx - centerIndex;
  const dealDelay = 0.14 + idx * 0.155;

  // Origin coordinates match the bottom-center Destiny Deck stack
  const deckOriginX = -offsetFromCenter * 150;
  const deckOriginY = 148;
  const deckOriginRotateZ = -offsetFromCenter * 18 - 11;
  const deckOriginRotateY = offsetFromCenter * -26;
  const restingTiltZ = totalCards === 3 ? offsetFromCenter * 2.4 : offsetFromCenter * 2.8;

  // Interactive 3D pointer-tracking tilt physics
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const tiltX = useSpring(useTransform(pointerY, [-0.5, 0.5], [13, -13]), {
    stiffness: 320,
    damping: 24,
    mass: 0.7,
  });
  const tiltY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-15, 15]), {
    stiffness: 320,
    damping: 24,
    mass: 0.7,
  });

  const glareX = useSpring(useTransform(pointerX, [-0.5, 0.5], [12, 88]), {
    stiffness: 260,
    damping: 26,
  });
  const glareY = useSpring(useTransform(pointerY, [-0.5, 0.5], [12, 88]), {
    stiffness: 260,
    damping: 26,
  });

  const backGlareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(216, 180, 254, 0.28) 0%, rgba(168, 85, 247, 0.08) 38%, transparent 72%)`;
  const lightGlareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(254, 243, 199, 0.48) 0%, rgba(251, 191, 36, 0.15) 42%, transparent 72%)`;
  const darkGlareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(233, 213, 255, 0.36) 0%, rgba(139, 92, 246, 0.14) 42%, transparent 72%)`;

  const canInteract = !isDealing && !isReshuffling && !isDimmed;
  const canPick = canInteract && !isRevealed;

  // Reset tilt cleanly if card becomes dimmed or starts reshuffling
  useEffect(() => {
    if (isDimmed || isReshuffling || isDealing) {
      pointerX.set(0);
      pointerY.set(0);
      setIsHovered(false);
    }
  }, [isDimmed, isReshuffling, isDealing, pointerX, pointerY]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || !canInteract || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      pointerX.set(Math.max(-0.5, Math.min(0.5, nx)));
      pointerY.set(Math.max(-0.5, Math.min(0.5, ny)));
    },
    [reducedMotion, canInteract, pointerX, pointerY]
  );

  const handlePointerEnter = useCallback(() => {
    if (!canInteract) return;
    setIsHovered(true);
    if (canPick) {
      sound.playCardHover();
    }
  }, [canInteract, canPick]);

  const handlePointerLeave = useCallback(() => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  // Compute flight / settling / reveal targets cleanly so keyframes only fire during initial deal
  const getFlightAnimate = () => {
    if (reducedMotion) {
      return {
        opacity: isReshuffling ? 0 : isDimmed ? 0.38 : 1,
        x: 0,
        y: isRevealed ? -6 : 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: isRevealed ? 1.04 : isDimmed ? 0.94 : 1,
      };
    }

    if (isReshuffling) {
      return {
        opacity: 0,
        x: deckOriginX * 0.92,
        y: deckOriginY * 0.9,
        rotateX: 50,
        rotateY: -deckOriginRotateY * 0.75,
        rotateZ: deckOriginRotateZ * 0.85,
        scale: 0.52,
      };
    }

    if (!hasLanded) {
      // Staggered parabolic 3D flight from bottom-center dealer deck to slot
      return {
        opacity: [0, 1, 1, 1],
        x: [deckOriginX, offsetFromCenter * 10, 0, 0],
        y: [deckOriginY, -26, 4, 0],
        rotateX: [56, 17, -4, 0],
        rotateY: [deckOriginRotateY, offsetFromCenter * 12, -offsetFromCenter * 2, 0],
        rotateZ: [deckOriginRotateZ, offsetFromCenter * 5.2, restingTiltZ * 0.6, restingTiltZ],
        scale: [0.52, 1.05, 0.985, 1],
      };
    }

    if (isRevealed) {
      return {
        opacity: 1,
        x: 0,
        y: -12,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: 1.07,
      };
    }

    if (isDimmed) {
      return {
        opacity: 0.36,
        x: 0,
        y: 12,
        rotateX: 11,
        rotateY: 0,
        rotateZ: restingTiltZ * 1.4,
        scale: 0.91,
      };
    }

    return {
      opacity: 1,
      x: 0,
      y: isHovered ? -11 : 0,
      rotateX: 0,
      rotateY: 0,
      rotateZ: isHovered ? 0 : restingTiltZ,
      scale: isHovered ? 1.045 : 1,
    };
  };

  const getFlightTransition = () => {
    if (reducedMotion) {
      return { duration: 0.2, delay: hasLanded || isReshuffling ? 0 : idx * 0.05 };
    }

    if (isReshuffling) {
      return {
        duration: 0.28,
        delay: (totalCards - 1 - idx) * 0.045,
        ease: [0.4, 0, 1, 1] as const,
      };
    }

    if (!hasLanded) {
      return {
        duration: 0.64,
        delay: dealDelay,
        times: [0, 0.5, 0.82, 1],
        ease: [0.22, 1, 0.36, 1] as const,
      };
    }

    return {
      type: 'spring' as const,
      stiffness: isRevealed ? 250 : 320,
      damping: isRevealed ? 21 : 23,
      mass: 0.9,
    };
  };

  return (
    <div className="relative h-48 sm:h-56">
      {/* Recessed Table Landing Slot Outline */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 rounded-2xl border border-dashed transition-opacity duration-300 pointer-events-none ${
          isRevealed
            ? card.type === 'light'
              ? 'border-amber-400/35 dawn:border-amber-500/60 bg-amber-500/[0.04] dawn:bg-amber-100/40 opacity-100'
              : 'border-purple-400/35 dawn:border-purple-500/60 bg-purple-500/[0.04] dawn:bg-purple-100/40 opacity-100'
            : 'border-slate-500/20 dawn:border-amber-400/45 bg-slate-950/25 dawn:bg-[#efe2cc]/60 opacity-90'
        }`}
      />

      {/* Touchdown Ripple on Table Mat when Card Lands */}
      {hasLanded && !isReshuffling && !reducedMotion && (
        <div
          key={`touchdown-${dealRound}-${card.id}`}
          aria-hidden="true"
          className="animate-card-touchdown absolute inset-0 rounded-2xl border border-purple-400/45 pointer-events-none"
        />
      )}

      {/* Light / Dark Reveal Shockwave Ring & Floating Energy Motes */}
      {isRevealed && !isReshuffling && !reducedMotion && (
        <div
          key={`reveal-fx-${dealRound}-${card.id}`}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-0"
        >
          <div
            className={`animate-card-reveal-ring absolute -inset-1 rounded-2xl border-2 ${
              card.type === 'light'
                ? 'border-amber-300/80 shadow-[0_0_28px_rgba(251,191,36,0.45)]'
                : 'border-purple-400/80 shadow-[0_0_28px_rgba(168,85,247,0.5)]'
            }`}
          />
          {REVEAL_MOTES.map((mote, mIdx) => (
            <motion.span
              key={mIdx}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
              animate={{
                opacity: [0, 0.95, 0],
                x: mote.x * 2.1,
                y: mote.y * 2.2 - 18,
                scale: [0.4, 1.15, 0.2],
              }}
              transition={{
                duration: 0.95,
                delay: 0.14 + mote.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                width: mote.size,
                height: mote.size,
              }}
              className={`absolute top-1/2 left-1/2 rounded-full ${
                card.type === 'light'
                  ? 'bg-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                  : 'bg-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.9)]'
              }`}
            />
          ))}
        </div>
      )}

      {/* Dynamic Projected Ground Shadow (tightens on touchdown, expands on lift/flip) */}
      <motion.div
        aria-hidden="true"
        initial={
          reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.55, y: 120, x: deckOriginX * 0.75 }
        }
        animate={
          isReshuffling
            ? { opacity: 0, scale: 0.5, y: 110, x: deckOriginX * 0.7 }
            : !hasLanded && !reducedMotion
            ? {
                opacity: [0, 0.32, 0.75, 0.68],
                scale: [0.55, 1.14, 0.95, 0.96],
                x: [deckOriginX * 0.75, offsetFromCenter * 8, 0, 0],
                y: [120, 22, 10, 10],
              }
            : {
                opacity: isDimmed ? 0.28 : isRevealed ? 0.85 : isHovered ? 0.78 : 0.62,
                scale: isRevealed ? 1.06 : isHovered ? 1.04 : isDimmed ? 0.88 : 0.95,
                x: 0,
                y: isRevealed ? 22 : isHovered ? 18 : 10,
              }
        }
        transition={
          !hasLanded && !reducedMotion && !isReshuffling
            ? {
                duration: 0.64,
                delay: dealDelay,
                times: [0, 0.5, 0.82, 1],
                ease: [0.22, 1, 0.36, 1],
              }
            : { duration: 0.25, ease: 'easeOut' }
        }
        className={`absolute inset-x-3 bottom-0 h-8 rounded-full blur-xl pointer-events-none ${
          isRevealed
            ? card.type === 'light'
              ? 'bg-amber-500/45'
              : 'bg-purple-600/50'
            : 'bg-slate-950/85'
        }`}
      />

      {/* Main 3D Card Flight + Deal Container */}
      <motion.div
        ref={cardRef}
        initial={
          reducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                x: deckOriginX,
                y: deckOriginY,
                rotateX: 56,
                rotateY: deckOriginRotateY,
                rotateZ: deckOriginRotateZ,
                scale: 0.52,
              }
        }
        animate={getFlightAnimate()}
        transition={getFlightTransition()}
        whileTap={canPick && !reducedMotion ? { scale: 0.965, y: -3 } : undefined}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={() => onPick(idx)}
        role="button"
        tabIndex={canPick ? 0 : -1}
        aria-label={
          isRevealed
            ? `Destiny Card ${idx + 1}: ${card.type === 'light' ? 'Light Card' : 'Dark Card'}`
            : `Destiny Card ${idx + 1}, face down`
        }
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPick(idx);
          }
        }}
        className={`card-scene relative z-10 h-full w-full select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C293B] ${
          canPick ? 'cursor-pointer group' : isRevealed ? 'cursor-default' : 'cursor-default'
        }`}
      >
        {/* Interactive 3D Pointer Tilt Layer (wraps flip layer so cursor tilt feels natural on both faces) */}
        <motion.div
          style={
            reducedMotion
              ? undefined
              : {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: 'preserve-3d',
                }
          }
          className="relative w-full h-full"
        >
          {/* 3D Flip Container with Mid-Air Loft Pitch */}
          <motion.div
            initial={false}
            animate={
              reducedMotion
                ? { rotateY: isRevealed ? 180 : 0 }
                : {
                    rotateY: isRevealed ? 180 : 0,
                    rotateX: isRevealed ? [0, 14, -3, 0] : 0,
                    y: isRevealed ? [0, -18, 2, 0] : 0,
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0.25 }
                : {
                    rotateY: {
                      type: 'spring',
                      stiffness: 165,
                      damping: 17,
                      mass: 1.05,
                    },
                    rotateX: {
                      duration: 0.56,
                      times: [0, 0.35, 0.78, 1],
                      ease: [0.22, 1, 0.36, 1],
                    },
                    y: {
                      duration: 0.56,
                      times: [0, 0.38, 0.78, 1],
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }
            }
            className="card-3d relative w-full h-full"
          >
            {/* Card Back (Face-down before flip) */}
            <div
              className={`card-face absolute inset-0 rounded-2xl border-2 flex flex-col items-center justify-center p-4 overflow-hidden transition-colors duration-200 ${
                isDimmed
                  ? 'bg-slate-900/80 dawn:bg-[#e8dcc8]/90 border-slate-800/90 dawn:border-amber-300/60'
                  : 'bg-gradient-to-b from-slate-800 via-[#1a2338] to-slate-950 dawn:from-[#fffaf0] dawn:via-[#f5e7d0] dawn:to-[#ead4b0] border-purple-500/50 dawn:border-amber-500/75 group-hover:border-purple-300/90 dawn:group-hover:border-purple-600 shadow-[0_14px_28px_-10px_rgba(15,23,42,0.85),inset_0_1px_0_rgba(255,255,255,0.12)] dawn:shadow-[0_14px_26px_-10px_rgba(120,74,20,0.28)] group-hover:shadow-[0_18px_36px_-8px_rgba(168,85,247,0.35),inset_0_1px_0_rgba(233,213,255,0.28)]'
              }`}
            >
              {/* Embossed Cardstock Edge Bevel */}
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10 dawn:ring-amber-200/70 pointer-events-none" />

              {/* Ornate Inner Tactical Card Frame */}
              <div className="absolute inset-2 rounded-xl border border-purple-400/25 dawn:border-amber-500/35 pointer-events-none" />
              <div className="absolute top-3 left-3 w-1.5 h-1.5 rotate-45 bg-purple-300/45 dawn:bg-amber-600/50 pointer-events-none" />
              <div className="absolute top-3 right-3 w-1.5 h-1.5 rotate-45 bg-purple-300/45 dawn:bg-amber-600/50 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-1.5 h-1.5 rotate-45 bg-purple-300/45 dawn:bg-amber-600/50 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-1.5 h-1.5 rotate-45 bg-purple-300/45 dawn:bg-amber-600/50 pointer-events-none" />

              {/* Dynamic Cursor-Following Specular Sheen */}
              {!isDimmed && !reducedMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: backGlareBg }}
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}

              <div className="relative z-10 flex flex-col items-center gap-3 text-slate-400 dawn:text-stone-600">
                <div className="w-12 h-12 rounded-xl bg-purple-950/80 dawn:bg-amber-100/90 border border-purple-400/40 dawn:border-amber-500/60 group-hover:border-purple-300/85 dawn:group-hover:border-purple-500 flex items-center justify-center text-purple-200 dawn:text-amber-800 shadow-inner transition-colors duration-200">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold font-rpg tracking-wider text-slate-100 dawn:text-stone-900 tabular-nums">
                  CARD 0{idx + 1}
                </span>
                <span className="text-[11px] text-purple-300/90 dawn:text-purple-800 font-medium">
                  {isDealing ? 'Dealing...' : 'Click to flip'}
                </span>
              </div>
            </div>

            {/* Card Front (Revealed Light or Dark Destiny Face) */}
            <div
              className={`card-face card-face-revealed absolute inset-0 rounded-2xl border-2 flex flex-col items-center justify-center p-4 overflow-hidden ${
                card.type === 'light'
                  ? 'bg-gradient-to-t from-amber-950/95 via-amber-900/55 to-amber-500/30 border-amber-300 shadow-[0_20px_42px_-10px_rgba(245,158,11,0.45),inset_0_1px_0_rgba(254,243,199,0.45)] animate-shimmer'
                  : 'bg-gradient-to-t from-[#160b2e] via-indigo-950/90 to-purple-800/45 border-purple-300/90 shadow-[0_20px_42px_-10px_rgba(147,51,234,0.48),inset_0_1px_0_rgba(233,213,255,0.35)] animate-shimmer'
              }`}
            >
              {/* Embossed Cardstock Bevel + Inner Frame */}
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/15 pointer-events-none" />
              <div
                className={`absolute inset-2 rounded-xl border pointer-events-none ${
                  card.type === 'light' ? 'border-amber-200/35' : 'border-purple-300/35'
                }`}
              />
              <div
                className={`absolute top-3 left-3 w-1.5 h-1.5 rotate-45 pointer-events-none ${
                  card.type === 'light' ? 'bg-amber-300/70' : 'bg-purple-300/70'
                }`}
              />
              <div
                className={`absolute top-3 right-3 w-1.5 h-1.5 rotate-45 pointer-events-none ${
                  card.type === 'light' ? 'bg-amber-300/70' : 'bg-purple-300/70'
                }`}
              />
              <div
                className={`absolute bottom-3 left-3 w-1.5 h-1.5 rotate-45 pointer-events-none ${
                  card.type === 'light' ? 'bg-amber-300/70' : 'bg-purple-300/70'
                }`}
              />
              <div
                className={`absolute bottom-3 right-3 w-1.5 h-1.5 rotate-45 pointer-events-none ${
                  card.type === 'light' ? 'bg-amber-300/70' : 'bg-purple-300/70'
                }`}
              />

              {/* Interactive Foil Specular Glare on Revealed Face */}
              {!reducedMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{
                    background: card.type === 'light' ? lightGlareBg : darkGlareBg,
                  }}
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-35'
                  }`}
                />
              )}

              {card.type === 'light' ? (
                <div className="relative z-10 flex flex-col items-center gap-2.5">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/25 border-2 border-amber-300 flex items-center justify-center text-amber-200 shadow-lg shadow-amber-500/40">
                    <Sun className="w-8 h-8 fill-amber-300/35" />
                  </div>
                  <h4 className="font-bold text-base text-amber-200 font-rpg tracking-wide">
                    LIGHT CARD
                  </h4>
                  <span className="text-xs text-amber-100/95 font-semibold tracking-tight">
                    2 Choices · 50/50
                  </span>
                </div>
              ) : (
                <div className="relative z-10 flex flex-col items-center gap-2.5">
                  <div className="w-14 h-14 rounded-2xl bg-purple-500/25 border-2 border-purple-300 flex items-center justify-center text-purple-200 shadow-lg shadow-purple-500/40">
                    <Moon className="w-8 h-8 fill-purple-300/35" />
                  </div>
                  <h4 className="font-bold text-base text-purple-200 font-rpg tracking-wide">
                    DARK CARD
                  </h4>
                  <span className="text-xs text-purple-100/95 font-semibold tracking-tight">
                    Full 4 Choices
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export const CardSelectModal: React.FC<CardSelectModalProps> = ({
  heroClass,
  hasFateCard,
  onUseFateCard,
  onConfirmCardChoice,
  stageTitle,
  gameMode,
  bgImage,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);

  const [cards, setCards] = useState<CardSlot[]>([]);
  const [dealRound, setDealRound] = useState<number>(0);
  const [isDealing, setIsDealing] = useState<boolean>(true);
  const [isReshuffling, setIsReshuffling] = useState<boolean>(false);
  const [dealtCount, setDealtCount] = useState<number>(0);
  const [landedCount, setLandedCount] = useState<number>(0);
  const [revealedIndex, setRevealedIndex] = useState<number | null>(null);
  const [selectedType, setSelectedType] = useState<'light' | 'dark' | null>(null);
  const [hasRerolled, setHasRerolled] = useState(false);

  const revealSfxTimerRef = useRef<number | null>(null);
  const reshuffleTimerRef = useRef<number | null>(null);

  const generateDeck = useCallback(() => {
    const cardTypes: ('light' | 'dark')[] =
      heroClass === 'light_monk' ? ['light', 'light', 'dark'] : ['light', 'dark'];
    cardTypes.sort(() => Math.random() - 0.5);
    return cardTypes.map((type, id) => ({ id, type }));
  }, [heroClass]);

  useEffect(() => {
    const freshDeck = generateDeck();
    setCards(freshDeck);
    setRevealedIndex(null);
    setSelectedType(null);
    setIsReshuffling(false);
    setIsDealing(true);
    setDealtCount(0);
    setLandedCount(0);

    const timers: number[] = [];

    if (reducedMotion) {
      setDealtCount(freshDeck.length);
      setLandedCount(freshDeck.length);
      const t = window.setTimeout(() => {
        sound.playCardDeal(0);
        setIsDealing(false);
      }, 140);
      timers.push(t);
    } else {
      freshDeck.forEach((_, idx) => {
        const launchMs = 140 + idx * 155;
        // Card peels off deck & plays slide audio
        timers.push(
          window.setTimeout(() => {
            setDealtCount((prev) => Math.max(prev, idx + 1));
            sound.playCardDeal(idx);
          }, launchMs)
        );
        // Card lands on table slot & triggers touchdown physics
        timers.push(
          window.setTimeout(() => {
            setLandedCount((prev) => Math.max(prev, idx + 1));
          }, launchMs + 500)
        );
      });

      const totalSettleMs = 140 + (freshDeck.length - 1) * 155 + 560;
      timers.push(
        window.setTimeout(() => {
          setIsDealing(false);
        }, totalSettleMs)
      );
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [dealRound, generateDeck, reducedMotion]);

  useEffect(() => {
    return () => {
      if (revealSfxTimerRef.current !== null) {
        window.clearTimeout(revealSfxTimerRef.current);
      }
      if (reshuffleTimerRef.current !== null) {
        window.clearTimeout(reshuffleTimerRef.current);
      }
    };
  }, []);

  const handlePickCard = (index: number) => {
    if (isDealing || isReshuffling || revealedIndex !== null) return;
    const chosen = cards[index]?.type;
    if (!chosen) return;

    sound.playCardFlip();
    setRevealedIndex(index);
    setSelectedType(chosen);

    if (revealSfxTimerRef.current !== null) {
      window.clearTimeout(revealSfxTimerRef.current);
    }
    revealSfxTimerRef.current = window.setTimeout(() => {
      sound.playCardReveal(chosen);
    }, 150);
  };

  const handleRerollWithFateCard = () => {
    if (isReshuffling) return;
    sound.playBuyItem('active');
    onUseFateCard();
    setHasRerolled(true);
    setIsReshuffling(true);

    if (reshuffleTimerRef.current !== null) {
      window.clearTimeout(reshuffleTimerRef.current);
    }
    reshuffleTimerRef.current = window.setTimeout(() => {
      setDealRound((r) => r + 1);
    }, reducedMotion ? 120 : 340);
  };

  const handleProceed = () => {
    if (!selectedType) return;
    sound.playClick('primary');
    onConfirmCardChoice(selectedType);
  };

  const remainingInDeck = Math.max(0, cards.length - dealtCount);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
    >
      {/* Chapter Background Behind Card Selection */}
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none scale-105 opacity-90 contrast-115 brightness-110 saturate-115 transition-all"
        />
      )}
      <div className="absolute inset-0 bg-slate-950/45 dawn:bg-stone-900/35 backdrop-blur-xs pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(15,23,42,0.72)_100%)] dawn:bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(45,28,12,0.45)_100%)] pointer-events-none" />

      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={
          reducedMotion
            ? { duration: 0.2 }
            : { type: 'spring', stiffness: 270, damping: 24 }
        }
        className="relative z-10 max-w-2xl w-full bg-[#182334]/95 dawn:bg-[#fffaf0]/96 backdrop-blur-md border border-purple-500/35 dawn:border-amber-400/80 rounded-3xl p-6 sm:p-8 shadow-2xl dawn:shadow-amber-950/20 text-center"
      >
        {/* Clean Unboxed Header Metadata */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="flex items-center justify-center gap-2.5 mb-2 flex-wrap text-xs font-semibold"
        >
          <span className="tracking-wider uppercase text-purple-300 dawn:text-purple-800 font-bold">
            Draw Your Destiny Card
          </span>
          <span aria-hidden="true" className="text-slate-500 dawn:text-stone-400">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1 font-bold ${
              gameMode === 'challenge' ? 'text-amber-300 dawn:text-amber-800' : 'text-teal-300 dawn:text-teal-800'
            }`}
          >
            {gameMode === 'challenge' && <Flame className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />}
            {gameMode === 'challenge' ? 'Challenge Mode · 2x Rewards' : 'Normal Mode · 1x Rewards'}
          </span>
        </motion.div>

        <motion.h3
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.08 }}
          className="text-xl sm:text-2xl font-black font-rpg text-white dawn:text-stone-900 mb-2"
        >
          {stageTitle}
        </motion.h3>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.28, delay: 0.11 }}
          className="text-xs sm:text-sm text-slate-300 dawn:text-stone-700 max-w-lg mx-auto mb-7 leading-relaxed"
        >
          Pick one card to set your answer choices.{' '}
          <strong className="text-amber-300 dawn:text-amber-800">Light Card</strong> narrows answers to 2 choices (50/50),
          while <strong className="text-purple-300 dawn:text-purple-800">Dark Card</strong> challenges you with all 4.
        </motion.p>

        {/* 3D Perspective Card Table Stage */}
        <div className="card-table-stage relative pt-2 pb-7 mb-2">
          {/* Subtle Table Surface Glow */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-6 top-0 bottom-4 rounded-3xl pointer-events-none transition-colors duration-500 ${
              selectedType === 'light'
                ? 'bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.14)_0%,transparent_72%)]'
                : selectedType === 'dark'
                ? 'bg-[radial-gradient(ellipse_at_center,rgba(147,51,234,0.16)_0%,transparent_72%)]'
                : 'bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.08)_0%,transparent_72%)]'
            }`}
          />

          {/* Staggered 3D Dealt Cards Grid */}
          <div
            className={`relative z-10 grid gap-4 sm:gap-6 justify-center max-w-lg mx-auto ${
              cards.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            {cards.map((card, idx) => (
              <DestinyCard3D
                key={`${dealRound}-${card.id}`}
                card={card}
                idx={idx}
                totalCards={cards.length}
                dealRound={dealRound}
                isDealing={isDealing}
                isReshuffling={isReshuffling}
                hasLanded={landedCount > idx}
                isRevealed={revealedIndex === idx}
                isDimmed={revealedIndex !== null && revealedIndex !== idx}
                reducedMotion={reducedMotion}
                onPick={handlePickCard}
              />
            ))}
          </div>

          {/* Dealer Deck Origin Stack (visible as cards peel out & on reshuffle) */}
          <div
            aria-hidden="true"
            className="relative h-6 mt-4 flex items-center justify-center pointer-events-none"
          >
            <AnimatePresence>
              {(remainingInDeck > 0 || isReshuffling) && !reducedMotion && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.85 }}
                  transition={{ duration: 0.22 }}
                  className="relative flex items-center justify-center"
                >
                  {Array.from({ length: Math.max(1, remainingInDeck) }).map((_, stackIdx) => (
                    <div
                      key={stackIdx}
                      style={{
                        transform: `translateY(${-stackIdx * 2}px) rotateX(62deg)`,
                      }}
                      className="absolute w-14 h-9 rounded-lg bg-gradient-to-b from-slate-700 to-slate-900 dawn:from-amber-200 dawn:to-amber-400 border border-purple-400/50 dawn:border-amber-600/60 shadow-lg"
                    />
                  ))}
                  <span className="mt-7 text-[10px] font-semibold tracking-wider uppercase text-purple-300/75 dawn:text-amber-800 tabular-nums">
                    {isReshuffling ? 'Reshuffling Deck' : `Dealing ${dealtCount}/${cards.length}`}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Fate Card Reroll Option */}
        <AnimatePresence>
          {selectedType === 'dark' && hasFateCard && !hasRerolled && !isReshuffling && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, delay: 0.18 }}
              className="p-4 rounded-2xl bg-purple-950/60 dawn:bg-purple-50 border border-purple-500/40 dawn:border-purple-300 mb-5 flex items-center justify-between text-left gap-3"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-amber-400 dawn:text-amber-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white dawn:text-stone-900">Fate Card Available</p>
                  <p className="text-[11px] text-purple-200/80 dawn:text-purple-800">
                    Reshuffle and redraw your destiny card once before entering battle.
                  </p>
                </div>
              </div>
              <button
                onClick={handleRerollWithFateCard}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 active:scale-95 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Redraw Card</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Confirm and Start Button */}
        <AnimatePresence>
          {selectedType && !isReshuffling && (
            <motion.button
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.16 }}
              onClick={handleProceed}
              className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base transition-colors shadow-xl cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                selectedType === 'light'
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-950/40'
                  : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-950/40'
              }`}
            >
              ENTER BATTLE ({selectedType === 'light' ? 'LIGHT CARD · 2 CHOICES' : 'DARK CARD · 4 CHOICES'}) →
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};
