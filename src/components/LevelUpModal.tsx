/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Award, Heart, Sparkles, ArrowRight, Flame } from 'lucide-react';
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

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  level,
  title,
  currentHp,
  maxHp,
  hpGain = 1,
  onClose,
}) => {
  const [fireworkCount, setFireworkCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const triggerFireworkBurst = (originX = 0.5, originY = 0.5, count = 55) => {
    sound.playLevelUp({ level, isMilestone: level >= 10 || level % 5 === 0 });
    confetti({
      particleCount: count,
      angle: originX < 0.4 ? 60 : originX > 0.6 ? 120 : 90,
      spread: 75,
      origin: { x: originX, y: originY },
      colors: ['#fbbf24', '#f59e0b', '#2dd4bf', '#818cf8', '#c084fc', '#f43f5e', '#ffffff'],
      shapes: ['star', 'circle'],
      scalar: 1.25,
      gravity: 0.9,
      drift: (originX - 0.5) * 0.4,
      ticks: 200,
    });
  };

  useEffect(() => {
    sound.playLevelUp({ level, isMilestone: level >= 10 || level % 5 === 0 });

    confetti({
      particleCount: 80,
      spread: 100,
      origin: { x: 0.5, y: 0.45 },
      colors: ['#ffd700', '#f59e0b', '#2dd4bf', '#a855f7', '#ffffff'],
      shapes: ['star', 'circle'],
      scalar: 1.3,
    });

    const timer1 = setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 70,
        origin: { x: 0.1, y: 0.8 },
        colors: ['#ffd700', '#f59e0b', '#fde047', '#ffffff'],
        shapes: ['star'],
        scalar: 1.2,
      });
    }, 280);

    const timer2 = setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 70,
        origin: { x: 0.9, y: 0.8 },
        colors: ['#38bdf8', '#818cf8', '#c084fc', '#ffffff'],
        shapes: ['star'],
        scalar: 1.2,
      });
    }, 550);

    let alt = 0;
    const interval = setInterval(() => {
      alt++;
      const originX = alt % 2 === 0 ? 0.18 : 0.82;
      const angle = alt % 2 === 0 ? 65 : 115;
      const palette =
        alt % 2 === 0
          ? ['#ffd700', '#f59e0b', '#f97316', '#ffffff']
          : ['#22d3ee', '#818cf8', '#e879f9', '#ffffff'];

      confetti({
        particleCount: 35,
        angle,
        spread: 60,
        origin: { x: originX, y: 0.75 },
        colors: palette,
        shapes: ['star', 'circle'],
        scalar: 1.15,
        gravity: 0.85,
        ticks: 160,
      });
    }, 1500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    interface Spark {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      opacity: number;
      opacitySpeed: number;
      color: string;
      pulse: number;
    }

    const sparks: Spark[] = [];
    const colors = ['#fde047', '#f59e0b', '#38bdf8', '#c084fc', '#ffffff'];
    for (let i = 0; i < 35; i++) {
      sparks.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 2.5 + 1,
        speedY: -(Math.random() * 0.9 + 0.3),
        speedX: (Math.random() - 0.5) * 0.6,
        opacity: Math.random() * 0.7 + 0.3,
        opacitySpeed: Math.random() * 0.03 + 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        pulse: Math.random() * Math.PI * 2,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.y += s.speedY;
        s.x += s.speedX;
        s.pulse += 0.05;

        if (s.y < -10) {
          s.y = h + 10;
          s.x = Math.random() * w;
        }
        if (s.x < -10) s.x = w + 10;
        if (s.x > w + 10) s.x = -10;

        const alpha = Math.max(0.1, s.opacity * (0.6 + 0.4 * Math.sin(s.pulse)));
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();

        if (s.size > 2) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(s.x - s.size * 2, s.y);
          ctx.lineTo(s.x + s.size * 2, s.y);
          ctx.moveTo(s.x, s.y - s.size * 2);
          ctx.lineTo(s.x, s.y + s.size * 2);
          ctx.stroke();
        }
      }
      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <ModalBackdrop className="fixed inset-0 z-50 bg-[#101827]/95 dawn:bg-[#f5ede0]/85 backdrop-blur-xl flex items-center justify-center p-4">
      <ModalSpringDialog
        initialScale={0.82}
        className="max-w-md w-full bg-[#1C293B] dawn:bg-[#fffaf0] border-2 border-amber-400/90 dawn:border-amber-500 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-amber-500/30 dawn:shadow-amber-950/20 text-center relative overflow-hidden"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />

        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-56 h-56 bg-radial from-amber-400/40 via-yellow-500/15 to-transparent blur-3xl pointer-events-none animate-pulse" />

        <div className="absolute top-3 left-4 text-amber-300 dawn:text-amber-600 text-base pointer-events-none animate-pulse">
          ✦
        </div>
        <div className="absolute top-8 right-6 text-yellow-300 dawn:text-amber-600 text-sm pointer-events-none animate-bounce">
          ★
        </div>
        <div className="absolute bottom-24 left-6 text-teal-300 dawn:text-teal-600 text-sm pointer-events-none animate-pulse">
          ✧
        </div>
        <div className="absolute bottom-28 right-5 text-amber-400 dawn:text-amber-600 text-base pointer-events-none animate-ping">
          ✦
        </div>

        <div className="relative z-10 w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 border-4 border-amber-200 flex items-center justify-center text-slate-950 mx-auto mb-4 shadow-2xl shadow-amber-500/50 ring-4 ring-amber-500/40 transform hover:scale-105 transition-transform duration-300">
          <Award className="w-14 h-14 drop-shadow-md" />
          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-[10px] font-black text-white shadow-md animate-bounce">
            UP
          </div>
        </div>

        <div className="relative z-10">
          <span className="text-xs uppercase tracking-widest font-black text-amber-300 dawn:text-amber-700 block mb-1">
            BREAKTHROUGH OF KNOWLEDGE
          </span>
          <h3 className="text-3xl sm:text-4xl font-black font-rpg text-white dawn:text-stone-900 mb-2 leading-tight drop-shadow-md dawn:drop-shadow-none">
            CONGRATULATIONS
            <br />
            LEVEL UP!
          </h3>
          <p className="text-base sm:text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-400 dawn:from-amber-800 dawn:via-orange-700 dawn:to-amber-800 font-rpg mb-5">
            REACHED LEVEL {level} · {title.toUpperCase()}
          </p>
        </div>

        {/* Stat Increase Card */}
        <div className="relative z-10 bg-gradient-to-b from-amber-950/40 via-slate-950/80 to-slate-950/90 dawn:from-amber-50 dawn:via-[#faf2e4] dawn:to-[#f3e7d3] rounded-2xl border-2 border-amber-500/40 dawn:border-amber-400/80 p-4 mb-4 space-y-3 shadow-inner">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-rose-400 dawn:text-rose-700 font-bold">
              <Heart className="w-4 h-4 fill-current animate-pulse" />
              Current HP
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-400/40 dawn:border-emerald-400 text-emerald-300 dawn:text-emerald-800 font-mono font-black text-lg">
              +{hpGain} ({currentHp})
            </span>
          </div>

          <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-800/80 dawn:border-amber-300/70">
            <span className="flex items-center gap-2 text-purple-400 dawn:text-purple-800 font-bold">
              <Sparkles className="w-4 h-4 animate-spin" />
              Maximum HP
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-purple-500/20 dawn:bg-purple-100 border border-purple-400/40 dawn:border-purple-400 text-purple-300 dawn:text-purple-800 font-mono font-black text-lg">
              +{hpGain} ({maxHp})
            </span>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-300 dawn:text-stone-700 italic mb-5 leading-relaxed">
          &ldquo;Your sharpened intellect fortifies both body and spirit. Continue your odyssey to
          conquer even deeper mathematical mysteries!&rdquo;
        </p>

        <div className="relative z-10 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => {
              setFireworkCount((c) => c + 1);
              triggerFireworkBurst(0.5, 0.45, 80);
              triggerFireworkBurst(0.2, 0.6, 50);
              triggerFireworkBurst(0.8, 0.6, 50);
            }}
            className="flex-1 py-3 px-3 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white font-bold text-xs shadow-lg shadow-purple-950/40 dawn:shadow-purple-900/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all border border-pink-400/30"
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
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-xl shadow-amber-950/50 dawn:shadow-amber-900/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <span>CONTINUE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
