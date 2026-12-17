'use client';

import { buildRsvpPieSegments, type EventStats } from '@/lib/avite';

interface AvitePieChartProps {
  stats: EventStats;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
    `A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export default function AvitePieChart({ stats }: AvitePieChartProps) {
  const segments = buildRsvpPieSegments(stats);
  const nonZero = segments.filter((seg) => seg.count > 0);
  const total = segments.reduce((sum, seg) => sum + seg.count, 0);

  let cursorAngle = 0;

  return (
    <div className="avite-pie-wrap" aria-label="RSVP breakdown">
      <svg
        className="avite-pie-svg"
        viewBox="0 0 100 100"
        role="img"
        aria-label="Pie chart of going, +1's, maybe, not going, and unknown"
      >
        {total === 0 ? (
          <circle
            cx={50}
            cy={50}
            r={44}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={2}
          />
        ) : nonZero.length === 1 ? (
          <circle cx={50} cy={50} r={45} fill={nonZero[0].color} />
        ) : (
          nonZero.map((seg) => {
            const sweep = seg.share * 360;
            const startAngle = cursorAngle;
            const endAngle = cursorAngle + sweep;
            cursorAngle = endAngle;
            return (
              <path
                key={seg.key}
                d={describeSlice(50, 50, 45, startAngle, endAngle)}
                fill={seg.color}
                stroke="var(--color-bg)"
                strokeWidth={1.5}
              >
                <title>{`${seg.label}: ${seg.count}`}</title>
              </path>
            );
          })
        )}
      </svg>

      <ul className="avite-pie-legend">
        {segments.map((seg) => (
          <li key={seg.key} className="avite-pie-legend-row">
            <span className="avite-pie-legend-key">
              <span
                className="avite-pie-swatch"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span>{seg.label}</span>
            </span>
            <strong>{seg.count}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
