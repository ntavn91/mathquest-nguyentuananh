/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { CharacterData } from '../types/game';
import {
  Sparkles,
  Heart,
  Coins,
  Map,
  ShoppingBag,
  User,
  Volume1,
  Volume2,
  VolumeX,
  Download,
  ArrowLeftCircle,
  Trophy,
  Printer,
  Minus,
  Plus,
  Zap,
  ZapOff,
  SlidersHorizontal,
  Music,
} from 'lucide-react';
import { sound, AMBIENT_TRACK_PRESETS, AmbientTrackPreset } from '../utils/sound';
import { calculateLevelFromExp } from '../data/titles';
import { HERO_PORTRAITS } from '../utils/heroAssets';
import { TopHudPortraitArcaneHalo } from './ArcaneGameplayEffects';
import { AestheticThemeMode, MysticalThemeToggle } from './MysticalThemeToggle';

interface TopHUDProps {
  character: CharacterData;
  activeTab: 'map' | 'shop' | 'character' | 'leaderboard';
  onSelectTab: (tab: 'map' | 'shop' | 'character' | 'leaderboard') => void;
  isMuted: boolean;
  onToggleMute: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  ambientPreset: AmbientTrackPreset;
  onChangeAmbientPreset: (preset: AmbientTrackPreset) => void;
  themeMode: AestheticThemeMode;
  onToggleTheme: () => void;
  onExportSave: () => void;
  onOpenResultReport: () => void;
  onSwitchProfile: () => void;
}

const CounterSparkles: React.FC<{ tone: 'teal' | 'amber' }> = ({ tone }) => {
  const fillPrimary = tone === 'amber' ? '#fde68a' : '#99f6e4';
  const fillAccent = tone === 'amber' ? '#fbbf24' : '#2dd4bf';

  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-30">
      <svg
        viewBox="0 0 16 16"
        className="w-3 h-3 absolute animate-hud-sparkle-1"
        aria-hidden="true"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" fill={fillPrimary} />
      </svg>
      <svg
        viewBox="0 0 16 16"
        className="w-2.5 h-2.5 absolute animate-hud-sparkle-2"
        aria-hidden="true"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" fill={fillAccent} />
      </svg>
      <svg
        viewBox="0 0 16 16"
        className="w-2 h-2 absolute animate-hud-sparkle-3"
        aria-hidden="true"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" fill={fillPrimary} />
      </svg>
      <svg
        viewBox="0 0 16 16"
        className="w-2 h-2 absolute animate-hud-sparkle-4"
        aria-hidden="true"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" fill={fillAccent} />
      </svg>
    </span>
  );
};

