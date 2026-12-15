'use client';

import { useEffect, useState } from 'react';

interface UnderTheHoodDrawerProps {
  open: boolean;
  onClose: () => void;
}

type DrawerTab = 'architecture' | 'schema' | 'sql';

const SQL_SNIPPETS = `-- 1. Private schema isolation (no direct Data API access)
CREATE SCHEMA IF NOT EXISTS gardener;
REVOKE ALL ON SCHEMA gardener FROM PUBLIC, anon, authenticated;

-- 2. Engaged time + scroll depth update (monotonic, capped)
CREATE OR REPLACE FUNCTION public.track_engagement(
  p_pageview_id uuid,
  p_engaged_seconds integer DEFAULT 0,
  p_max_scroll_pct integer DEFAULT 0
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE gardener.pageviews
  SET
    engaged_seconds = greatest(engaged_seconds, least(greatest(p_engaged_seconds, 0), 7200)),
    max_scroll_pct  = greatest(max_scroll_pct, least(greatest(p_max_scroll_pct, 0), 100)::smallint)
  WHERE id = p_pageview_id;
END;
$$;

-- 3. Aggregated dashboard query with cross-filtering & bounce rate CTE
WITH curr_pv AS (
  SELECT pv.id, pv.session_id, pv.engaged_seconds, pv.max_scroll_pct
  FROM gardener.pageviews pv
  JOIN gardener.sessions s ON s.id = pv.session_id
  WHERE pv.viewed_at >= v_start AND pv.viewed_at < v_end
    AND (v_path IS NULL OR pv.path = v_path)
    AND (v_source IS NULL OR s.source_category = v_source)
),
curr_sessions AS (
  SELECT pv.session_id, count(*) AS pv_count
  FROM gardener.pageviews pv
  WHERE pv.viewed_at >= v_start AND pv.viewed_at < v_end
    AND pv.session_id IN (SELECT DISTINCT session_id FROM curr_pv)
  GROUP BY pv.session_id
)
SELECT
  count(*) AS total_views,
  (SELECT count(*) FROM curr_sessions) AS unique_sessions,
  round(avg(engaged_seconds)) AS avg_engaged_seconds,
  round(avg(max_scroll_pct)) AS avg_scroll_pct,
  round(100.0 * count(*) FILTER (WHERE pv_count = 1) / NULLIF(count(*), 0), 1)
FROM curr_pv, curr_sessions;`;

export default function UnderTheHoodDrawer({
  open,
  onClose,
}: UnderTheHoodDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('architecture');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_SNIPPETS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="gardener-drawer-backdrop" onClick={onClose}>
      <aside
        className="gardener-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gardener-drawer-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="gardener-drawer-head">
          <div>
            <p className="gardener-drawer-kicker">Methodology &amp; SQL</p>
            <h2 id="gardener-drawer-title" className="gardener-drawer-title">
              Under the Hood
            </h2>
          </div>
          <button
            type="button"
            className="gardener-drawer-close"
            onClick={onClose}
            aria-label="Close Under the Hood drawer"
          >
            Close
          </button>
        </header>

        <div className="gardener-drawer-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'architecture'}
            className={`gardener-drawer-tab ${
              activeTab === 'architecture' ? 'gardener-drawer-tab--active' : ''
            }`}
            onClick={() => setActiveTab('architecture')}
          >
            Collection
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'schema'}
            className={`gardener-drawer-tab ${
              activeTab === 'schema' ? 'gardener-drawer-tab--active' : ''
            }`}
            onClick={() => setActiveTab('schema')}
          >
            Schema &amp; Privacy
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sql'}
            className={`gardener-drawer-tab ${
              activeTab === 'sql' ? 'gardener-drawer-tab--active' : ''
            }`}
            onClick={() => setActiveTab('sql')}
          >
            SQL &amp; RPCs
          </button>
        </div>

        <div className="gardener-drawer-body">
          {activeTab === 'architecture' && (
            <div className="gardener-drawer-section">
              <h3>1. Active Engaged Time</h3>
              <p>
                Naive time-on-page subtracts <code>unload - load</code>, which
                inflates averages when visitors leave a tab open in the
                background. Gardener accumulates elapsed milliseconds only while{' '}
                <code>document.visibilityState === &apos;visible&apos;</code>{' '}
                and flushes updates on <code>visibilitychange</code>,{' '}
                <code>pagehide</code>, and client-side route transitions using{' '}
                <code>fetch(..., &#123; keepalive: true &#125;)</code>.
              </p>

              <h3>2. Scroll Depth Milestones</h3>
              <p>
                Scroll progress is sampled via{' '}
                <code>requestAnimationFrame</code> on passive scroll listeners
                and converted to <code>GREATEST(max_scroll_pct, new)</code> in
                Postgres, so milestone funnels (25%, 50%, 75%, 95%+) remain
                monotonic even across multiple flushes.
              </p>

              <h3>3. Deterministic Attribution</h3>
              <p>
                Inbound referrers and <code>utm_*</code> parameters are
                classified server-side in SQL into <code>Direct</code>,{' '}
                <code>Search</code>, <code>Social</code>, and{' '}
                <code>Referral</code> channels on the first hit of each session,
                ignoring self-referrals.
              </p>

              <h3>4. Modeled Choropleth Geography</h3>
              <p>
                Because the static GitHub Pages tracker stores zero IP addresses
                and performs no third-party GeoIP calls, the 3D orthographic
                globe renders a modeled country distribution weighted in
                Postgres rather than tracking user locations.
              </p>
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="gardener-drawer-section">
              <h3>Cookie-less Privacy Guardrails</h3>
              <ul>
                <li>
                  <strong>Zero cookies &amp; zero PII:</strong> Ephemeral
                  session UUIDs live strictly in <code>sessionStorage</code> and
                  clear when the tab closes.
                </li>
                <li>
                  <strong>Respects browser signals:</strong> Tracking halts
                  automatically when <code>Do Not Track</code> or{' '}
                  <code>Global Privacy Control</code> is enabled, or on
                  localhost/bot user agents.
                </li>
                <li>
                  <strong>Private raw tables:</strong> Tables live in an
                  unexposed <code>gardener</code> schema with Row-Level Security
                  enabled and zero direct PostgREST access.
                </li>
              </ul>

              <h3>Data Model</h3>
              <ul>
                <li>
                  <code>gardener.sessions</code> — First-touch channel
                  attribution, coarse device/OS/browser family, and theme
                  preference (<code>light</code> / <code>dark</code>).
                </li>
                <li>
                  <code>gardener.pageviews</code> — Normalized route path,
                  timestamp, clamped <code>engaged_seconds</code> (0–7200), and{' '}
                  <code>max_scroll_pct</code> (0–100).
                </li>
                <li>
                  <code>gardener.geo_distribution</code> — ISO 3166-1 numeric
                  country weights backing the 3D orthographic choropleth.
                </li>
              </ul>
            </div>
          )}

          {activeTab === 'sql' && (
            <div className="gardener-drawer-section">
              <div className="gardener-sql-head">
                <p>
                  Public clients only invoke three validated{' '}
                  <code>SECURITY DEFINER</code> RPCs with pinned{' '}
                  <code>search_path</code>: <code>track_pageview</code>,{' '}
                  <code>track_engagement</code>, and{' '}
                  <code>get_gardener_dashboard</code>.
                </p>
                <button
                  type="button"
                  className="gardener-inline-btn"
                  onClick={handleCopySql}
                >
                  {copied ? 'Copied' : 'Copy SQL'}
                </button>
              </div>
              <pre className="gardener-sql-block">
                <code>{SQL_SNIPPETS}</code>
              </pre>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
