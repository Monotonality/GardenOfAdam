import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { GardenerDashboardData } from '@/lib/gardener';
import * as gardenerLib from '@/lib/gardener';
import HomeGardenerPreview from '../../Home/HomeGardenerPreview';

const MOCK_PREVIEW: GardenerDashboardData = {
  granularity: 'day',
  window_start: '2026-10-15T00:00:00Z',
  window_end: '2026-12-15T06:00:00Z',
  summary: {
    total_views: 1901,
    unique_sessions: 1039,
    avg_engaged_seconds: 88,
    avg_scroll_pct: 71,
    bounce_rate_pct: 46.5,
    prev_views: null,
    prev_sessions: null,
    prev_engaged_seconds: null,
    prev_scroll_pct: null,
    prev_bounce_rate_pct: null,
  },
  timeseries: [],
  sources: [],
  source_details: [],
  scroll_funnel: {
    total_views: 1901,
    reached_25: 1700,
    reached_50: 1400,
    reached_75: 1050,
    reached_100: 540,
  },
  top_pages: [],
  audience: { devices: [], browsers: [], themes: [] },
  geo: [
    {
      iso_numeric: '840',
      iso_alpha2: 'US',
      country_name: 'United States',
      region: 'North America',
      weight: 0.406,
      modeled_views: 772,
    },
  ],
  filters: { days: 0, path: null, source: null, focus_date: null },
};

describe('HomeGardenerPreview', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders pageviews, unique sessions, avg scroll depth, and the choropleth globe', async () => {
    vi.spyOn(gardenerLib, 'fetchGardenerDashboard').mockResolvedValue(
      MOCK_PREVIEW,
    );

    render(<HomeGardenerPreview />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Garden Analytics' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Gardener' })).toHaveAttribute(
      'href',
      '/apps/gardener',
    );

    await waitFor(() => {
      expect(screen.getByText('1,901')).toBeInTheDocument();
    });

    expect(screen.getByText('1,039')).toBeInTheDocument();
    expect(screen.getByText('71%')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: /Interactive 3D orthographic choropleth globe/i,
      }),
    ).toBeInTheDocument();
  });

  it('animates the +1 increment on homepage preview when a pageview is recorded', async () => {
    vi.spyOn(gardenerLib, 'fetchGardenerDashboard').mockResolvedValue(
      MOCK_PREVIEW,
    );
    gardenerLib.markPageviewRecorded();

    render(<HomeGardenerPreview />);

    await waitFor(() => {
      expect(screen.getByText('1,900')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText('+1')).toBeInTheDocument();
      expect(screen.getByText('1,901')).toBeInTheDocument();
    });
  });
});
