'use client';

import { useEffect, useState } from 'react';

import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';
import type { GardenerSummary } from '@/lib/gardener';
import { formatDuration } from '@/lib/gardener';

interface KpiStripProps {
  summary: GardenerSummary;
  viewsBumpToken?: number;
}

interface KpiCardConfig {
  id: string;
  label: string;
  value: string;
  deltaText: string | null;
  deltaTone: 'positive' | 'negative' | 'neutral';
}

function formatDelta(
  current: number,
  previous: number | null,
  options?: { invertGood?: boolean; unit?: 'pct-pts' | 'pct' },
): { text: string | null; tone: 'positive' | 'negative' | 'neutral' } {
  if (previous === null || previous === undefined) {
    return { text: null, tone: 'neutral' };
  }
  if (previous === 0) {
    if (current === 0) return { text: '0% vs prior', tone: 'neutral' };
    return { text: 'New vs prior', tone: 'positive' };
  }

  const isPts = options?.unit === 'pct-pts';
  const diff = isPts
    ? Number((current - previous).toFixed(1))
    : Math.round(((current - previous) / previous) * 100);

  if (diff === 0) {
    return { text: '0% vs prior', tone: 'neutral' };
  }

  const sign = diff > 0 ? '+' : '';
  const suffix = isPts ? ' pts' : '%';
  const isGood = options?.invertGood ? diff < 0 : diff > 0;

  return {
    text: `${sign}${diff}${suffix} vs prior`,
    tone: isGood ? 'positive' : 'negative',
  };
}

export default function KpiStrip({
  summary,
  viewsBumpToken = 0,
}: KpiStripProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayedViews, setDisplayedViews] = useState(summary.total_views);
  const [showBump, setShowBump] = useState(false);

  useEffect(() => {
    if (viewsBumpToken <= 0 || summary.total_views <= 0) {
      setDisplayedViews(summary.total_views);
      return;
    }

    if (prefersReducedMotion) {
      setDisplayedViews(summary.total_views);
      setShowBump(true);
      const timer = window.setTimeout(() => setShowBump(false), 1800);
      return () => window.clearTimeout(timer);
    }

    setDisplayedViews(Math.max(0, summary.total_views - 1));
    setShowBump(false);

    const tickTimer = window.setTimeout(() => {
      setDisplayedViews(summary.total_views);
      setShowBump(true);
    }, 360);

    const hideTimer = window.setTimeout(() => {
      setShowBump(false);
    }, 2200);

    return () => {
      window.clearTimeout(tickTimer);
      window.clearTimeout(hideTimer);
    };
  }, [summary.total_views, viewsBumpToken, prefersReducedMotion]);

  const viewsDelta = formatDelta(summary.total_views, summary.prev_views);
  const sessionsDelta = formatDelta(
    summary.unique_sessions,
    summary.prev_sessions,
  );
  const engagedDelta = formatDelta(
    summary.avg_engaged_seconds,
    summary.prev_engaged_seconds,
  );
  const scrollDelta = formatDelta(
    summary.avg_scroll_pct,
    summary.prev_scroll_pct,
    { unit: 'pct-pts' },
  );
  const bounceDelta = formatDelta(
    summary.bounce_rate_pct,
    summary.prev_bounce_rate_pct,
    { invertGood: true, unit: 'pct-pts' },
  );

  const cards: KpiCardConfig[] = [
    {
      id: 'views',
      label: 'Pageviews',
      value: displayedViews.toLocaleString('en-US'),
      deltaText: viewsDelta.text,
      deltaTone: viewsDelta.tone,
    },
    {
      id: 'sessions',
      label: 'Unique sessions',
      value: summary.unique_sessions.toLocaleString('en-US'),
      deltaText: sessionsDelta.text,
      deltaTone: sessionsDelta.tone,
    },
    {
      id: 'engaged',
      label: 'Avg. engaged time',
      value: formatDuration(summary.avg_engaged_seconds),
      deltaText: engagedDelta.text,
      deltaTone: engagedDelta.tone,
    },
    {
      id: 'scroll',
      label: 'Avg. scroll depth',
      value: `${summary.avg_scroll_pct}%`,
      deltaText: scrollDelta.text,
      deltaTone: scrollDelta.tone,
    },
    {
      id: 'bounce',
      label: 'Bounce rate',
      value: `${summary.bounce_rate_pct.toFixed(1)}%`,
      deltaText: bounceDelta.text,
      deltaTone: bounceDelta.tone,
    },
  ];

  return (
    <div className="gardener-kpi-grid" role="region" aria-label="Key metrics">
      {cards.map((card) => (
        <div key={card.id} className="gardener-kpi-card">
          <span className="gardener-kpi-label">{card.label}</span>
          <div className="gardener-kpi-value-row">
            <span
              className={`gardener-kpi-value ${
                card.id === 'views' && showBump
                  ? 'gardener-kpi-value--bumped'
                  : ''
              }`}
            >
              {card.value}
            </span>
            {card.id === 'views' && showBump && (
              <span className="gardener-kpi-bump" aria-live="polite">
                +1
              </span>
            )}
          </div>
          {card.deltaText ? (
            <span
              className={`gardener-kpi-delta gardener-kpi-delta--${card.deltaTone}`}
            >
              {card.deltaText}
            </span>
          ) : (
            <span className="gardener-kpi-delta gardener-kpi-delta--neutral">
              Full window
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
