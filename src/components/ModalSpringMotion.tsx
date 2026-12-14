/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { sound } from '../utils/sound';

/**
 * Shared spring-based scaling entrance physics for all game modal dialogs.
 * Tuned for a tactile, buoyant pop-in with gentle overshoot and crisp settle.
 */
export const MODAL_SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 350,
  damping: 25,
  mass: 0.85,
};

export const MODAL_BACKDROP_TRANSITION = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const POPOVER_SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
  mass: 0.7,
};

/**
 * Plays custom modal open sound on mount and modal close sound on genuine unmount.
 * Uses a brief mount-duration threshold to avoid false close sounds during React StrictMode dev double-invocation.
 */
function useModalLifecycleSfx(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const mountedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    sound.playModalOpen();

    return () => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - mountedAt > 120) {
        sound.playModalClose();
      }
    };
  }, [enabled]);
}

interface ModalBackdropProps
  extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'exit' | 'transition'> {
  children: React.ReactNode;
  /** Enables the subtle atmospheric pulsing radial aura behind the dialog (default: true). */
  atmosphericPulse?: boolean;
  /** Plays custom modal open/close sound effects automatically (default: true). */
  soundEnabled?: boolean;
}

/**
 * Animated modal backdrop that smoothly fades in behind any game dialog,
 * layers a subtle atmospheric breathing pulse aura, and triggers custom modal open/close SFX.
 * Only animates opacity on the outer container so transform-based screen-shake effects remain unaffected.
 */
export const ModalBackdrop: React.FC<ModalBackdropProps> = ({
  children,
  className = '',
  atmosphericPulse = true,
  soundEnabled = true,
  ...rest
}) => {
  const reducedMotion = useReducedMotion();
  useModalLifecycleSfx(soundEnabled);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reducedMotion ? { duration: 0.12 } : MODAL_BACKDROP_TRANSITION}
      className={className}
      {...rest}
    >
      {children}
      {atmosphericPulse && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] overflow-hidden print:hidden"
        >
          <div className="absolute -inset-8 modal-backdrop-pulse-primary" />
          <div className="absolute -inset-8 modal-backdrop-pulse-secondary" />
        </div>
      )}
    </motion.div>
  );
};

interface ModalSpringDialogProps
  extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'exit' | 'transition'> {
  children: React.ReactNode;
  /** Optional slight initial scale override (defaults to 0.88). */
  initialScale?: number;
  /** Optional vertical lift distance in px (defaults to 20). */
  initialY?: number;
}

/**
 * Spring-based scaling entrance wrapper for all modal dialog panels.
 * Respects prefers-reduced-motion automatically and guarantees crisp layering above backdrop auras.
 */
export const ModalSpringDialog: React.FC<ModalSpringDialogProps> = ({
  children,
  className = '',
  initialScale = 0.88,
  initialY = 20,
  role = 'dialog',
  'aria-modal': ariaModal = true,
  style,
  ...rest
}) => {
  const reducedMotion = useReducedMotion();
  const hasExplicitLayer = /\bz-\d+\b|\bz-\[/.test(className);
  const layeredClassName = hasExplicitLayer ? className : `relative z-10 ${className}`;

  return (
    <motion.div
      role={role}
      aria-modal={ariaModal}
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: initialScale, y: initialY }
      }
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.94, y: 10 }
      }
      transition={reducedMotion ? { duration: 0.15 } : MODAL_SPRING_TRANSITION}
      style={{ transformOrigin: 'center center', ...style }}
      className={layeredClassName}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

interface PopoverSpringDialogProps
  extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'exit' | 'transition'> {
  children: React.ReactNode;
  /** Plays custom modal open/close sound effects automatically (default: true). */
  soundEnabled?: boolean;
}

/**
 * Compact spring-based scaling entrance for floating dialog popovers (e.g. TopHUD audio dialog).
 */
export const PopoverSpringDialog: React.FC<PopoverSpringDialogProps> = ({
  children,
  className = '',
  role = 'dialog',
  soundEnabled = true,
  ...rest
}) => {
  const reducedMotion = useReducedMotion();
  useModalLifecycleSfx(soundEnabled);

  return (
    <motion.div
      role={role}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -4 }}
      transition={reducedMotion ? { duration: 0.12 } : POPOVER_SPRING_TRANSITION}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};
