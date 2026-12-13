/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { Volume2, VolumeX, Sparkles, BookOpen, Compass, Upload, Shield } from 'lucide-react';
import { sound } from '../utils/sound';
import { AestheticThemeMode, MysticalThemeToggle } from './MysticalThemeToggle';

import welcomeBackdrop3d from '../assets/images/welcome_odyssey_3d_realm_1797046507352.jpg';

const WELCOME_3D_BACKDROP = welcomeBackdrop3d;

interface WelcomeScreenProps {
  onStart: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  themeMode: AestheticThemeMode;
  onToggleTheme: () => void;
  onImportFile: () => void;
  hasExistingSave: boolean;
  onContinue: () => void;
}

const FLOATING_LANTERNS = [
  { left: '8%', top: '26%', size: 8, delay: '0s', duration: '6.2s', tone: 'amber' },
  { left: '15%', top: '64%', size: 6, delay: '1.4s', duration: '7.4s', tone: 'cyan' },
  { left: '22%', top: '38%', size: 5, delay: '2.6s', duration: '6.8s', tone: 'amber' },
  { left: '77%', top: '32%', size: 7, delay: '0.8s', duration: '6.6s', tone: 'amber' },
  { left: '84%', top: '60%', size: 6, delay: '2.1s', duration: '7.2s', tone: 'cyan' },
  { left: '91%', top: '28%', size: 8, delay: '1.1s', duration: '6.9s', tone: 'amber' },
  { left: '6%', top: '76%', size: 5, delay: '3.0s', duration: '8.0s', tone: 'purple' },
  { left: '93%', top: '74%', size: 6, delay: '0.4s', duration: '7.6s', tone: 'purple' },
] as const;

