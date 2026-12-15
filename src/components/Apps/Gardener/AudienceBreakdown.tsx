import type { GardenerAudience, GardenerAudienceItem } from '@/lib/gardener';

interface AudienceBreakdownProps {
  audience: GardenerAudience;
}

function AudienceGroup({
  title,
  items,
}: {
  title: string;
  items: GardenerAudienceItem[];
}) {
  return (
    <div className="gardener-audience-group">
      <h3 className="gardener-subhead">{title}</h3>
      {items.length === 0 ? (
        <p className="gardener-empty-note">No data</p>
      ) : (
        <ul className="gardener-audience-list">
          {items.map((item) => (
            <li key={item.label} className="gardener-audience-item">
              <div className="gardener-audience-row">
                <span className="gardener-audience-label">{item.label}</span>
                <span className="gardener-audience-val">{item.share_pct}%</span>
              </div>
              <div className="gardener-audience-bar" aria-hidden="true">
                <div
                  className="gardener-audience-fill"
                  style={{ width: `${item.share_pct}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AudienceBreakdown({
  audience,
}: AudienceBreakdownProps) {
  return (
    <section
      className="gardener-panel"
      aria-labelledby="gardener-audience-heading"
    >
      <div className="gardener-panel-head">
        <div>
          <h2 id="gardener-audience-heading" className="gardener-panel-title">
            Environment &amp; Theme
          </h2>
          <p className="gardener-panel-subtitle">
            Coarse device, browser, and light/dark preference splits
          </p>
        </div>
      </div>

      <div className="gardener-audience-grid">
        <AudienceGroup title="Devices" items={audience.devices} />
        <AudienceGroup title="Browsers" items={audience.browsers} />
        <AudienceGroup title="Site theme" items={audience.themes} />
      </div>
    </section>
  );
}
