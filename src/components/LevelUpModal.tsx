/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { Award, Heart, Sparkles, ArrowRight, Flame, Crown } from 'lucide-react';
import { sound } from '../utils/sound';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';

interface LevelUpModalProps {
  level: number;
  title: string;
  currentHp: number;
  maxHp: number;
  hpGain?: number;
  onClose: () => void;
}

interface FloatingSpark {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
  color: string;
  kind: 'orb' | 'star' | 'diamond';
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  shape: 'star' | 'spark' | 'confetti';
}

interface OrbitalMote {
  angle: number;
  speed: number;
  radiusX: number;
  radiusY: number;
  size: number;
  color: string;
  alpha: number;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  rotation: number
) {
  const innerRadius = outerRadius * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  level,
  title,
  currentHp,
  maxHp,
  hpGain = 1,
  onClose,
}) => {
  const [fireworkCount, setFireworkCount] = useState(0);
  const [shockwaveKey, setShockwaveKey] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spawnBurstRef = useRef<((originXRatio?: number, originYRatio?: number, count?: number) => void) | null>(null);

  const isMilestone = level >= 10 || level % 5 === 0;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const triggerFireworkBurst = useCallback(
    (originX = 0.5, originY = 0.5, count = 55, playAudio = true) => {
      if (playAudio) {
        sound.playLevelUp({ level, isMilestone });
      }
      if (prefersReducedMotion) return;
      confetti({
        particleCount: count,
        angle: originX < 0.4 ? 60 : originX > 0.6 ? 120 : 90,
        spread: 78,
        origin: { x: originX, y: originY },
        colors: isMilestone
          ? ['#fde047', '#fbbf24', '#c084fc', '#38bdf8', '#2dd4bf', '#ffffff']
          : ['#fbbf24', '#f59e0b', '#2dd4bf', '#818cf8', '#c084fc', '#f43f5e', '#ffffff'],
        shapes: ['star', 'circle'],
        scalar: 1.25,
        gravity: 0.88,
        drift: (originX - 0.5) * 0.4,
        ticks: 200,
      });
    },
    [level, isMilestone, prefersReducedMotion]
  );

  // Opening celebratory fireworks sequence + SFX
  useEffect(() => {
    sound.playLevelUp({ level, isMilestone });
    if (prefersReducedMotion) return;

    confetti({
      particleCount: isMilestone ? 105 : 80,
      spread: 105,
      origin: { x: 0.5, y: 0.44 },
      colors: ['#fde047', '#f59e0b', '#2dd4bf', '#a855f7', '#ffffff'],
      shapes: ['star', 'circle'],
      scalar: 1.32,
    });

    const timer1 = window.setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 70,
        origin: { x: 0.1, y: 0.78 },
        colors: ['#ffd700', '#f59e0b', '#fde047', '#ffffff'],
        shapes: ['star'],
        scalar: 1.2,
      });
    }, 260);

    const timer2 = window.setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 70,
        origin: { x: 0.9, y: 0.78 },
        colors: ['#38bdf8', '#818cf8', '#c084fc', '#ffffff'],
        shapes: ['star'],
        scalar: 1.2,
      });
    }, 520);

    let alt = 0;
    const interval = window.setInterval(() => {
      alt++;
      const originX = alt % 2 === 0 ? 0.16 : 0.84;
      const angle = alt % 2 === 0 ? 64 : 116;
      const palette =
        alt % 2 === 0
          ? ['#ffd700', '#f59e0b', '#f97316', '#ffffff']
          : ['#22d3ee', '#818cf8', '#e879f9', '#ffffff'];

      confetti({
        particleCount: 36,
        angle,
        spread: 62,
        origin: { x: originX, y: 0.74 },
        colors: palette,
        shapes: ['star', 'circle'],
        scalar: 1.15,
        gravity: 0.85,
        ticks: 165,
      });
    }, 1650);

    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.clearInterval(interval);
    };
  }, [level, isMilestone, prefersReducedMotion]);

  // High-DPI Canvas celebratory particle engine: rising bokeh embers, starlight flares,
  // orbital emblem motes, and radial celebration bursts synced with mount & Celebrate clicks
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let w = canvas.offsetWidth || 440;
    let h = canvas.offsetHeight || 560;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      if (!canvas) return;
      w = canvas.offsetWidth || 440;
      h = canvas.offsetHeight || 560;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const palette = isMilestone
      ? ['#fde047', '#fbbf24', '#c084fc', '#38bdf8', '#2dd4bf', '#ffffff']
      : ['#fde047', '#f59e0b', '#fbbf24', '#38bdf8', '#c084fc', '#ffffff'];

    const sparks: FloatingSpark[] = [];
    const sparkCount = prefersReducedMotion ? 16 : 48;
    for (let i = 0; i < sparkCount; i++) {
      const roll = Math.random();
      sparks.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 3 + 1.1,
        speedY: -(Math.random() * 0.95 + 0.28),
        swayAmp: Math.random() * 0.65 + 0.15,
        swaySpeed: Math.random() * 0.025 + 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.65 + 0.28,
        color: palette[Math.floor(Math.random() * palette.length)],
        kind: roll > 0.62 ? 'star' : roll > 0.3 ? 'orb' : 'diamond',
      });
    }

    const orbitals: OrbitalMote[] = Array.from({ length: 10 }, (_, idx) => ({
      angle: (idx / 10) * Math.PI * 2,
      speed: (idx % 2 === 0 ? 1 : -1) * (0.018 + (idx % 3) * 0.005),
      radiusX: 54 + (idx % 3) * 14,
      radiusY: 46 + ((idx + 1) % 3) * 11,
      size: 2.1 + (idx % 3) * 0.85,
      color: palette[idx % palette.length],
      alpha: 0.65 + (idx % 3) * 0.12,
    }));

    const bursts: BurstParticle[] = [];

    const spawnRadialBurst = (originXRatio = 0.5, originYRatio = 0.17, count = 34) => {
      if (prefersReducedMotion) return;
      const ox = w * originXRatio;
      const oy = h * originYRatio;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const speed = 1.8 + Math.random() * 4.4;
        const shapeRoll = Math.random();
        bursts.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: 2.2 + Math.random() * 3.4,
          life: 0,
          maxLife: 42 + Math.random() * 34,
          color: palette[Math.floor(Math.random() * palette.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.22,
          shape: shapeRoll > 0.55 ? 'star' : shapeRoll > 0.25 ? 'confetti' : 'spark',
        });
      }
    };

    spawnBurstRef.current = spawnRadialBurst;

    // Initial celebratory burst right from the golden emblem
    spawnRadialBurst(0.5, 0.16, isMilestone ? 46 : 34);

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const s of sparks) {
        ctx.globalAlpha = s.opacity * 0.7;
        ctx.fillStyle = s.color;
        if (s.kind === 'star') {
          drawFourPointStar(ctx, s.x, s.y, s.size * 1.9, s.phase);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    if (prefersReducedMotion) {
      drawStaticFrame();
      return () => {
        spawnBurstRef.current = null;
        window.removeEventListener('resize', resizeCanvas);
      };
    }

    const render = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Rising starlight & bokeh embers
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.phase += s.swaySpeed;
        s.y += s.speedY;
        s.x += Math.sin(s.phase) * s.swayAmp;

        if (s.y < -16) {
          s.y = h + 16;
          s.x = Math.random() * w;
        }
        if (s.x < -16) s.x = w + 16;
        if (s.x > w + 16) s.x = -16;

        const twinkle = 0.55 + 0.45 * Math.sin(s.phase * 2.1);
        const alpha = Math.max(0.08, s.opacity * twinkle);
        ctx.fillStyle = s.color;

        if (s.kind === 'star') {
          ctx.globalAlpha = alpha;
          drawFourPointStar(ctx, s.x, s.y, s.size * 2.1, s.phase * 0.4);
        } else if (s.kind === 'diamond') {
          ctx.save();
          ctx.globalAlpha = alpha * 0.9;
          ctx.translate(s.x, s.y);
          ctx.rotate(Math.PI / 4 + s.phase * 0.3);
          ctx.fillRect(-s.size * 0.8, -s.size * 0.8, s.size * 1.6, s.size * 1.6);
          ctx.restore();
        } else {
          // Soft luminous orb with outer halo
          ctx.globalAlpha = alpha * 0.25;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 2.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Orbital aura motes circling the golden level-up crest
      const crestX = w * 0.5;
      const crestY = Math.min(82, h * 0.16);
      for (let i = 0; i < orbitals.length; i++) {
        const m = orbitals[i];
        m.angle += m.speed;
        const ox = crestX + Math.cos(m.angle) * m.radiusX;
        const oy = crestY + Math.sin(m.angle) * m.radiusY;
        const pulse = 0.72 + 0.28 * Math.sin(m.angle * 3);

        ctx.fillStyle = m.color;
        ctx.globalAlpha = m.alpha * 0.22 * pulse;
        ctx.beginPath();
        ctx.arc(ox, oy, m.size * 2.7, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = m.alpha * pulse;
        drawFourPointStar(ctx, ox, oy, m.size * 1.65, m.angle);
      }

      // 3. Radial celebration burst particles
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.055; // Gentle gravity arc
        p.rotation += p.rotationSpeed;

        const progress = p.life / p.maxLife;
        const alpha = progress < 0.18 ? progress / 0.18 : 1 - (progress - 0.18) / 0.82;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, alpha);

        if (p.shape === 'star') {
          drawFourPointStar(ctx, p.x, p.y, p.size * (1.2 - progress * 0.4), p.rotation);
        } else if (p.shape === 'confetti') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size * 1.1, -p.size * 0.45, p.size * 2.2, p.size * 0.9);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - progress * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      spawnBurstRef.current = null;
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [isMilestone, prefersReducedMotion]);

  const handleCelebrateClick = () => {
    setFireworkCount((c) => c + 1);
    setShockwaveKey((k) => k + 1);
    spawnBurstRef.current?.(0.5, 0.16, 40);
    spawnBurstRef.current?.(0.22, 0.45, 22);
    spawnBurstRef.current?.(0.78, 0.45, 22);
    triggerFireworkBurst(0.5, 0.44, 80, true);
    triggerFireworkBurst(0.2, 0.6, 50, false);
    triggerFireworkBurst(0.8, 0.6, 50, false);
  };

  return (
    <ModalBackdrop className="fixed inset-0 z-50 bg-[#101827]/95 dawn:bg-[#f5ede0]/85 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="relative max-w-md w-full flex items-center justify-center">
        {/* Outer Radiant Glowing Aura & Rotating Celestial Light Rays */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-10 sm:-inset-14 rounded-[3rem] blur-3xl levelup-outer-aura ${
            isMilestone ? 'levelup-outer-aura-milestone' : ''
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 w-[540px] h-[540px] sm:w-[620px] sm:h-[620px] rounded-full levelup-aura-rays opacity-75 dawn:opacity-55"
        />

        <ModalSpringDialog
          initialScale={0.82}
          role="dialog"
          aria-modal="true"
          aria-label={`Level Up! Reached Level ${level}`}
          className="levelup-card-glow max-w-md w-full bg-[#1C293B]/95 dawn:bg-[#fffaf0]/98 border-2 border-amber-400/90 dawn:border-amber-500 rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden"
        >
          {/* High-DPI Celebratory Particle Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
          />

          {/* Top Inner Radiant Spotlight Aura */}
          <div
            aria-hidden="true"
            className="absolute -top-8 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full levelup-emblem-aura blur-3xl pointer-events-none z-0"
          />

          {/* Floating Starlight Corner Accents */}
          <div
            aria-hidden="true"
            className="levelup-sparkle-float-1 absolute top-4 left-5 text-amber-300 dawn:text-amber-600 text-base pointer-events-none select-none z-10"
          >
            ✦
          </div>
          <div
            aria-hidden="true"
            className="levelup-sparkle-float-2 absolute top-9 right-6 text-yellow-200 dawn:text-amber-600 text-sm pointer-events-none select-none z-10"
          >
            ★
          </div>
          <div
            aria-hidden="true"
            className="levelup-sparkle-float-3 absolute bottom-24 left-6 text-teal-300 dawn:text-teal-700 text-sm pointer-events-none select-none z-10"
          >
            ✧
          </div>
          <div
            aria-hidden="true"
            className="levelup-sparkle-float-4 absolute bottom-28 right-5 text-purple-300 dawn:text-purple-700 text-base pointer-events-none select-none z-10"
          >
            ✦
          </div>

          {/* Ascending Golden Crest with Multi-Ring Glowing Aura & Shockwaves */}
          <div className="relative z-10 w-28 h-28 mx-auto mb-4 flex items-center justify-center">
            {/* Continuous Ambient Aura Ring */}
            <span
              aria-hidden="true"
              className="levelup-ambient-ring absolute inset-2 rounded-full border-2 border-amber-300/65 dawn:border-amber-500/55 pointer-events-none"
            />
            {/* Triggerable Dual Shockwave Rings (fires on open + Celebrate click) */}
            <span
              key={`wave-1-${shockwaveKey}`}
              aria-hidden="true"
              className="levelup-shockwave-ring absolute inset-1 rounded-full border-2 border-yellow-200/90 dawn:border-amber-500/80 shadow-[0_0_18px_rgba(253,224,71,0.75)] pointer-events-none"
            />
            <span
              key={`wave-2-${shockwaveKey}`}
              aria-hidden="true"
              className="levelup-shockwave-ring-delayed absolute inset-1 rounded-full border border-purple-300/80 dawn:border-amber-400/70 shadow-[0_0_16px_rgba(192,132,252,0.6)] pointer-events-none"
            />

            {/* Core Crest Emblem */}
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.65, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.06 }}
              className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 border-4 border-amber-100/95 flex items-center justify-center text-slate-950 shadow-[0_0_38px_rgba(251,191,36,0.68)] ring-4 ring-amber-400/45 overflow-visible transform hover:scale-105 transition-transform duration-300"
            >
              {isMilestone ? (
                <Crown className="w-13 h-13 drop-shadow-md" />
              ) : (
                <Award className="w-14 h-14 drop-shadow-md" />
              )}
              <div className="absolute inset-0 rounded-[1.2rem] overflow-hidden pointer-events-none">
                <div className="absolute inset-0 animate-shimmer" />
              </div>
              <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gradient-to-br from-rose-500 to-red-600 border-2 border-white flex items-center justify-center text-[10px] font-black text-white shadow-lg animate-bounce">
                UP
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10"
          >
            <span className="text-xs uppercase tracking-widest font-black text-amber-300 dawn:text-amber-700 block mb-1">
              {isMilestone ? 'MILESTONE ASCENSION' : 'BREAKTHROUGH OF KNOWLEDGE'}
            </span>
            <h3 className="text-3xl sm:text-4xl font-black font-rpg text-white dawn:text-stone-900 mb-2 leading-tight drop-shadow-[0_2px_12px_rgba(251,191,36,0.35)] dawn:drop-shadow-none">
              CONGRATULATIONS
              <br />
              LEVEL UP!
            </h3>
            <p className="text-base sm:text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 dawn:from-amber-800 dawn:via-orange-700 dawn:to-amber-800 font-rpg mb-5">
              REACHED LEVEL {level} · {title.toUpperCase()}
            </p>
          </motion.div>

          {/* Stat Increase Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 bg-gradient-to-b from-amber-950/45 via-slate-950/85 to-slate-950/92 dawn:from-amber-50 dawn:via-[#faf2e4] dawn:to-[#f3e7d3] rounded-2xl border-2 border-amber-500/45 dawn:border-amber-400/85 p-4 mb-4 space-y-3 shadow-inner"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-rose-400 dawn:text-rose-700 font-bold">
                <Heart className="w-4 h-4 fill-current animate-pulse" />
                Current HP
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-400/45 dawn:border-emerald-400 text-emerald-300 dawn:text-emerald-800 font-mono tabular-nums font-black text-lg">
                +{hpGain} ({currentHp})
              </span>
            </div>

            <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-800/80 dawn:border-amber-300/70">
              <span className="flex items-center gap-2 text-purple-400 dawn:text-purple-800 font-bold">
                <Sparkles className="w-4 h-4 animate-spin" />
                Maximum HP
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-purple-500/20 dawn:bg-purple-100 border border-purple-400/45 dawn:border-purple-400 text-purple-300 dawn:text-purple-800 font-mono tabular-nums font-black text-lg">
                +{hpGain} ({maxHp})
              </span>
            </div>
          </motion.div>

          <p className="relative z-10 text-xs text-slate-300 dawn:text-stone-700 italic mb-5 leading-relaxed">
            &ldquo;Your sharpened intellect fortifies both body and spirit. Continue your odyssey to
            conquer even deeper mathematical mysteries!&rdquo;
          </p>

          <div className="relative z-10 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleCelebrateClick}
              className="flex-1 py-3 px-3 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white font-bold text-xs shadow-lg shadow-purple-950/40 dawn:shadow-purple-900/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all border border-pink-400/35 whitespace-nowrap"
            >
              <Flame className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Fireworks ({fireworkCount > 0 ? `+${fireworkCount}` : 'Celebrate'})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-xl shadow-amber-950/50 dawn:shadow-amber-900/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
            >
              <span>CONTINUE</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </ModalSpringDialog>
      </div>
    </ModalBackdrop>
  );
};
