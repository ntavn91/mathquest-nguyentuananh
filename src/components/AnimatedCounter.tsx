/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';

interface AnimatedCounterProps {
  target: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  highlightClass?: string;
  onFinish?: () => void;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  duration = 1000,
  prefix = '',
  suffix = '',
  className = '',
  highlightClass = '',
  onFinish,
}) => {
  const [current, setCurrent] = useState(0);
  const [isCounting, setIsCounting] = useState(target > 0);
  const startTimeRef = useRef<number | null>(null);
  const reqIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (target <= 0) {
      setCurrent(0);
      setIsCounting(false);
      return;
    }

    setIsCounting(true);
    startTimeRef.current = null;

    const step = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // easeOutCubic curve for a snappy start and smooth deceleration
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(easedProgress * target);
      setCurrent(val);

      if (progress < 1) {
        reqIdRef.current = requestAnimationFrame(step);
      } else {
        setCurrent(target);
        setIsCounting(false);
        if (onFinish) onFinish();
      }
    };

    reqIdRef.current = requestAnimationFrame(step);

    return () => {
      if (reqIdRef.current) {
        cancelAnimationFrame(reqIdRef.current);
      }
    };
  }, [target, duration, onFinish]);

  return (
    <span
      className={`inline-flex items-center tabular-nums transition-all ${className} ${
        isCounting ? highlightClass : ''
      } ${!isCounting && target > 0 ? 'animate-number-pop' : ''}`}
    >
      {prefix}
      {current.toLocaleString()}
      {suffix}
    </span>
  );
};
