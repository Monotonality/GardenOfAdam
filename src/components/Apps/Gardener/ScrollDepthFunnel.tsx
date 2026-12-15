import type { GardenerScrollFunnel } from '@/lib/gardener';

interface ScrollDepthFunnelProps {
  funnel: GardenerScrollFunnel;
  activePath: string | null;
}

export default function ScrollDepthFunnel({
  funnel,
  activePath,
}: ScrollDepthFunnelProps) {
  const total = Math.max(0, funnel.total_views);
  const pct = (count: number) =>
    total > 0 ? Math.round((count / total) * 100) : 0;

  const stages = [
    { label: 'Page loaded', count: total, ratio: total > 0 ? 100 : 0 },
    {
      label: 'Reached 25%',
      count: funnel.reached_25,
      ratio: pct(funnel.reached_25),
    },
    {
      label: 'Reached 50%',
      count: funnel.reached_50,
      ratio: pct(funnel.reached_50),
    },
    {
      label: 'Reached 75%',
      count: funnel.reached_75,
      ratio: pct(funnel.reached_75),
    },
    {
      label: 'Completed (95%+)',
      count: funnel.reached_100,
      ratio: pct(funnel.reached_100),
    },
  ];

  return (
    <section
      className="gardener-panel"
      aria-labelledby="gardener-scroll-heading"
    >
      <div className="gardener-panel-head">
        <div>
          <h2 id="gardener-scroll-heading" className="gardener-panel-title">
            Scroll Depth Funnel
          </h2>
          <p className="gardener-panel-subtitle">
            {activePath
              ? `Milestone retention for ${activePath}`
              : 'Milestone retention across all views'}
          </p>
        </div>
      </div>

      <div className="gardener-funnel-list">
        {stages.map((stage) => (
          <div key={stage.label} className="gardener-funnel-row">
            <div className="gardener-funnel-meta">
              <span className="gardener-funnel-label">{stage.label}</span>
              <span className="gardener-funnel-values">
                {stage.count.toLocaleString('en-US')}{' '}
                <span className="gardener-muted">({stage.ratio}%)</span>
              </span>
            </div>
            <div className="gardener-funnel-track" aria-hidden="true">
              <div
                className="gardener-funnel-fill"
                style={{ width: `${stage.ratio}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
