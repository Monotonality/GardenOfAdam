'use client';

import { useState } from 'react';

import type { GardenerTimeseriesPoint } from '@/lib/gardener';
import { formatDuration } from '@/lib/gardener';

interface TimeseriesChartProps {
  points: GardenerTimeseriesPoint[];
  granularity: 'hour' | 'day';
  focusDate: string | null;
  onSelectDate: (date: string) => void;
  onClearDate: () => void;
}

const CHART_WIDTH = 760;
const CHART_HEIGHT = 240;
const PAD = { top: 18, right: 16, bottom: 30, left: 38 };
const INNER_W = CHART_WIDTH - PAD.left - PAD.right;
const INNER_H = CHART_HEIGHT - PAD.top - PAD.bottom;

export default function TimeseriesChart({
  points,
  granularity,
  focusDate,
  onSelectDate,
  onClearDate,
}: TimeseriesChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <section className="gardener-panel">
        <div className="gardener-panel-head">
          <div>
            <h2 className="gardener-panel-title">Traffic &amp; Engagement</h2>
            <p className="gardener-panel-subtitle">
              No events recorded for the selected filters.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const maxViews = Math.max(4, ...points.map((p) => p.views));
  const maxEngaged = Math.max(30, ...points.map((p) => p.avg_engaged_seconds));
  const stepX = INNER_W / points.length;
  const barWidth = Math.max(4, Math.min(24, stepX * 0.62));

  const engagedPoints = points.map((p, idx) => {
    const x = PAD.left + idx * stepX + stepX / 2;
    const y =
      PAD.top + INNER_H - (p.avg_engaged_seconds / maxEngaged) * INNER_H;
    return { x, y };
  });

  const engagedPath = engagedPoints
    .map(
      (pt, idx) =>
        `${idx === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`,
    )
    .join(' ');

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[points.length - 1];

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    y: PAD.top + INNER_H - ratio * INNER_H,
    value: Math.round(maxViews * ratio),
  }));

  const labelStep = Math.max(1, Math.ceil(points.length / 7));

  return (
    <section
      className="gardener-panel gardener-panel--wide"
      aria-labelledby="gardener-timeseries-heading"
    >
      <div className="gardener-panel-head">
        <div>
          <h2 id="gardener-timeseries-heading" className="gardener-panel-title">
            Pageviews &amp; Engaged Time
          </h2>
          <p className="gardener-panel-subtitle">
            {granularity === 'hour'
              ? focusDate
                ? `Hourly breakdown for ${focusDate} (UTC)`
                : 'Hourly breakdown across the last 24 hours'
              : 'Click any day bar to drill down into its 24-hour curve'}
          </p>
        </div>

        <div className="gardener-timeseries-controls">
          <div className="gardener-timeseries-readout" aria-live="polite">
            <span className="gardener-readout-date">{activePoint.label}</span>
            <span className="gardener-readout-metric">
              {activePoint.views} views
            </span>
            <span className="gardener-readout-metric">
              {activePoint.sessions} sessions
            </span>
            <span className="gardener-readout-engaged">
              {formatDuration(activePoint.avg_engaged_seconds)} avg engaged
            </span>
          </div>
          {focusDate && (
            <button
              type="button"
              className="gardener-inline-btn"
              onClick={onClearDate}
            >
              Back to range
            </button>
          )}
        </div>
      </div>

      <div className="gardener-chart-wrap">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="gardener-svg-chart"
          role="img"
          aria-label="Pageviews bar chart with average engaged time overlay"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={PAD.left}
                x2={CHART_WIDTH - PAD.right}
                y1={tick.y}
                y2={tick.y}
                className="gardener-grid-line"
              />
              <text
                x={PAD.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="gardener-axis-label"
              >
                {tick.value}
              </text>
            </g>
          ))}

          {/* Pageview bars */}
          {points.map((point, idx) => {
            const barH = (point.views / maxViews) * INNER_H;
            const x = PAD.left + idx * stepX + (stepX - barWidth) / 2;
            const y = PAD.top + INNER_H - barH;
            const isHovered = hoveredIdx === idx;
            const isDrillable = granularity === 'day';

            return (
              <g key={point.bucket}>
                <rect
                  x={PAD.left + idx * stepX}
                  y={PAD.top}
                  width={stepX}
                  height={INNER_H}
                  fill="transparent"
                  className={
                    isDrillable
                      ? 'gardener-bar-hit gardener-bar-hit--clickable'
                      : 'gardener-bar-hit'
                  }
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => {
                    if (isDrillable) onSelectDate(point.date);
                  }}
                />
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(1, barH)}
                  rx={1.5}
                  className={
                    isHovered
                      ? 'gardener-bar gardener-bar--active'
                      : 'gardener-bar'
                  }
                  pointerEvents="none"
                />
                {idx % labelStep === 0 && (
                  <text
                    x={PAD.left + idx * stepX + stepX / 2}
                    y={CHART_HEIGHT - 8}
                    textAnchor="middle"
                    className="gardener-axis-label"
                  >
                    {point.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Engaged time overlay line */}
          {engagedPoints.length > 1 && (
            <path
              d={engagedPath}
              fill="none"
              className="gardener-engaged-line"
              pointerEvents="none"
            />
          )}

          {hoveredIdx !== null && engagedPoints[hoveredIdx] && (
            <circle
              cx={engagedPoints[hoveredIdx].x}
              cy={engagedPoints[hoveredIdx].y}
              r={4}
              className="gardener-engaged-dot"
              pointerEvents="none"
            />
          )}
        </svg>
      </div>

      <div className="gardener-chart-legend">
        <span className="gardener-legend-item">
          <span className="gardener-legend-swatch gardener-legend-swatch--views" />
          Pageviews
        </span>
        <span className="gardener-legend-item">
          <span className="gardener-legend-swatch gardener-legend-swatch--engaged" />
          Avg. engaged time
        </span>
      </div>
    </section>
  );
}
