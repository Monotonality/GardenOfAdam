'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import GardenerGlobe from '@/components/Apps/Gardener/GardenerGlobe';
import { usePageviewBump } from '@/hooks/usePageviewBump';
import type { GardenerDashboardData } from '@/lib/gardener';
import {
  awaitPendingPageview,
  consumeRecentPageviewSignal,
  fetchGardenerDashboard,
  GARDENER_PAGEVIEW_EVENT,
} from '@/lib/gardener';

const PREVIEW_FILTERS = {
  days: 0 as const,
  path: null,
  source: null,
  focusDate: null,
};

export default function HomeGardenerPreview() {
  const [data, setData] = useState<GardenerDashboardData | null>(null);
  const [bumpToken, setBumpToken] = useState(0);

  useEffect(() => {
    let activeController: AbortController | null = null;
    let cancelled = false;

    const loadPreview = async () => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;

      try {
        await awaitPendingPageview();
        if (cancelled) return;
        const payload = await fetchGardenerDashboard(
          PREVIEW_FILTERS,
          controller.signal,
        );
        if (cancelled) return;
        setData(payload);
        if (consumeRecentPageviewSignal()) {
          setBumpToken((token) => token + 1);
        }
      } catch {
        // Keep homepage resilient if analytics endpoint is unreachable
      }
    };

    void loadPreview();

    const handleRecorded = () => {
      void loadPreview();
    };
    window.addEventListener(GARDENER_PAGEVIEW_EVENT, handleRecorded);

    return () => {
      cancelled = true;
      activeController?.abort();
      window.removeEventListener(GARDENER_PAGEVIEW_EVENT, handleRecorded);
    };
  }, []);

  const { displayedViews, showBump } = usePageviewBump(
    data ? data.summary.total_views : null,
    bumpToken,
  );

  const pageviewsText =
    displayedViews !== null ? displayedViews.toLocaleString('en-US') : '—';
  const sessionsText = data
    ? data.summary.unique_sessions.toLocaleString('en-US')
    : '—';
  const scrollText = data ? `${data.summary.avg_scroll_pct}%` : '—';

  return (
    <section className="home-gardener" aria-labelledby="home-gardener-title">
      <div className="home-section-header">
        <div>
          <span className="home-section-kicker">Live telemetry</span>
          <h2 id="home-gardener-title">Garden Analytics</h2>
        </div>
        <Link href="/apps/gardener/" className="home-section-link">
          Open Gardener
        </Link>
      </div>

      <div className="home-gardener-kpis">
        <div className="home-gardener-kpi">
          <span className="home-gardener-kpi-label">Pageviews</span>
          <div className="gardener-kpi-value-row">
            <span
              className={`home-gardener-kpi-val ${
                showBump ? 'gardener-kpi-value--bumped' : ''
              }`}
            >
              {pageviewsText}
            </span>
            {showBump && (
              <span className="gardener-kpi-bump" aria-live="polite">
                +1
              </span>
            )}
          </div>
        </div>

        <div className="home-gardener-kpi">
          <span className="home-gardener-kpi-label">Unique sessions</span>
          <span className="home-gardener-kpi-val">{sessionsText}</span>
        </div>

        <div className="home-gardener-kpi">
          <span className="home-gardener-kpi-label">Avg. scroll depth</span>
          <span className="home-gardener-kpi-val">{scrollText}</span>
        </div>
      </div>

      <div className="home-gardener-globe-wrap">
        <GardenerGlobe geo={data?.geo ?? []} compact />
      </div>
    </section>
  );
}
