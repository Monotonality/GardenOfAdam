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
      views: 368,
      unique_sessions: 297,
      avg_engaged_seconds: 38,
      avg_scroll_pct: 62,
      share_pct: 33.2,
    },
    {
      path: '/resume/',
      views: 219,
      unique_sessions: 187,
      avg_engaged_seconds: 106,
      avg_scroll_pct: 78,
      share_pct: 19.7,
    },
    {
      path: '/about/',
      views: 187,
      unique_sessions: 165,
      avg_engaged_seconds: 77,
      avg_scroll_pct: 80,
      share_pct: 16.8,
    },
    {
      path: '/writing/',
      views: 42,
      unique_sessions: 35,
      avg_engaged_seconds: 40,
      avg_scroll_pct: 55,
      share_pct: 3.8,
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
      screen.getByRole('heading', {
        level: 1,
        name: "I understand how to build data systems, and here's some proof.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/First-party telemetry/i),
    ).not.toBeInTheDocument();
    expect(screen.getByText('1m 30s')).toBeInTheDocument();
    expect(screen.getByText('45.6%')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: /Interactive 3D orthographic choropleth globe/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/is_seed/i)).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ days: 0, focusDate: null }),
      expect.any(AbortSignal),
    );
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.queryByRole('button', { name: 'Under the hood' }),
    ).not.toBeInTheDocument();

    // Switch window to 7d
    fireEvent.click(screen.getByRole('button', { name: '7d' }));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ days: 7, focusDate: null }),
        expect.any(AbortSignal),
      );
    });

    // Top Pages caps display at top 3 routes (Home, Resume, About)
    expect(
      screen.getByRole('button', { name: 'Home (/)' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Resume (/resume/)' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'About (/about/)' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Writing/i }),
    ).not.toBeInTheDocument();

    // Click a Top Pages route to drill down
    fireEvent.click(screen.getByRole('button', { name: 'Resume (/resume/)' }));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({
          path: '/resume/',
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
  });

  it('animates the +1 pageview increment when a new pageview is recorded', async () => {
    vi.spyOn(gardenerLib, 'fetchGardenerDashboard').mockResolvedValue(
      MOCK_DASHBOARD,
    );
    gardenerLib.markPageviewRecorded();

    render(<GardenerDashboard />);

    await waitFor(() => {
      expect(screen.getByText('1,109')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText('+1')).toBeInTheDocument();
      expect(screen.getAllByText('1,110').length).toBeGreaterThanOrEqual(1);
    });
  });
});
