import type { GardenerTopPage } from '@/lib/gardener';
import { formatDuration } from '@/lib/gardener';

interface TopPagesTableProps {
  pages: GardenerTopPage[];
  selectedPath: string | null;
  onSelectPath: (path: string | null) => void;
}

export default function TopPagesTable({
  pages,
  selectedPath,
  onSelectPath,
}: TopPagesTableProps) {
  return (
    <section
      className="gardener-panel"
      aria-labelledby="gardener-pages-heading"
    >
      <div className="gardener-panel-head">
        <div>
          <h2 id="gardener-pages-heading" className="gardener-panel-title">
            Top Pages
          </h2>
          <p className="gardener-panel-subtitle">
            Click a route to inspect its traffic, scroll funnel, and engaged
            time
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

      {pages.length === 0 ? (
        <p className="gardener-empty-note">
          No pageviews recorded in this window.
        </p>
      ) : (
        <div className="gardener-table-wrap">
          <table className="gardener-table">
            <thead>
              <tr>
                <th scope="col">Route</th>
                <th scope="col" className="gardener-num">
                  Views
                </th>
                <th scope="col" className="gardener-num">
                  Sessions
                </th>
                <th scope="col" className="gardener-num">
                  Engaged
                </th>
                <th scope="col" className="gardener-num">
                  Scroll
                </th>
              </tr>
            </thead>
            <tbody>
              {pages.map((row) => {
                const isSelected = selectedPath === row.path;
                return (
                  <tr
                    key={row.path}
                    className={
                      isSelected
                        ? 'gardener-row gardener-row--active'
                        : 'gardener-row'
                    }
                  >
                    <td>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        className="gardener-route-btn"
                        onClick={() =>
                          onSelectPath(isSelected ? null : row.path)
                        }
                      >
                        <span className="gardener-route-path">{row.path}</span>
                        <span
                          className="gardener-route-share"
                          style={{ width: `${Math.max(4, row.share_pct)}%` }}
                          aria-hidden="true"
                        />
                      </button>
                    </td>
                    <td className="gardener-num">
                      {row.views.toLocaleString('en-US')}
                    </td>
                    <td className="gardener-num">
                      {row.unique_sessions.toLocaleString('en-US')}
                    </td>
                    <td className="gardener-num">
                      {formatDuration(row.avg_engaged_seconds)}
                    </td>
                    <td className="gardener-num">{row.avg_scroll_pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