const FLOATING_SKY_RUNES = [
  { glyph: '∑', left: '10%', top: '22%', delay: '0s', anim: 'animate-arcane-drift-a' },
  { glyph: 'π', left: '87%', top: '20%', delay: '1.1s', anim: 'animate-arcane-drift-b' },
  { glyph: '∞', left: '12%', top: '72%', delay: '2.2s', anim: 'animate-arcane-drift-c' },
  { glyph: 'Δ', left: '86%', top: '68%', delay: '0.7s', anim: 'animate-arcane-drift-a' },
  { glyph: '◈', left: '20%', top: '18%', delay: '1.8s', anim: 'animate-arcane-drift-b' },
  { glyph: '✦', left: '79%', top: '24%', delay: '2.5s', anim: 'animate-arcane-drift-c' },
] as const;

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStart,
  isMuted,
  onToggleMute,
  themeMode,
  onToggleTheme,
  onImportFile,
  hasExistingSave,
  onContinue,
}) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);
  const isDawn = themeMode === 'dawn';

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      x: Math.max(-1, Math.min(1, nx * 2)),
      y: Math.max(-1, Math.min(1, ny * 2)),
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setParallax({ x: 0, y: 0 });
  }, []);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative min-h-screen w-full flex flex-col justify-between overflow-hidden transition-colors duration-700 ${
        isDawn ? 'bg-[#f4ece0] text-slate-900' : 'bg-[#0b1220] text-slate-100'
      }`}
    >
      {/* 4K 3D Animated Celestial Citadel Backdrop with Subtle Mouse Depth Parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -inset-6 transition-transform duration-500 ease-out will-change-transform"
          style={{
            transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -10}px, 0) scale(1.06)`,
          }}
        >
          {!imgFailed ? (
            <img
              src={WELCOME_3D_BACKDROP}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover object-center animate-welcome-ken-burns transition-all duration-700 ${
                isDawn
                  ? 'brightness-110 saturate-115 contrast-105'
                  : 'brightness-95 saturate-115 contrast-110'
              }`}
            />
          ) : (
            <div className="w-full h-full bg-[radial-gradient(ellipse_at_top,#312e81_0%,#0f172a_65%,#020617_100%)]" />
          )}
        </div>

        {/* Dynamic Volumetric Celestial Sunrays / God Rays */}
        <div
          className={`absolute -top-1/4 left-1/4 w-[65vw] h-[140vh] -rotate-24 animate-welcome-ray-sweep pointer-events-none ${
            isDawn
              ? 'bg-gradient-to-b from-amber-200/35 via-amber-100/12 to-transparent'
              : 'bg-gradient-to-b from-cyan-300/20 via-purple-400/10 to-transparent'
          }`}
          style={{ filter: 'blur(34px)' }}
        />
        <div
          className={`absolute -top-1/3 right-1/6 w-[48vw] h-[135vh] rotate-18 animate-welcome-ray-sweep-reverse pointer-events-none ${
            isDawn
              ? 'bg-gradient-to-b from-orange-300/30 via-yellow-200/10 to-transparent'
              : 'bg-gradient-to-b from-amber-300/18 via-indigo-400/10 to-transparent'
          }`}
          style={{ filter: 'blur(38px)' }}
        />

        {/* Giant Translucent Orbiting Astrolabe Ring Behind Central Spire */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${parallax.x * 10}px, ${parallax.y * 8}px, 0)`,
          }}
        >
          <svg
            viewBox="0 0 600 600"
            className="w-[min(86vw,640px)] h-[min(86vw,640px)] opacity-30 animate-rune-spin"
          >
            <circle
              cx="300"
              cy="300"
              r="250"
              fill="none"
              stroke={isDawn ? '#f59e0b' : '#c084fc'}
              strokeWidth="1.2"
              strokeDasharray="10 14"
            />
            <circle
              cx="300"
              cy="300"
              r="210"
              fill="none"
              stroke={isDawn ? '#fbbf24' : '#38bdf8'}
              strokeWidth="0.9"
              strokeDasharray="3 9"
            />
            <circle
              cx="300"
              cy="50"
              r="4.5"
              fill={isDawn ? '#fef08a' : '#e0f2fe'}
            />
            <circle
              cx="300"
              cy="550"
              r="3.5"
              fill={isDawn ? '#fbbf24' : '#d8b4fe'}
            />
          </svg>
        </div>

        {/* Floating Illuminated Lantern Sparks / Fireflies */}
        <div
          className="absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${parallax.x * 18}px, ${parallax.y * 12}px, 0)`,
          }}
        >
          {FLOATING_LANTERNS.map((orb, idx) => (
            <span
              key={idx}
              style={{
                left: orb.left,
                top: orb.top,
                animationDelay: orb.delay,
                animationDuration: orb.duration,
              }}
              className="absolute flex flex-col items-center animate-welcome-orb-float"
            >
              <span
                style={{ width: orb.size, height: orb.size }}
                className={`rounded-full ${
                  orb.tone === 'amber'
                    ? 'bg-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.95),0_0_26px_rgba(245,158,11,0.65)]'
                    : orb.tone === 'cyan'
                    ? 'bg-cyan-200 shadow-[0_0_14px_rgba(56,189,248,0.95),0_0_26px_rgba(34,211,238,0.6)]'
                    : 'bg-purple-200 shadow-[0_0_14px_rgba(192,132,252,0.95),0_0_24px_rgba(168,85,247,0.6)]'
                }`}
              />
              <span
                className="w-[1.5px] h-6 -mt-0.5 rounded-full opacity-75"
                style={{
                  background:
                    orb.tone === 'amber'
                      ? 'linear-gradient(to bottom, rgba(253,230,138,0.8), transparent)'
                      : orb.tone === 'cyan'
                      ? 'linear-gradient(to bottom, rgba(165,243,252,0.8), transparent)'
                      : 'linear-gradient(to bottom, rgba(233,213,255,0.8), transparent)',
                }}
              />
            </span>
          ))}

          {/* Floating Arcane Mathematical Glyphs */}
          {FLOATING_SKY_RUNES.map((rune, idx) => (
            <span
              key={idx}
              style={{
                left: rune.left,
                top: rune.top,
                animationDelay: rune.delay,
                textShadow: isDawn
                  ? '0 0 14px rgba(245, 158, 11, 0.7)'
                  : '0 0 14px rgba(56, 189, 248, 0.7)',
              }}
              className={`hidden sm:block absolute font-serif font-bold text-lg select-none ${rune.anim} ${
                isDawn ? 'text-amber-100/90' : 'text-cyan-200/80'
              }`}
            >
              {rune.glyph}
            </span>
          ))}
        </div>

        {/* Measured Contrast Scrim (preserves rich 4K 3D citadel visibility while ensuring 4.5:1+ legibility) */}
        <div
          className={`absolute inset-0 transition-all duration-700 ${
            isDawn
              ? 'bg-gradient-to-b from-amber-950/40 via-slate-950/30 to-[#20160f]/82'
              : 'bg-gradient-to-b from-[#0a1020]/65 via-[#0c1428]/35 to-[#090f1d]/88'
          }`}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            isDawn
              ? 'bg-[radial-gradient(ellipse_at_center,rgba(24,18,12,0.34)_0%,rgba(28,18,10,0.68)_100%)]'
              : 'bg-[radial-gradient(ellipse_at_center,rgba(10,16,32,0.32)_0%,rgba(7,11,22,0.72)_100%)]'
          }`}
        />
      </div>

      {/* Top Bar Navigation */}
      <header
        className={`relative z-10 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 max-w-7xl mx-auto w-full border-b backdrop-blur-md transition-colors duration-500 ${
          isDawn
            ? 'border-amber-200/30 bg-amber-950/25'
            : 'border-white/10 bg-slate-950/30'
        }`}
      >
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shadow-lg shrink-0 transition-colors ${
              isDawn
                ? 'bg-amber-500/25 border-amber-300/60 text-amber-200 shadow-amber-900/30'
                : 'bg-purple-600/30 border-purple-400/50 text-purple-200 shadow-purple-900/40'
            }`}
          >
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white font-rpg drop-shadow">
              MATH QUEST
            </h1>
            <p className="text-[10px] sm:text-xs text-slate-200/85">
              ODYSSEY OF KNOWLEDGE · MATH RPG
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Glowing Mystical Eclipse / Dawn Theme Toggle */}
          <MysticalThemeToggle theme={themeMode} onToggle={onToggleTheme} />

          <button
            onClick={() => {
              sound.playClick();
              onToggleMute();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-slate-900/75 hover:bg-slate-800/90 border border-white/15 text-slate-100 text-xs font-medium transition-all cursor-pointer backdrop-blur-md whitespace-nowrap"
            title="Toggle Sound"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-teal-300" />
            )}
            <span className="hidden sm:inline">{isMuted ? 'Unmute' : 'Audio'}</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onImportFile();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-slate-900/75 hover:bg-slate-800/90 border border-white/15 text-slate-100 text-xs font-medium transition-all cursor-pointer backdrop-blur-md whitespace-nowrap"
            title="Load saved progress (.json) from your device"
          >
            <Upload className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Load Save</span>
          </button>
        </div>
      </header>

      {/* Center Hero Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col items-center text-center my-auto w-full">
        {/* Main Title (Single Line Balanced) */}
        <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight font-rpg mb-2 drop-shadow-[0_6px_26px_rgba(0,0,0,0.75)] whitespace-nowrap">
          <span
            className={`text-transparent bg-clip-text ${
              isDawn
                ? 'bg-gradient-to-r from-amber-100 via-yellow-200 to-orange-300'
                : 'bg-gradient-to-r from-cyan-200 via-purple-200 to-amber-300'
            }`}
          >
            ODYSSEY OF KNOWLEDGE
          </span>
        </h2>

        {/* Dedicated 2-Line Author Guide Banner */}
        <div className="flex flex-col items-center gap-1.5 mb-7 mt-2.5 text-center max-w-2xl px-2 w-full">
          <div className="text-xs sm:text-sm md:text-base font-bold tracking-wider text-amber-200 font-rpg uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] flex items-center justify-center gap-2 whitespace-nowrap overflow-x-auto w-full">
            <span className="hidden sm:inline w-6 sm:w-10 h-px bg-amber-300/60 shrink-0" />
            <span className="whitespace-nowrap">
              MR. NGUYEN TUAN ANH &amp; MS. TRUONG ANH TOAN
            </span>
            <span className="hidden sm:inline w-6 sm:w-10 h-px bg-amber-300/60 shrink-0" />
          </div>
          <div className="text-[11px] sm:text-xs md:text-sm font-semibold tracking-widest text-purple-100/95 uppercase drop-shadow flex items-center justify-center gap-2">
            <span>YOUR DEDICATED GUIDES</span>
          </div>
        </div>

        {/* Engaging Introductory Story Glass Panel */}
        <div
          className={`max-w-2xl rounded-2xl p-6 sm:p-7 backdrop-blur-md shadow-2xl mb-8 text-left border transition-colors duration-500 ${
            isDawn
              ? 'bg-[#fffaf0]/92 border-amber-400/50 text-stone-800 shadow-[0_24px_54px_rgba(30,18,8,0.45)]'
              : 'bg-[#0e172a]/78 border-purple-400/30 text-slate-200 shadow-[0_24px_54px_rgba(2,6,23,0.68)]'
          }`}
        >
          <div
            className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2 ${
              isDawn ? 'text-amber-700' : 'text-amber-300'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>The Call to Adventure</span>
          </div>
          <p
            className={`text-sm sm:text-base leading-relaxed italic mb-3 ${
              isDawn ? 'text-stone-800' : 'text-slate-100'
            }`}
          >
            &ldquo;Welcome, brave traveler! The Chrono-Gate linking the four mystical realms of
            mathematics has opened. Venture freely across the Valley of Crystal Numbers, The
            Abandoned City, the Swamp of Whispering Mists, and the Labyrinth of Golden Wisdom!&rdquo;
          </p>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isDawn ? 'text-stone-600' : 'text-slate-300'
            }`}
          >
            Every math challenge is an arcane spell, and every Light or Dark card choice shapes your
            fate. Choose Normal or 2x-Reward Challenge Mode, gather EXP and Gold, unlock artifacts,
            and print your official certificate for your teacher!
          </p>
        </div>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
          {hasExistingSave && (
            <button
              onClick={() => {
                sound.playClick();
                onContinue();
              }}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base shadow-[0_12px_32px_rgba(16,185,129,0.4)] hover:shadow-[0_16px_40px_rgba(16,185,129,0.55)] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <Shield className="w-5 h-5" />
              <span>CONTINUE JOURNEY</span>
            </button>
          )}

          <button
            onClick={() => {
              sound.playClick();
              onStart();
            }}
            className={`w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 whitespace-nowrap border ${
              isDawn
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:via-orange-400 hover:to-amber-500 text-slate-950 border-amber-200/70 shadow-[0_12px_36px_rgba(245,158,11,0.48)]'
                : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:via-indigo-500 hover:to-purple-600 text-white border-purple-300/40 shadow-[0_12px_36px_rgba(124,58,237,0.5)]'
            }`}
          >
            <Sparkles className={`w-5 h-5 ${isDawn ? 'text-amber-950' : 'text-amber-300'}`} />
            <span>START JOURNEY →</span>
          </button>
        </div>

        <p className="text-xs text-slate-200/90 mt-4 drop-shadow">
          Knowledge opens the path · Courage defines the journey
        </p>
      </main>

      {/* Footer Info */}
      <footer className="relative z-10 py-3.5 px-6 border-t border-white/10 bg-slate-950/35 backdrop-blur-sm text-center text-xs text-slate-300/85">
        <p>© 2026 Math Quest: Odyssey of Knowledge · Guiding Your Path to Mastery</p>
      </footer>
    </div>
  );
};
