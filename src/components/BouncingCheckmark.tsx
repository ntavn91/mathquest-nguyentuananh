/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface BouncingCheckmarkProps {
  /** Visual size preset */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Emphasized celebratory burst with expanding ring & sparkles when freshly completed/claimed */
  burst?: boolean;
  /** Color styling preset */
  variant?: 'emerald' | 'gold';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', { box: string; svg: string; spark: string }> = {
  xs: { box: 'w-4 h-4', svg: 'w-2.5 h-2.5', spark: 'w-1 h-1' },
  sm: { box: 'w-5 h-5', svg: 'w-3 h-3', spark: 'w-1 h-1' },
  md: { box: 'w-6 h-6', svg: 'w-3.5 h-3.5', spark: 'w-1.5 h-1.5' },
  lg: { box: 'w-8 h-8', svg: 'w-5 h-5', spark: 'w-1.5 h-1.5' },
};

const SPARK_OFFSETS = [
  { x: -13, y: -11 },
  { x: 13, y: -11 },
  { x: -12, y: 12 },
  { x: 12, y: 12 },
];

export const BouncingCheckmark: React.FC<BouncingCheckmarkProps> = ({
  size = 'sm',
  burst = false,
  variant = 'emerald',
  className = '',
}) => {
  const reducedMotion = useReducedMotion();
  const dims = SIZE_CLASSES[size];

  const badgeStyle =
    variant === 'gold'
      ? 'bg-gradient-to-br from-emerald-400 via-teal-400 to-amber-300 text-slate-950 border border-amber-200/90 shadow-[0_0_14px_rgba(52,211,153,0.55)]'
      : 'bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 border border-emerald-200/80 shadow-[0_0_12px_rgba(16,185,129,0.5)]';

  const ringColor =
    variant === 'gold'
      ? 'border-amber-300/90 dawn:border-amber-500'
      : 'border-emerald-400/90 dawn:border-emerald-500';

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {/* Expanding celebratory ripple ring */}
      {burst && !reducedMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.65, opacity: 0.9 }}
          animate={{ scale: 2.05, opacity: 0 }}
          transition={{ duration: 0.62, ease: 'easeOut' }}
          className={`pointer-events-none absolute inset-0 rounded-full border-2 ${ringColor}`}
        />
      )}

      {/* Subtle corner sparkles on fresh claim/completion */}
      {burst &&
        !reducedMotion &&
        SPARK_OFFSETS.map((pos, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{
              x: pos.x,
              y: pos.y,
              scale: [0, 1.15, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 0.56,
              delay: 0.08 + idx * 0.03,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`pointer-events-none absolute rounded-full ${dims.spark} ${
              idx % 2 === 0
                ? 'bg-emerald-300 dawn:bg-emerald-500'
                : 'bg-amber-300 dawn:bg-amber-500'
            }`}
          />
        ))}

      {/* Bouncing Circular Checkmark Medallion */}
      <motion.span
        initial={reducedMotion ? { opacity: 0 } : { scale: 0, rotate: -22, opacity: 0 }}
        animate={
          reducedMotion
            ? { opacity: 1 }
            : {
                scale: burst ? [0, 1.32, 0.88, 1.08, 1] : [0, 1.2, 0.94, 1],
                rotate: burst ? [-24, 9, -4, 0] : [-14, 4, 0],
                opacity: 1,
              }
        }
        transition={
          reducedMotion
            ? { duration: 0.16 }
            : {
                duration: burst ? 0.64 : 0.46,
                times: burst ? [0, 0.42, 0.66, 0.85, 1] : [0, 0.55, 0.8, 1],
                ease: [0.22, 1, 0.36, 1],
              }
        }
        className={`relative z-10 inline-flex items-center justify-center rounded-full ${dims.box} ${badgeStyle}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={dims.svg}
          aria-hidden="true"
        >
          <motion.path
            d="M5 13l4.2 4.2L19 7.5"
            initial={reducedMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : {
                    duration: 0.32,
                    delay: burst ? 0.14 : 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          />
        </svg>
      </motion.span>
    </span>
  );
};
