'use client';

import { useEffect, useState } from 'react';

import type {
  DateWindowOption,
  GardenerDashboardData,
  GardenerFilters,
  TrafficCategory,
} from '@/lib/gardener';
import { fetchGardenerDashboard } from '@/lib/gardener';
import AudienceBreakdown from './AudienceBreakdown';
import GardenerGlobe from './GardenerGlobe';
import KpiStrip from './KpiStrip';
import ScrollDepthFunnel from './ScrollDepthFunnel';
import TimeseriesChart from './TimeseriesChart';
import TopPagesTable from './TopPagesTable';
import TrafficSourcesChart from './TrafficSourcesChart';
import UnderTheHoodDrawer from './UnderTheHoodDrawer';

const DATE_WINDOWS: { value: DateWindowOption; label: string }[] = [
  { value: 1, label: '24h' },
  { value: 7, label: '7d' },
  { value: 30, label: '30d' },
  { value: 0, label: 'All' },
];

const INITIAL_FILTERS: GardenerFilters = {
  days: 30,
  path: null,
  source: null,
  focusDate: null,
};

export default function GardenerDashboard() {
  const [filters, setFilters] = useState<GardenerFilters>(INITIAL_FILTERS);
  const [data, setData] = useState<GardenerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchGardenerDashboard(filters, controller.signal)
      .then((payload) => {
        setData(payload);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load analytics telemetry.',
        );
        setLoading(false);
      });

    return () => controller.abort();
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
          <div className="gardener-title-row">
            <h1 className="page-title">Gardener</h1>
            <span className="gardener-live-badge">
              <span className="gardener-live-dot" aria-hidden="true" />
              First-party telemetry
            </span>
          </div>
          <p className="page-subtitle">
            Privacy-first web analytics for gardenofadam.com—tracking engaged
            time, scroll-depth retention, attribution, and interactive
            drilldowns.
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

          <button
            type="button"
            className="gardener-hood-btn"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            Under the hood
          </button>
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
          <KpiStrip summary={data.summary} />

          <TimeseriesChart
            points={data.timeseries}
            granularity={data.granularity}
            focusDate={filters.focusDate}
            onSelectDate={(date) => setFocusDate(date)}
            onClearDate={() => setFocusDate(null)}
          />

          <div className="gardener-two-col">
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
          </div>

          <div className="gardener-two-col gardener-two-col--asym">
            <TopPagesTable
              pages={data.top_pages}
              selectedPath={filters.path}
              onSelectPath={setPath}
            />
            <GardenerGlobe geo={data.geo} />
          </div>

          <AudienceBreakdown audience={data.audience} />
        </div>
      ) : null}

      <UnderTheHoodDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </section>
  );
}
