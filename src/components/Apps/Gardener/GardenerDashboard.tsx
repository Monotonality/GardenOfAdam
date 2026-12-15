'use client';

import { useEffect, useState } from 'react';

import type {
  DateWindowOption,
  GardenerDashboardData,
  GardenerFilters,
  TrafficCategory,
} from '@/lib/gardener';
import {
  awaitPendingPageview,
  consumeRecentPageviewSignal,
  fetchGardenerDashboard,
  GARDENER_PAGEVIEW_EVENT,
} from '@/lib/gardener';
import AudienceBreakdown from './AudienceBreakdown';
import GardenerGlobe from './GardenerGlobe';
import KpiStrip from './KpiStrip';
import ScrollDepthFunnel from './ScrollDepthFunnel';
import TimeseriesChart from './TimeseriesChart';
import TopPagesTable from './TopPagesTable';
import TrafficSourcesChart from './TrafficSourcesChart';

const DATE_WINDOWS: { value: DateWindowOption; label: string }[] = [
  { value: 1, label: '24h' },
  { value: 7, label: '7d' },
  { value: 30, label: '30d' },
  { value: 0, label: 'All' },
];

const INITIAL_FILTERS: GardenerFilters = {
  days: 0,
  path: null,
  source: null,
  focusDate: null,
};

export default function GardenerDashboard() {
  const [filters, setFilters] = useState<GardenerFilters>(INITIAL_FILTERS);
  const [data, setData] = useState<GardenerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewsBumpToken, setViewsBumpToken] = useState(0);

  useEffect(() => {
    let activeController: AbortController | null = null;
    let cancelled = false;

    const loadDashboard = async (silent: boolean) => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;

      if (!silent) {
        setLoading(true);
        setError(null);
      }

      try {
        await awaitPendingPageview();
        if (cancelled) return;
        const payload = await fetchGardenerDashboard(
          filters,
          controller.signal,
        );
        if (cancelled) return;
        setData(payload);
        setLoading(false);
        if (consumeRecentPageviewSignal()) {
          setViewsBumpToken((token) => token + 1);
        }
      } catch (err: unknown) {
        if (
          cancelled ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load analytics telemetry.',
        );
        setLoading(false);
      }
    };

    void loadDashboard(false);

    const handlePageviewRecorded = () => {
      void loadDashboard(true);
    };
    window.addEventListener(GARDENER_PAGEVIEW_EVENT, handlePageviewRecorded);

    return () => {
      cancelled = true;
      activeController?.abort();
      window.removeEventListener(
        GARDENER_PAGEVIEW_EVENT,
        handlePageviewRecorded,
      );
    };
  }, [filters]);

  const hasDrilldown =
    filters.path !== null ||
    filters.source !== null ||
    filters.focusDate !== null;

  const setWindow = (days: DateWindowOption) => {
    setFilters((prev) => ({ ...prev, days, focusDate: null }));
  };

  const setPath = (path: string | null) => {
    setFilters((prev) => ({ ...prev, path }));
  };

  const setSource = (source: TrafficCategory | null) => {
    setFilters((prev) => ({ ...prev, source }));
  };

  const setFocusDate = (focusDate: string | null) => {
    setFilters((prev) => ({ ...prev, focusDate }));
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <section className="gardener-page">
      <header className="gardener-header">
        <div className="gardener-header-copy">
          <p className="gardener-app-kicker">Gardener</p>
          <h1 className="page-title gardener-headline">
            I understand how to build data systems, and here&apos;s some proof.
          </h1>
          <p className="page-subtitle">
            Engaged time, scroll-depth retention, referrer attribution, and
            interactive drilldowns for gardenofadam.com.
          </p>
        </div>

        <div className="gardener-header-actions">
          <div
            className="gardener-window-group"
            role="group"
            aria-label="Date range"
          >
            {DATE_WINDOWS.map((opt) => {
              const isActive =
                filters.focusDate === null && filters.days === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={isActive}
                  className={`gardener-window-btn ${
                    isActive ? 'gardener-window-btn--active' : ''
                  }`}
                  onClick={() => setWindow(opt.value)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {hasDrilldown && (
        <div
          className="gardener-filter-bar"
          role="region"
          aria-label="Active drilldown filters"
        >
          <span className="gardener-filter-label">Active filters:</span>
          {filters.focusDate && (
            <button
              type="button"
              className="gardener-filter-chip"
              onClick={() => setFocusDate(null)}
            >
              Date: {filters.focusDate} ×
            </button>
          )}
          {filters.path && (
            <button
              type="button"
              className="gardener-filter-chip"
              onClick={() => setPath(null)}
            >
              Route: {filters.path} ×
            </button>
          )}
          {filters.source && (
            <button
              type="button"
              className="gardener-filter-chip"
              onClick={() => setSource(null)}
            >
              Channel: {filters.source} ×
            </button>
          )}
          <button
            type="button"
            className="gardener-inline-btn"
            onClick={resetFilters}
          >
            Reset all
          </button>
        </div>
      )}

      {error && (
        <div className="gardener-error-box" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="gardener-inline-btn"
            onClick={() => setFilters((prev) => ({ ...prev }))}
          >
            Retry
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="gardener-loading" aria-live="polite">
          <div className="gardener-skeleton-kpi" />
          <div className="gardener-skeleton-panel" />
        </div>
      ) : data ? (
        <div
          className={`gardener-body ${loading ? 'gardener-body--refreshing' : ''}`}
        >
          <KpiStrip summary={data.summary} viewsBumpToken={viewsBumpToken} />

          <div className="gardener-row-primary">
            <TimeseriesChart
              points={data.timeseries}
              granularity={data.granularity}
              focusDate={filters.focusDate}
              onSelectDate={(date) => setFocusDate(date)}
              onClearDate={() => setFocusDate(null)}
            />
            <TopPagesTable
              pages={data.top_pages}
              selectedPath={filters.path}
              onSelectPath={setPath}
            />
          </div>

          <div className="gardener-row-analytics">
            <TrafficSourcesChart
              sources={data.sources}
              sourceDetails={data.source_details}
              selectedSource={filters.source}
              onSelectSource={setSource}
            />
            <ScrollDepthFunnel
              funnel={data.scroll_funnel}
              activePath={filters.path}
            />
            <GardenerGlobe geo={data.geo} />
          </div>

          <AudienceBreakdown audience={data.audience} />
        </div>
      ) : null}
    </section>
  );
}
