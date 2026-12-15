import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { GardenerDashboardData } from '@/lib/gardener';
import * as gardenerLib from '@/lib/gardener';
import GardenerDashboard from '../../Apps/Gardener/GardenerDashboard';

const MOCK_DASHBOARD: GardenerDashboardData = {
  granularity: 'day',
  window_start: '2026-11-16T00:00:00Z',
  window_end: '2026-12-15T06:00:00Z',
  summary: {
    total_views: 1110,
    unique_sessions: 597,
    avg_engaged_seconds: 90,
    avg_scroll_pct: 70,
    bounce_rate_pct: 45.6,
    prev_views: 735,
    prev_sessions: 410,
    prev_engaged_seconds: 87,
    prev_scroll_pct: 70,
    prev_bounce_rate_pct: 48.0,
  },
  timeseries: [
    {
      bucket: '2026-12-13',
      date: '2026-12-13',
      label: 'Dec 13',
      views: 34,
      sessions: 19,
      avg_engaged_seconds: 82,
    },
    {
      bucket: '2026-12-14',
      date: '2026-12-14',
      label: 'Dec 14',
      views: 48,
      sessions: 27,
      avg_engaged_seconds: 95,
    },
  ],
  sources: [
    { category: 'Direct', sessions: 205, views: 380, share_pct: 34.3 },
    { category: 'Search', sessions: 180, views: 340, share_pct: 30.2 },
    { category: 'Social', sessions: 142, views: 265, share_pct: 23.8 },
    { category: 'Referral', sessions: 70, views: 125, share_pct: 11.7 },
  ],
  source_details: [
    {
      source_name: 'Direct',
      category: 'Direct',
      sessions: 205,
      views: 380,
      share_pct: 34.3,
    },
    {
      source_name: 'Google',
      category: 'Search',
      sessions: 132,
      views: 255,
      share_pct: 22.1,
    },
  ],
  scroll_funnel: {
    total_views: 1110,
    reached_25: 980,
    reached_50: 820,
    reached_75: 590,
    reached_100: 310,
  },
  top_pages: [
    {
      path: '/',
      views: 360,
      unique_sessions: 280,
      avg_engaged_seconds: 38,
      avg_scroll_pct: 61,
      share_pct: 32.4,
    },
    {
      path: '/writing/codex-agent-workflow-product/',
      views: 155,
      unique_sessions: 130,
      avg_engaged_seconds: 158,
      avg_scroll_pct: 79,
      share_pct: 14.0,
    },
  ],
  audience: {
    devices: [
      { label: 'Desktop', sessions: 376, share_pct: 63.0 },
      { label: 'Mobile', sessions: 191, share_pct: 32.0 },
    ],
    browsers: [
      { label: 'Chrome', sessions: 334, share_pct: 56.0 },
      { label: 'Safari', sessions: 143, share_pct: 24.0 },
    ],
    themes: [
      { label: 'light', sessions: 340, share_pct: 57.0 },
      { label: 'dark', sessions: 257, share_pct: 43.0 },
    ],
  },
  geo: [
    {
      iso_numeric: '840',
      iso_alpha2: 'US',
      country_name: 'United States',
      region: 'North America',
      weight: 0.406,
      modeled_views: 451,
    },
    {
      iso_numeric: '826',
      iso_alpha2: 'GB',
      country_name: 'United Kingdom',
      region: 'Europe',
      weight: 0.084,
      modeled_views: 93,
    },
  ],
  filters: {
    days: 30,
    path: null,
    source: null,
    focus_date: null,
  },
};

describe('GardenerDashboard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders KPIs, charts, 3D globe, and supports date/route/source drilldowns', async () => {
    const fetchSpy = vi
      .spyOn(gardenerLib, 'fetchGardenerDashboard')
      .mockResolvedValue(MOCK_DASHBOARD);

    render(<GardenerDashboard />);

    await waitFor(() => {
      expect(screen.getAllByText('1,110').length).toBeGreaterThanOrEqual(1);
    });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Gardener' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1m 30s')).toBeInTheDocument();
    expect(screen.getByText('45.6%')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: /Interactive 3D orthographic choropleth globe/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/is_seed/i)).not.toBeInTheDocument();

    // Switch window to 7d
    fireEvent.click(screen.getByRole('button', { name: '7d' }));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ days: 7, focusDate: null }),
        expect.any(AbortSignal),
      );
    });

    // Click a Top Pages route to drill down
    fireEvent.click(
      screen.getByRole('button', {
        name: '/writing/codex-agent-workflow-product/',
      }),
    );
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({
          path: '/writing/codex-agent-workflow-product/',
        }),
        expect.any(AbortSignal),
      );
    });

    // Click a Traffic Source channel to cross-filter
    fireEvent.click(screen.getByRole('button', { name: /Search/i }));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ source: 'Search' }),
        expect.any(AbortSignal),
      );
    });

    // Open Under the Hood drawer and switch tabs
    fireEvent.click(screen.getByRole('button', { name: 'Under the hood' }));
    expect(
      screen.getByRole('dialog', { name: 'Under the Hood' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'SQL & RPCs' }));
    expect(
      screen.getByText(/CREATE SCHEMA IF NOT EXISTS gardener/),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: 'Under the Hood' }),
    ).not.toBeInTheDocument();
  });
});
