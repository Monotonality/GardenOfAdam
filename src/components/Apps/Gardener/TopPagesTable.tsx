import type { GardenerTopPage } from '@/lib/gardener';
import { formatDuration } from '@/lib/gardener';

interface TopPagesTableProps {
  pages: GardenerTopPage[];
  selectedPath: string | null;
  onSelectPath: (path: string | null) => void;
}

const TOP_PAGE_LIMIT = 3;

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Home',
  '/about/': 'About',
  '/resume/': 'Resume',
  '/writing/': 'Writing',
  '/gallery/': 'Gallery',
  '/apps/': 'Apps',
  '/apps/gardener/': 'Gardener',
  '/stats/': 'Stats',
  '/projects/': 'Projects',
  '/research/': 'Research',
  '/contact/': 'Contact',
};

function labelForRoute(path: string): string {
  if (ROUTE_TITLES[path]) return ROUTE_TITLES[path];
  const segment =
    path
      .replace(/^\/|\/$/g, '')
      .split('/')
      .pop() || 'Page';
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function TopPagesTable({
  pages,
  selectedPath,
  onSelectPath,
}: TopPagesTableProps) {
  const topPages = pages.slice(0, TOP_PAGE_LIMIT);

  return (
    <section
      className="gardener-panel gardener-panel--top-pages"
      aria-labelledby="gardener-pages-heading"
    >
      <div className="gardener-panel-head">
        <div>
          <h2 id="gardener-pages-heading" className="gardener-panel-title">
            Top 3 Pages
          </h2>
          <p className="gardener-panel-subtitle">
            Select a page to filter all metrics to that route
          </p>
        </div>
        {selectedPath && (
          <button
            type="button"
            className="gardener-inline-btn"
            onClick={() => onSelectPath(null)}
          >
            All routes
          </button>
        )}
      </div>

      {topPages.length === 0 ? (
        <p className="gardener-empty-note">
          No pageviews recorded in this window.
        </p>
      ) : (
        <ol className="gardener-top-list">
          {topPages.map((row, idx) => {
            const isSelected = selectedPath === row.path;
            const title = labelForRoute(row.path);

            return (
              <li key={row.path} className="gardener-top-item">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${title} (${row.path})`}
                  className={`gardener-top-card ${
                    isSelected ? 'gardener-top-card--active' : ''
                  }`}
                  onClick={() => onSelectPath(isSelected ? null : row.path)}
                >
                  <div className="gardener-top-card-head">
                    <div className="gardener-top-identity">
                      <span className="gardener-top-rank">0{idx + 1}</span>
                      <div className="gardener-top-names">
                        <span className="gardener-top-title">{title}</span>
                        <span className="gardener-top-path">{row.path}</span>
                      </div>
                    </div>
                    <span className="gardener-top-share">{row.share_pct}%</span>
                  </div>

                  <div className="gardener-top-bar" aria-hidden="true">
                    <div
                      className="gardener-top-bar-fill"
                      style={{ width: `${Math.max(4, row.share_pct)}%` }}
                    />
                  </div>

                  <dl className="gardener-top-metrics">
                    <div>
                      <dt>Views</dt>
                      <dd>{row.views.toLocaleString('en-US')}</dd>
                    </div>
                    <div>
                      <dt>Sessions</dt>
                      <dd>{row.unique_sessions.toLocaleString('en-US')}</dd>
                    </div>
                    <div>
                      <dt>Engaged</dt>
                      <dd>{formatDuration(row.avg_engaged_seconds)}</dd>
                    </div>
                    <div>
                      <dt>Scroll</dt>
                      <dd>{row.avg_scroll_pct}%</dd>
                    </div>
                  </dl>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
