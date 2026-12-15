'use client';

import { useState } from 'react';

import type {
  GardenerSourceCategory,
  GardenerSourceDetail,
  TrafficCategory,
} from '@/lib/gardener';

interface TrafficSourcesChartProps {
  sources: GardenerSourceCategory[];
  sourceDetails: GardenerSourceDetail[];
  selectedSource: TrafficCategory | null;
  onSelectSource: (source: TrafficCategory | null) => void;
}

const CATEGORY_CLASS: Record<TrafficCategory, string> = {
  Direct: 'gardener-slice--direct',
  Search: 'gardener-slice--search',
  Social: 'gardener-slice--social',
  Referral: 'gardener-slice--referral',
};

const CX = 90;
const CY = 90;
const RADIUS = 68;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function TrafficSourcesChart({
  sources,
  sourceDetails,
  selectedSource,
  onSelectSource,
}: TrafficSourcesChartProps) {
  const [hoveredCategory, setHoveredCategory] =
    useState<TrafficCategory | null>(null);

  const totalSessions = sources.reduce((acc, item) => acc + item.sessions, 0);

  let cumulativeOffset = 0;
  const segments = sources.map((item) => {
    const fraction = totalSessions > 0 ? item.sessions / totalSessions : 0;
    const length = fraction * CIRCUMFERENCE;
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += length;
    return {
      ...item,
      length,
      dashOffset,
    };
  });

  const activeCategory = hoveredCategory ?? selectedSource;
  const activeSlice = activeCategory
    ? sources.find((s) => s.category === activeCategory)
    : null;

  return (
    <section
      className="gardener-panel"
      aria-labelledby="gardener-sources-heading"
    >
      <div className="gardener-panel-head">
        <div>
          <h2 id="gardener-sources-heading" className="gardener-panel-title">
            Traffic Sources
          </h2>
          <p className="gardener-panel-subtitle">
            Click a channel to cross-filter the dashboard
          </p>
        </div>
        {selectedSource && (
          <button
            type="button"
            className="gardener-inline-btn"
            onClick={() => onSelectSource(null)}
          >
            Clear
          </button>
        )}
      </div>

      <div className="gardener-sources-layout">
        <div className="gardener-donut-wrap">
          <svg
            viewBox="0 0 180 180"
            className="gardener-donut-svg"
            role="img"
            aria-label="Traffic sources breakdown pie chart"
          >
            <circle
              cx={CX}
              cy={CY}
              r={RADIUS}
              className="gardener-donut-track"
            />
            <g transform={`rotate(-90 ${CX} ${CY})`}>
              {segments.map((seg) => {
                const isSelected = selectedSource === seg.category;
                const isDimmed =
                  selectedSource !== null && selectedSource !== seg.category;

                return (
                  <circle
                    key={seg.category}
                    cx={CX}
                    cy={CY}
                    r={RADIUS}
                    strokeDasharray={`${seg.length} ${CIRCUMFERENCE}`}
                    strokeDashoffset={seg.dashOffset}
                    className={`gardener-donut-slice ${CATEGORY_CLASS[seg.category]} ${
                      isSelected ? 'gardener-donut-slice--selected' : ''
                    } ${isDimmed ? 'gardener-donut-slice--dimmed' : ''}`}
                    onMouseEnter={() => setHoveredCategory(seg.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    onClick={() =>
                      onSelectSource(
                        selectedSource === seg.category ? null : seg.category,
                      )
                    }
                  />
                );
              })}
            </g>
            <text
              x={CX}
              y={CY - 4}
              textAnchor="middle"
              className="gardener-donut-total"
            >
              {activeSlice ? `${activeSlice.share_pct}%` : totalSessions}
            </text>
            <text
              x={CX}
              y={CY + 14}
              textAnchor="middle"
              className="gardener-donut-caption"
            >
              {activeSlice ? activeSlice.category : 'sessions'}
            </text>
          </svg>
        </div>

        <div className="gardener-source-legend">
          {sources.map((item) => {
            const isSelected = selectedSource === item.category;
            return (
              <button
                key={item.category}
                type="button"
                aria-pressed={isSelected}
                className={`gardener-source-row ${
                  isSelected ? 'gardener-source-row--active' : ''
                }`}
                onMouseEnter={() => setHoveredCategory(item.category)}
                onMouseLeave={() => setHoveredCategory(null)}
                onClick={() =>
                  onSelectSource(isSelected ? null : item.category)
                }
              >
                <span className="gardener-source-name">
                  <span
                    className={`gardener-source-dot ${CATEGORY_CLASS[item.category]}`}
                    aria-hidden="true"
                  />
                  {item.category}
                </span>
                <span className="gardener-source-stats">
                  {item.sessions}{' '}
                  <span className="gardener-muted">({item.share_pct}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {sourceDetails.length > 0 && (
        <div className="gardener-referrers">
          <h3 className="gardener-subhead">Top referrers</h3>
          <ul className="gardener-referrer-list">
            {sourceDetails.map((detail) => (
              <li
                key={`${detail.category}-${detail.source_name}`}
                className="gardener-referrer-item"
              >
                <span className="gardener-referrer-label">
                  {detail.source_name}
                </span>
                <span className="gardener-referrer-meta">
                  {detail.sessions} sessions · {detail.share_pct}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
