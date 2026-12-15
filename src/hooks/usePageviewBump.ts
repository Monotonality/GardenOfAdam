'use client';

import { useEffect, useState } from 'react';

import usePrefersReducedMotion from './usePrefersReducedMotion';

export function usePageviewBump(
  totalViews: number | null,
  bumpToken: number,
): { displayedViews: number | null; showBump: boolean } {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayedViews, setDisplayedViews] = useState<number | null>(
    totalViews,
  );
  const [showBump, setShowBump] = useState(false);

  useEffect(() => {
    if (totalViews === null) {
      setDisplayedViews(null);
      return;
    }

    if (bumpToken <= 0 || totalViews <= 0) {
      setDisplayedViews(totalViews);
      return;
    }

    if (prefersReducedMotion) {
      setDisplayedViews(totalViews);
      setShowBump(true);
      const timer = window.setTimeout(() => setShowBump(false), 1800);
      return () => window.clearTimeout(timer);
    }

    setDisplayedViews(Math.max(0, totalViews - 1));
    setShowBump(false);

    const tickTimer = window.setTimeout(() => {
      setDisplayedViews(totalViews);
      setShowBump(true);
    }, 360);

    const hideTimer = window.setTimeout(() => {
      setShowBump(false);
    }, 2200);

    return () => {
      window.clearTimeout(tickTimer);
      window.clearTimeout(hideTimer);
    };
  }, [totalViews, bumpToken, prefersReducedMotion]);

  return { displayedViews, showBump };
}