export const TopHUD: React.FC<TopHUDProps> = ({
  character,
  activeTab,
  onSelectTab,
  isMuted,
  onToggleMute,
  sfxEnabled,
  onToggleSfx,
  volume,
  onVolumeChange,
  ambientPreset,
  onChangeAmbientPreset,
  themeMode,
  onToggleTheme,
  onExportSave,
  onOpenResultReport,
  onSwitchProfile,
}) => {
  const { profile, stats, titles } = character;
  const { title: currentSystemTitle, nextExp, currentLevelExp } = calculateLevelFromExp(stats.exp);

  const [showVolumePopup, setShowVolumePopup] = useState(false);
  const [levelPulse, setLevelPulse] = useState(false);
  const [goldPulse, setGoldPulse] = useState(false);
  const [expBurst, setExpBurst] = useState<{ delta: number; key: number } | null>(null);
  const [goldBurst, setGoldBurst] = useState<{ delta: number; key: number } | null>(null);
  const prevLevelRef = useRef<number>(stats.level);
  const prevExpRef = useRef<number>(stats.exp);
  const prevGoldRef = useRef<number>(stats.gold);
  const desktopAudioRef = useRef<HTMLDivElement>(null);
  const mobileAudioRef = useRef<HTMLDivElement>(null);

  const volumePercent = Math.round(volume * 100);
  const effectivePercent = isMuted ? 0 : volumePercent;
  const isDawn = themeMode === 'dawn';

  useEffect(() => {
    if (!showVolumePopup) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      const insideDesktop = desktopAudioRef.current?.contains(target);
      const insideMobile = mobileAudioRef.current?.contains(target);
      if (!insideDesktop && !insideMobile) {
        setShowVolumePopup(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowVolumePopup(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showVolumePopup]);

  const handleGranularVolumePercent = (nextPercent: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextPercent)));
    onVolumeChange(clamped / 100);
  };

  const renderVolumeIcon = (sizeClass: string) => {
    if (isMuted || volumePercent === 0) {
      return <VolumeX className={`${sizeClass} text-rose-400 dawn:text-rose-600`} />;
    }
    if (volumePercent < 50) {
      return <Volume1 className={`${sizeClass} text-teal-300 dawn:text-teal-700`} />;
    }
    return <Volume2 className={`${sizeClass} text-teal-400 dawn:text-teal-700`} />;
  };

  const renderAudioDropdown = () => (
    <div
      className="absolute right-0 top-12 w-72 p-3.5 rounded-2xl bg-[#152033]/98 dawn:bg-[#fffaf0]/98 backdrop-blur-xl border border-slate-600/80 dawn:border-amber-300/80 shadow-[0_18px_45px_rgba(2,6,23,0.75)] dawn:shadow-[0_18px_45px_rgba(120,76,20,0.22)] z-50 animate-in fade-in zoom-in-95"
      role="dialog"
      aria-label="Audio Settings"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-white dawn:text-stone-900">
          {renderVolumeIcon('w-3.5 h-3.5')}
          <span>Master Volume</span>
        </div>
        <span
          className={`px-2 py-0.5 rounded-md text-xs font-black font-mono tabular-nums border ${
            effectivePercent === 0
              ? 'bg-rose-950/60 dawn:bg-rose-100 border-rose-500/40 text-rose-300 dawn:text-rose-700'
              : 'bg-teal-950/60 dawn:bg-teal-50 border-teal-400/40 text-teal-300 dawn:text-teal-800'
          }`}
        >
          {effectivePercent}%
        </span>
      </div>

      {/* Granular 1%-step Slider with -1% / +1% Nudge Controls */}
      <div className="flex items-center gap-2 mb-1.5">
        <button
          type="button"
          onClick={() => handleGranularVolumePercent(effectivePercent - 1)}
          className="p-1 rounded-lg bg-slate-900 dawn:bg-amber-50 hover:bg-slate-800 dawn:hover:bg-amber-100 border border-slate-700 dawn:border-amber-300/70 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-900 transition cursor-pointer active:scale-95"
          title="Decrease volume by 1%"
          aria-label="Decrease volume by 1%"
        >
          <Minus className="w-3 h-3" />
        </button>

        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={effectivePercent}
          onChange={(e) => handleGranularVolumePercent(parseInt(e.target.value, 10))}
          aria-label="Master Volume Percentage"
          className="volume-slider-track flex-1 cursor-pointer"
          style={{
            background: `linear-gradient(to right, ${
              effectivePercent === 0 ? '#64748b' : '#2dd4bf'
            } 0%, ${effectivePercent === 0 ? '#64748b' : '#fbbf24'} ${effectivePercent}%, ${
              isDawn ? '#e5d6be' : '#0f172a'
            } ${effectivePercent}%, ${isDawn ? '#e5d6be' : '#0f172a'} 100%)`,
          }}
        />

        <button
          type="button"
          onClick={() => handleGranularVolumePercent(effectivePercent + 1)}
          className="p-1 rounded-lg bg-slate-900 dawn:bg-amber-50 hover:bg-slate-800 dawn:hover:bg-amber-100 border border-slate-700 dawn:border-amber-300/70 text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-900 transition cursor-pointer active:scale-95"
          title="Increase volume by 1%"
          aria-label="Increase volume by 1%"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* Fine Scale Tick Labels */}
      <div className="flex items-center justify-between px-7 text-[9px] font-mono tabular-nums text-slate-500 dawn:text-stone-500 mb-3">
        <span>0%</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span>100%</span>
      </div>

      {/* Quick Precision Presets */}
      <div className="grid grid-cols-4 gap-1 mb-3">
        {[25, 50, 75, 100].map((preset) => {
          const isActive = !isMuted && volumePercent === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => handleGranularVolumePercent(preset)}
              className={`py-1 rounded-lg text-[10px] font-bold font-mono tabular-nums border transition cursor-pointer ${
                isActive
                  ? 'bg-teal-500/25 dawn:bg-amber-500/20 border-teal-400 dawn:border-amber-500 text-teal-200 dawn:text-amber-950'
                  : 'bg-slate-900/90 dawn:bg-amber-50/70 border-slate-700/80 dawn:border-amber-300/60 text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900'
              }`}
            >
              {preset}%
            </button>
          );
        })}
      </div>

      {/* Sound Effects Toggle Row */}
      <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-900/80 dawn:bg-amber-50/90 border border-slate-700/70 dawn:border-amber-300/60 mb-2.5">
        <span className="text-xs font-bold text-slate-200 dawn:text-stone-800 flex items-center gap-1.5">
          {sfxEnabled ? (
            <Zap className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
          ) : (
            <ZapOff className="w-3.5 h-3.5 text-slate-500" />
          )}
          <span>Sound Effects</span>
        </span>
        <button
          type="button"
          onClick={onToggleSfx}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
            sfxEnabled
              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 dawn:bg-emerald-100 dawn:text-emerald-800 dawn:border-emerald-400'
              : 'bg-slate-800 border-slate-600 text-slate-400 dawn:bg-stone-200 dawn:text-stone-600 dawn:border-stone-300'
          }`}
        >
          {sfxEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Ambient Background Track Preset Selector */}
      <div className="mb-3 pt-2.5 border-t border-slate-700/70 dawn:border-amber-200/90">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-slate-200 dawn:text-stone-800 flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-teal-400 dawn:text-amber-700" />
            <span>Ambient Track</span>
          </span>
          <span className="text-[10px] font-semibold text-teal-300/90 dawn:text-amber-800 truncate max-w-[125px]">
            {AMBIENT_TRACK_PRESETS.find((p) => p.id === ambientPreset)?.label || 'Auto (Realm)'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {AMBIENT_TRACK_PRESETS.map((preset) => {
            const isSelected = ambientPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  sound.playClick('soft');
                  onChangeAmbientPreset(preset.id);
                }}
                className={`text-left px-2 py-1.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-br from-teal-500/25 via-cyan-500/15 to-amber-500/20 dawn:from-amber-200/90 dawn:via-amber-100 dawn:to-orange-100 border-teal-400/80 dawn:border-amber-500 shadow-sm'
                    : 'bg-slate-900/85 dawn:bg-[#f6ecdc] border-slate-700/80 dawn:border-amber-200/90 hover:border-slate-500 dawn:hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-[11px] font-bold leading-tight truncate ${
                      isSelected
                        ? 'text-teal-100 dawn:text-amber-950'
                        : 'text-slate-200 dawn:text-stone-800'
                    }`}
                  >
                    {preset.label}
                  </span>
                  {isSelected && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-teal-300 dawn:bg-amber-600 shrink-0 animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span
                  className={`block text-[9px] leading-tight mt-0.5 truncate ${
                    isSelected
                      ? 'text-teal-200/85 dawn:text-amber-900/80'
                      : 'text-slate-400 dawn:text-stone-500'
                  }`}
                >
                  {preset.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mute Toggle & Preview Sound Action Row */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onToggleMute}
          className={`py-1.5 rounded-lg text-center text-xs font-bold border transition cursor-pointer ${
            isMuted
              ? 'bg-rose-500/20 border-rose-400/50 text-rose-200 dawn:bg-rose-100 dawn:text-rose-800 hover:bg-rose-500/30'
              : 'bg-slate-900 dawn:bg-amber-50 border-slate-700 dawn:border-amber-300/70 text-slate-200 dawn:text-stone-800 hover:bg-slate-800 dawn:hover:bg-amber-100'
          }`}
        >
          {isMuted ? 'Unmute All' : 'Mute All'}
        </button>
        <button
          type="button"
          onClick={() => sound.playTing()}
          disabled={isMuted || !sfxEnabled || volumePercent === 0}
          className="py-1.5 rounded-lg text-center text-xs font-bold bg-teal-500/15 dawn:bg-teal-600/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-200 dawn:text-teal-900 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          Test SFX
        </button>
      </div>
    </div>
  );

  useEffect(() => {
    if (prevLevelRef.current !== stats.level) {
      prevLevelRef.current = stats.level;
      setLevelPulse(true);
      const timer = window.setTimeout(() => setLevelPulse(false), 700);
      return () => window.clearTimeout(timer);
    }
  }, [stats.level]);

  useEffect(() => {
    const delta = stats.exp - prevExpRef.current;
    if (delta !== 0) {
      prevExpRef.current = stats.exp;
      setExpBurst({ delta, key: Date.now() });
      const timer = window.setTimeout(() => setExpBurst(null), 950);
      return () => window.clearTimeout(timer);
    }
  }, [stats.exp]);

  useEffect(() => {
    const delta = stats.gold - prevGoldRef.current;
    if (delta !== 0) {
      prevGoldRef.current = stats.gold;
      setGoldPulse(true);
      setGoldBurst({ delta, key: Date.now() });
      const pulseTimer = window.setTimeout(() => setGoldPulse(false), 680);
      const burstTimer = window.setTimeout(() => setGoldBurst(null), 950);
      return () => {
        window.clearTimeout(pulseTimer);
        window.clearTimeout(burstTimer);
      };
    }
  }, [stats.gold]);

  const expProgressPercent = Math.min(
    100,
    Math.max(0, ((stats.exp - currentLevelExp) / (nextExp - currentLevelExp || 1)) * 100)
  );

  const hpPercent = Math.min(100, Math.max(0, (stats.hp / stats.maxHp) * 100));

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#1C293B]/95 dawn:bg-[#fffaf0]/95 backdrop-blur-md border-b border-slate-700/80 dawn:border-amber-300/75 shadow-xl dawn:shadow-[0_6px_28px_rgba(146,96,30,0.12)] transition-colors duration-500">
        {/* DESKTOP VIEW (md and up) */}
        <div className="hidden md:flex max-w-[1440px] mx-auto px-3 lg:px-5 py-2.5 items-center justify-between gap-2.5">
          {/* Left: Avatar, Name, Level, Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0 overflow-visible">
              <TopHudPortraitArcaneHalo heroClass={profile.heroClass} />
              <div className="w-11 h-11 rounded-xl bg-slate-900 dawn:bg-amber-100 border-2 border-purple-500/70 dawn:border-amber-500/80 shadow-lg shadow-purple-950/50 dawn:shadow-amber-900/20 overflow-hidden relative z-10 group">
                <img
                  src={HERO_PORTRAITS[profile.heroClass]?.image}
                  alt={profile.name}
                  className="w-full h-full object-cover animate-idle-breathe"
                />
                <div className="absolute inset-0 animate-shimmer pointer-events-none" />
              </div>
              <div
                className={`absolute -bottom-1 -right-1 z-20 px-1.5 py-0.2 rounded-md bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-700 dawn:from-amber-600 dawn:via-orange-500 dawn:to-amber-600 border border-purple-300/90 dawn:border-amber-200 text-[10px] font-black text-white transition-transform ${
                  levelPulse ? 'animate-hud-level-burst' : 'animate-level-glow'
                }`}
              >
                Lv.{stats.level}
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm lg:text-base font-bold text-white dawn:text-stone-900 tracking-tight truncate max-w-[115px] xl:max-w-[145px]">
                  {profile.name}
                </h3>
                <span className="hidden xl:inline text-[11px] px-1.5 py-0.5 rounded bg-slate-800 dawn:bg-amber-100/90 text-slate-300 dawn:text-amber-950 font-medium border border-slate-700 dawn:border-amber-300/80 shrink-0">
                  {profile.classGroup}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-amber-300 dawn:text-amber-800 font-semibold truncate max-w-[155px]">
                <span>{titles.customTitle ? titles.customTitle : currentSystemTitle}</span>
              </div>
            </div>
          </div>

          {/* Center: HP, EXP, Gold Meters */}
          <div className="flex items-center gap-2.5 xl:gap-4 shrink-0">
            {/* HP Bar */}
            <div className="flex flex-col min-w-[82px] lg:min-w-[96px]">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1 text-rose-400 dawn:text-rose-700 font-bold">
                  <Heart className="w-3 h-3 fill-current" />
                  HP
                </span>
                <span className="font-mono text-slate-200 dawn:text-stone-800 font-semibold tabular-nums text-[11px]">
                  {stats.hp}/{stats.maxHp}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-900 dawn:bg-stone-200 overflow-hidden border border-slate-700 dawn:border-stone-300">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-300"
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
            </div>

            {/* EXP Bar */}
            <div className="relative flex flex-col min-w-[88px] lg:min-w-[106px]">
              {expBurst && expBurst.delta > 0 && (
                <CounterSparkles key={`exp-spark-${expBurst.key}`} tone="teal" />
              )}
              {expBurst && (
                <span
                  key={`exp-delta-${expBurst.key}`}
                  className="pointer-events-none absolute -top-4 right-0 z-30 text-[10px] font-black font-mono tabular-nums text-teal-300 dawn:text-teal-700 drop-shadow-[0_0_8px_rgba(45,212,191,0.9)] animate-hud-delta-float"
                >
                  {expBurst.delta > 0 ? `+${expBurst.delta} EXP` : `${expBurst.delta} EXP`}
                </span>
              )}
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1 text-teal-400 dawn:text-teal-700 font-bold">
                  <Sparkles
                    className={`w-3 h-3 transition-transform ${
                      expBurst ? 'text-teal-200 scale-125' : ''
                    }`}
                  />
                  EXP
                </span>
                <span
                  key={`exp-val-${expBurst?.key || 'idle'}`}
                  className={`font-mono font-semibold tabular-nums text-[11px] inline-block ${
                    expBurst
                      ? 'text-teal-200 dawn:text-teal-800 animate-hud-exp-bounce'
                      : 'text-slate-200 dawn:text-stone-800'
                  }`}
                >
                  {stats.exp}/{nextExp}
                </span>
              </div>
              <div
                className={`w-full h-1.5 rounded-full bg-slate-900 dawn:bg-stone-200 overflow-hidden border transition-all duration-300 ${
                  expBurst
                    ? 'border-teal-400/80 shadow-[0_0_12px_rgba(45,212,191,0.5)]'
                    : 'border-slate-700 dawn:border-stone-300'
                }`}
              >
                <div
                  className={`h-full bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-300 transition-all duration-300 ${
                    expBurst ? 'brightness-125' : ''
                  }`}
                  style={{ width: `${expProgressPercent}%` }}
                />
              </div>
            </div>

            {/* Gold Coin */}
            <div className="relative">
              {goldBurst && goldBurst.delta > 0 && (
                <CounterSparkles key={`gold-spark-${goldBurst.key}`} tone="amber" />
              )}
              {goldBurst && (
                <span
                  key={`gold-delta-${goldBurst.key}`}
                  className={`pointer-events-none absolute -top-4 right-1 z-30 text-[10px] font-black font-mono tabular-nums animate-hud-delta-float ${
                    goldBurst.delta > 0
                      ? 'text-amber-300 dawn:text-amber-700 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                      : 'text-rose-300 dawn:text-rose-700 drop-shadow-[0_0_6px_rgba(244,63,94,0.75)]'
                  }`}
                >
                  {goldBurst.delta > 0 ? `+${goldBurst.delta}G` : `${goldBurst.delta}G`}
                </span>
              )}
              <div
                className={`relative overflow-hidden flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 dawn:from-amber-100 dawn:via-yellow-50 dawn:to-amber-100 border border-amber-400/40 dawn:border-amber-400/80 text-amber-300 dawn:text-amber-900 font-bold text-xs lg:text-sm transition-transform ${
                  goldPulse
                    ? goldBurst && goldBurst.delta < 0
                      ? 'animate-hud-counter-spend'
                      : 'animate-hud-gold-burst'
                    : 'animate-gold-glow'
                }`}
              >
                <Coins className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 fill-amber-500/20 animate-coin-glint relative z-10" />
                <span
                  key={`gold-val-${goldBurst?.key || 'idle'}`}
                  className={`font-mono tabular-nums relative z-10 inline-block drop-shadow-[0_0_6px_rgba(251,191,36,0.35)] ${
                    goldBurst
                      ? goldBurst.delta > 0
                        ? 'animate-hud-gold-bounce text-amber-100 dawn:text-amber-950'
                        : 'animate-hud-counter-spend text-amber-200 dawn:text-amber-900'
                      : ''
                  }`}
                >
                  {stats.gold.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Navigation Tabs + Quick-Access Audio Strip + Mystical Theme Toggle + Utilities */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            {/* Navigation Segments */}
            <div className="flex items-center gap-0.5 p-1 bg-slate-900 dawn:bg-[#efe4d2] rounded-xl border border-slate-700/60 dawn:border-amber-300/70">
              <button
                onClick={() => {
                  sound.playClick('tab');
                  onSelectTab('map');
                }}
                className={`flex items-center gap-1 px-2 lg:px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'map'
                    ? 'bg-purple-600 dawn:bg-amber-600 text-white shadow-md'
                    : 'text-slate-400 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950 hover:bg-slate-800 dawn:hover:bg-amber-200/60'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>Map</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick('tab');
                  onSelectTab('shop');
                }}
                className={`flex items-center gap-1 px-2 lg:px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'shop'
                    ? 'bg-purple-600 dawn:bg-amber-600 text-white shadow-md'
                    : 'text-slate-400 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950 hover:bg-slate-800 dawn:hover:bg-amber-200/60'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Shop</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick('tab');
                  onSelectTab('character');
                }}
                className={`flex items-center gap-1 px-2 lg:px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'character'
                    ? 'bg-purple-600 dawn:bg-amber-600 text-white shadow-md'
                    : 'text-slate-400 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950 hover:bg-slate-800 dawn:hover:bg-amber-200/60'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Hero</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick('tab');
                  onSelectTab('leaderboard');
                }}
                className={`flex items-center gap-1 px-2 lg:px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'leaderboard'
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'text-slate-400 dawn:text-stone-700 hover:text-amber-300 dawn:hover:text-amber-900 hover:bg-slate-800 dawn:hover:bg-amber-200/60'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600" />
                <span className="hidden 2xl:inline">Leaderboard</span>
                <span className="2xl:hidden">Ranks</span>
              </button>
            </div>

            {/* Quick-Access Master Volume Slider + Direct SFX Toggle Directly in TopHUD Header */}
            <div
              className="relative flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-900/95 dawn:bg-[#f4e9d6] border border-slate-700/80 dawn:border-amber-300/80 shadow-inner"
              ref={desktopAudioRef}
            >
              {/* Master Mute Quick Button */}
              <button
                type="button"
                onClick={onToggleMute}
                className="p-1 rounded-lg hover:bg-slate-800 dawn:hover:bg-amber-200/70 transition cursor-pointer shrink-0"
                title={isMuted ? 'Unmute Master Audio' : 'Mute Master Audio'}
                aria-label={isMuted ? 'Unmute Master Audio' : 'Mute Master Audio'}
              >
                {renderVolumeIcon('w-3.5 h-3.5')}
              </button>

              {/* Inline Quick-Access Master Volume Slider */}
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={effectivePercent}
                onChange={(e) => handleGranularVolumePercent(parseInt(e.target.value, 10))}
                aria-label="Quick Master Volume"
                title={`Master Volume: ${effectivePercent}%`}
                className="hud-quick-slider w-14 lg:w-16 xl:w-20 cursor-pointer shrink-0"
                style={{
                  background: `linear-gradient(to right, ${
                    effectivePercent === 0 ? '#64748b' : '#2dd4bf'
                  } 0%, ${effectivePercent === 0 ? '#64748b' : '#fbbf24'} ${effectivePercent}%, ${
                    isDawn ? '#dccab0' : '#1e293b'
                  } ${effectivePercent}%, ${isDawn ? '#dccab0' : '#1e293b'} 100%)`,
                }}
              />

              <span className="hidden xl:inline text-[10px] font-mono font-bold tabular-nums text-slate-300 dawn:text-stone-700 w-7 text-right shrink-0">
                {effectivePercent}%
              </span>

              {/* Direct Sound Effects (SFX) Toggle Button */}
              <button
                type="button"
                onClick={onToggleSfx}
                aria-pressed={sfxEnabled}
                title={sfxEnabled ? 'Sound Effects ON (Click to mute SFX)' : 'Sound Effects OFF (Click to enable SFX)'}
                className={`flex items-center gap-1 px-1.5 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                  sfxEnabled && !isMuted
                    ? 'bg-teal-500/20 dawn:bg-amber-500/20 border-teal-400/50 dawn:border-amber-500/60 text-teal-200 dawn:text-amber-950'
                    : 'bg-slate-800/90 dawn:bg-stone-200/90 border-slate-700 dawn:border-stone-300 text-slate-400 dawn:text-stone-500'
                }`}
              >
                {sfxEnabled && !isMuted ? (
                  <Zap className="w-3 h-3 text-amber-300 dawn:text-amber-600" />
                ) : (
                  <ZapOff className="w-3 h-3 text-slate-500" />
                )}
                <span>SFX</span>
              </button>

              {/* Fine Presets Dropdown Trigger */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick('soft');
                  setShowVolumePopup((prev) => !prev);
                }}
                className={`p-1 rounded-lg transition cursor-pointer shrink-0 ${
                  showVolumePopup
                    ? 'bg-slate-800 dawn:bg-amber-200 text-teal-300 dawn:text-amber-900'
                    : 'text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900 hover:bg-slate-800 dawn:hover:bg-amber-200/70'
                }`}
                title="Fine Audio Settings & Presets"
                aria-label="Open fine audio presets"
                aria-expanded={showVolumePopup}
              >
                <SlidersHorizontal className="w-3 h-3" />
              </button>

              {showVolumePopup && renderAudioDropdown()}
            </div>

            {/* Glowing Mystical Eclipse / Dawn Theme Toggle */}
            <MysticalThemeToggle theme={themeMode} onToggle={onToggleTheme} compact />

            {/* Compact Utility Actions */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenResultReport();
                }}
                className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 dawn:from-amber-200/80 dawn:to-yellow-100/80 hover:from-amber-500/30 hover:to-yellow-500/30 border border-amber-400/50 dawn:border-amber-500/60 text-amber-200 dawn:text-amber-950 text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95 whitespace-nowrap"
                title="Print or download official Result Certificate for your teacher"
              >
                <Printer className="w-3.5 h-3.5 text-amber-300 dawn:text-amber-700" />
                <span className="hidden 2xl:inline">Result</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onExportSave();
                }}
                className="p-2 rounded-lg bg-slate-900 dawn:bg-[#f4e9d6] border border-slate-700 dawn:border-amber-300/80 text-amber-300 dawn:text-amber-800 hover:text-amber-200 hover:bg-slate-800 dawn:hover:bg-amber-200/60 transition-all cursor-pointer"
                title="Export Save File (.json)"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onSwitchProfile();
                }}
                className="p-2 rounded-lg bg-slate-900 dawn:bg-[#f4e9d6] border border-slate-700 dawn:border-amber-300/80 text-slate-400 dawn:text-stone-600 hover:text-rose-400 dawn:hover:text-rose-700 hover:bg-slate-800 dawn:hover:bg-amber-200/60 transition-all cursor-pointer"
                title="Switch Hero / Manage Profiles"
              >
                <ArrowLeftCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE VIEW (phones under 768px) */}
        <div className="md:hidden px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            {/* Hero Minimal Header */}
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-xl bg-slate-900 dawn:bg-amber-100 border border-purple-500/60 dawn:border-amber-500/70 overflow-hidden shadow relative">
                  <img
                    src={HERO_PORTRAITS[profile.heroClass]?.image}
                    alt={profile.name}
                    className="w-full h-full object-cover animate-idle-breathe"
                  />
                  <div className="absolute inset-0 animate-shimmer pointer-events-none" />
                </div>
                <div
                  className={`absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-700 dawn:from-amber-600 dawn:to-orange-500 border border-purple-300/80 text-[8px] font-black text-white ${
                    levelPulse ? 'animate-hud-level-burst' : 'animate-level-glow'
                  }`}
                >
                  {stats.level}
                </div>
              </div>

              <div className="min-w-0">
                <h3 className="text-xs font-bold text-white dawn:text-stone-900 truncate max-w-[85px]">
                  {profile.name}
                </h3>
                <span className="text-[10px] text-amber-300 dawn:text-amber-800 font-medium block truncate max-w-[85px]">
                  {titles.customTitle || currentSystemTitle}
                </span>
              </div>
            </div>

            {/* Meters: Compact HP & Gold */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 dawn:bg-rose-50 border border-red-500/30 dawn:border-rose-300 text-red-400 dawn:text-rose-700 text-xs font-bold">
                <Heart className="w-3 h-3 fill-current" />
                <span className="font-mono text-[11px] tabular-nums">
                  {stats.hp}/{stats.maxHp}
                </span>
              </div>

              <div className="relative">
                {goldBurst && goldBurst.delta > 0 && (
                  <CounterSparkles key={`m-gold-spark-${goldBurst.key}`} tone="amber" />
                )}
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 dawn:from-amber-100 dawn:to-yellow-50 border border-amber-400/40 dawn:border-amber-400 text-amber-300 dawn:text-amber-900 text-xs font-bold ${
                    goldPulse
                      ? goldBurst && goldBurst.delta < 0
                        ? 'animate-hud-counter-spend'
                        : 'animate-hud-gold-burst'
                      : 'animate-gold-glow'
                  }`}
                >
                  <Coins className="w-3 h-3 text-amber-400 dawn:text-amber-600 fill-amber-400/30 animate-coin-glint" />
                  <span
                    key={`m-gold-val-${goldBurst?.key || 'idle'}`}
                    className={`font-mono text-[11px] tabular-nums inline-block ${
                      goldBurst && goldBurst.delta > 0 ? 'animate-hud-gold-bounce' : ''
                    }`}
                  >
                    {stats.gold.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile Theme Toggle + Audio + Exit */}
            <div className="flex items-center gap-1 shrink-0">
              <MysticalThemeToggle theme={themeMode} onToggle={onToggleTheme} compact />

              <div className="relative" ref={mobileAudioRef}>
                <button
                  onClick={() => {
                    sound.playClick('soft');
                    setShowVolumePopup((prev) => !prev);
                  }}
                  className={`p-1.5 rounded-lg border transition cursor-pointer ${
                    showVolumePopup
                      ? 'bg-slate-800 dawn:bg-amber-200 border-teal-400/60 text-white dawn:text-stone-900'
                      : 'bg-slate-900 dawn:bg-[#f4e9d6] border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-700'
                  }`}
                  title="Audio & SFX Settings"
                  aria-expanded={showVolumePopup}
                >
                  {renderVolumeIcon('w-3.5 h-3.5')}
                </button>

                {showVolumePopup && renderAudioDropdown()}
              </div>

              <button
                onClick={() => {
                  sound.playClick();
                  onSwitchProfile();
                }}
                className="p-1.5 rounded-lg bg-slate-900 dawn:bg-[#f4e9d6] border border-slate-700 dawn:border-amber-300 text-slate-400 dawn:text-stone-600"
                title="Switch Hero"
              >
                <ArrowLeftCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile Quick Audio & EXP Bar Row */}
          <div className="relative mt-2 flex items-center gap-2">
            <div
              className={`flex-1 h-1.5 rounded-full bg-slate-900 dawn:bg-stone-200 overflow-hidden border transition-all ${
                expBurst
                  ? 'border-teal-400/80 shadow-[0_0_10px_rgba(45,212,191,0.5)]'
                  : 'border-slate-800 dawn:border-stone-300'
              }`}
            >
              <div
                className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${expProgressPercent}%` }}
              />
            </div>

            <button
              type="button"
              onClick={onToggleSfx}
              className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold border flex items-center gap-0.5 shrink-0 ${
                sfxEnabled && !isMuted
                  ? 'bg-teal-500/20 dawn:bg-amber-200/80 border-teal-400/50 dawn:border-amber-400 text-teal-200 dawn:text-amber-950'
                  : 'bg-slate-800 dawn:bg-stone-200 border-slate-700 dawn:border-stone-300 text-slate-400 dawn:text-stone-600'
              }`}
            >
              {sfxEnabled && !isMuted ? <Zap className="w-2.5 h-2.5" /> : <ZapOff className="w-2.5 h-2.5" />}
              <span>SFX</span>
            </button>

            <div className="relative shrink-0">
              {expBurst && expBurst.delta > 0 && (
                <CounterSparkles key={`m-exp-spark-${expBurst.key}`} tone="teal" />
              )}
              <span
                key={`m-exp-val-${expBurst?.key || 'idle'}`}
                className={`text-[10px] font-mono font-bold tabular-nums inline-block ${
                  expBurst
                    ? 'text-teal-200 dawn:text-teal-800 animate-hud-exp-bounce'
                    : 'text-teal-400/90 dawn:text-teal-700'
                }`}
              >
                {stats.exp} EXP
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION BAR (Phones only) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#1C293B]/95 dawn:bg-[#fffaf0]/95 backdrop-blur-xl border-t border-slate-700/80 dawn:border-amber-300/75 md:hidden flex items-center justify-around py-2 px-2 shadow-2xl transition-colors duration-500">
        <button
          onClick={() => {
            sound.playClick('tab');
            onSelectTab('map');
          }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'map'
              ? 'text-purple-400 dawn:text-amber-700 font-bold scale-105'
              : 'text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
          }`}
        >
          <Map className="w-5 h-5" />
          <span className="text-[10px]">Map</span>
        </button>

        <button
          onClick={() => {
            sound.playClick('tab');
            onSelectTab('shop');
          }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'shop'
              ? 'text-purple-400 dawn:text-amber-700 font-bold scale-105'
              : 'text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px]">Shop</span>
        </button>

        <button
          onClick={() => {
            sound.playClick('tab');
            onSelectTab('character');
          }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'character'
              ? 'text-purple-400 dawn:text-amber-700 font-bold scale-105'
              : 'text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px]">Hero</span>
        </button>

        <button
          onClick={() => {
            sound.playClick('tab');
            onSelectTab('leaderboard');
          }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'text-amber-400 dawn:text-amber-700 font-bold scale-105'
              : 'text-slate-400 dawn:text-stone-600 hover:text-slate-200 dawn:hover:text-stone-900'
          }`}
        >
          <Trophy className="w-5 h-5 text-amber-400 dawn:text-amber-600" />
          <span className="text-[10px]">Ranks</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            onOpenResultReport();
          }}
          className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl text-amber-400 dawn:text-amber-700 hover:text-amber-300 transition-all cursor-pointer"
          title="Print Result Certificate"
        >
          <Printer className="w-5 h-5" />
          <span className="text-[10px]">Result</span>
        </button>
      </nav>
    </>
  );
};
