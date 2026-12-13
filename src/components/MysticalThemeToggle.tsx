/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';

export type AestheticThemeMode = 'eclipse' | 'dawn';

interface MysticalThemeToggleProps {
  theme: AestheticThemeMode;
  onToggle: () => void;
  compact?: boolean;
}

/**
 * Glowing mystical Eclipse / Dawn theme switch with celestial orb physics,
 * starlight/sunbeam aura, and audio feedback.
 */
export const MysticalThemeToggle: React.FC<MysticalThemeToggleProps> = ({
  theme,
  onToggle,
  compact = false,
}) => {
  const isDawn = theme === 'dawn';

  const handleClick = () => {
    const nextMode: AestheticThemeMode = isDawn ? 'eclipse' : 'dawn';
    sound.playCardReveal(nextMode === 'dawn' ? 'light' : 'dark');
    onToggle();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDawn}
      aria-label={`Switch theme mode (current: ${isDawn ? 'Dawn' : 'Eclipse'})`}
      title={isDawn ? 'Dawn Mode Active · Switch to Eclipse' : 'Eclipse Mode Active · Switch to Dawn'}
      onClick={handleClick}
      className={`group relative inline-flex items-center rounded-full border transition-all duration-500 cursor-pointer shrink-0 whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
        compact ? 'h-8 pl-1 pr-2.5 gap-1.5' : 'h-9 pl-1.5 pr-3 gap-2'
      } ${
        isDawn
          ? 'bg-gradient-to-r from-amber-100 via-orange-100 to-amber-200 border-amber-400/90 text-amber-950 shadow-[0_0_18px_rgba(245,158,11,0.48),inset_0_1px_1px_rgba(255,255,255,0.85)] hover:shadow-[0_0_24px_rgba(245,158,11,0.68)]'
          : 'bg-gradient-to-r from-[#13112b] via-[#211545] to-[#171c3a] border-purple-400/65 text-purple-100 shadow-[0_0_18px_rgba(168,85,247,0.42),inset_0_1px_1px_rgba(216,180,254,0.22)] hover:shadow-[0_0_24px_rgba(192,132,252,0.65)]'
      }`}
    >
      {/* Subtle mystical aura pulse behind switch */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-0.5 rounded-full blur-sm transition-opacity duration-500 ${
          isDawn
            ? 'bg-gradient-to-r from-amber-400/40 via-yellow-300/35 to-orange-400/40 opacity-80 group-hover:opacity-100'
            : 'bg-gradient-to-r from-purple-500/35 via-indigo-500/30 to-fuchsia-500/35 opacity-75 group-hover:opacity-100'
        }`}
      />

      {/* Sliding Celestial Orb Track */}
      <span
        className={`relative z-10 flex items-center rounded-full p-0.5 transition-colors duration-500 ${
          compact ? 'w-11 h-6' : 'w-12 h-6'
        } ${
          isDawn
            ? 'bg-gradient-to-r from-amber-300/80 to-orange-300/80 border border-amber-500/40'
            : 'bg-slate-950/85 border border-purple-500/45'
        }`}
      >
        {/* Background Starlight / Sun Glint */}
        <Sparkles
          aria-hidden="true"
          className={`w-2.5 h-2.5 absolute transition-all duration-300 ${
            isDawn
              ? 'left-1.5 text-amber-700/75 opacity-90'
              : 'right-1.5 text-purple-300/75 opacity-90'
          }`}
        />

        {/* Animated Sun / Moon Orb */}
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className={`relative z-10 flex items-center justify-center rounded-full shadow-md ${
            compact ? 'w-5 h-5' : 'w-5 h-5'
          } ${
            isDawn
              ? 'ml-auto bg-gradient-to-br from-yellow-200 via-amber-400 to-orange-500 text-amber-950 shadow-[0_0_12px_rgba(245,158,11,0.9)]'
              : 'mr-auto bg-gradient-to-br from-indigo-300 via-purple-500 to-fuchsia-600 text-white shadow-[0_0_12px_rgba(192,132,252,0.9)]'
          }`}
        >
          {isDawn ? (
            <Sun className="w-3 h-3 fill-amber-100/70" />
          ) : (
            <Moon className="w-3 h-3 fill-purple-100/40" />
          )}
        </motion.span>
      </span>

      {/* Clear Text Mode Label (never hue-only!) */}
      <span
        className={`relative z-10 font-bold tracking-wide font-rpg ${
          compact ? 'text-[11px] hidden lg:inline' : 'text-xs'
        }`}
      >
        {isDawn ? 'Dawn' : 'Eclipse'}
      </span>
    </button>
  );
};
