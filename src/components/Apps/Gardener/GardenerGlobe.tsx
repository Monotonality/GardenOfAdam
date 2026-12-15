'use client';

import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';

import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';
import type { GardenerGeoCountry } from '@/lib/gardener';

interface GardenerGlobeProps {
  geo: GardenerGeoCountry[];
  compact?: boolean;
}

interface CountryProperties {
  name?: string;
}

const SIZE = 360;
const DEFAULT_ROTATION: [number, number, number] = [96, -28, 0];

const REGION_PRESETS: { label: string; rotation: [number, number, number] }[] =
  [
    { label: 'Americas', rotation: [96, -28, 0] },
    { label: 'Europe', rotation: [-12, -48, 0] },
    { label: 'Asia-Pacific', rotation: [-110, -24, 0] },
  ];

function padIsoId(id: string | number | undefined): string {
  if (id === undefined) return '';
  return String(id).padStart(3, '0');
}

function heatTier(weight: number, maxWeight: number): number {
  if (weight <= 0 || maxWeight <= 0) return 0;
  const ratio = weight / maxWeight;
  if (ratio >= 0.45) return 5;
  if (ratio >= 0.18) return 4;
  if (ratio >= 0.08) return 3;
  if (ratio >= 0.03) return 2;
  return 1;
}

export default function GardenerGlobe({
  geo,
  compact = false,
}: GardenerGlobeProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [rotation, setRotation] =
    useState<[number, number, number]>(DEFAULT_ROTATION);
  const [isDragging, setIsDragging] = useState(false);
  const [isHoveringGlobe, setIsHoveringGlobe] = useState(false);
  const [hoveredCountryId, setHoveredCountryId] = useState<string | null>(null);
  const dragOriginRef = useRef<{
    x: number;
    y: number;
    rot: [number, number, number];
  } | null>(null);

  const countries = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<CountryProperties>;
    }>;
    return feature(topology, topology.objects.countries).features;
  }, []);

  const geoById = useMemo(() => {
    const map = new Map<string, GardenerGeoCountry>();
    for (const entry of geo) {
      map.set(padIsoId(entry.iso_numeric), entry);
    }
    return map;
  }, [geo]);

  const maxWeight = useMemo(
    () => Math.max(0.01, ...geo.map((item) => Number(item.weight))),
    [geo],
  );

  // Subtle idle drift, paused on interaction and disabled under reduced motion
  useEffect(() => {
    if (prefersReducedMotion || isDragging || isHoveringGlobe) return;
    const timer = window.setInterval(() => {
      setRotation(([lon, lat, roll]) => [(lon - 0.35) % 360, lat, roll]);
    }, 60);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isDragging, isHoveringGlobe]);

  const projection = useMemo(
    () =>
      geoOrthographic()
        .scale(SIZE * 0.44)
        .translate([SIZE / 2, SIZE / 2])
        .clipAngle(90)
        .rotate(rotation),
    [rotation],
  );

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);
  const graticulePath = useMemo(
    () => pathGenerator(geoGraticule10()) ?? '',
    [pathGenerator],
  );

  const activeGeo = hoveredCountryId ? geoById.get(hoveredCountryId) : geo[0];
  const topCountries = geo.slice(0, 6);

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      x: event.clientX,
      y: event.clientY,
      rot: rotation,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const origin = dragOriginRef.current;
    if (!origin) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    const nextLon = origin.rot[0] + dx * 0.45;
    const nextLat = Math.max(-75, Math.min(75, origin.rot[1] - dy * 0.45));
    setRotation([nextLon, nextLat, 0]);
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  const globeVisual = (
    <div className="gardener-globe-canvas-wrap">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className={`gardener-globe-svg ${
          compact ? 'gardener-globe-svg--compact' : ''
        } ${isDragging ? 'gardener-globe-svg--dragging' : ''}`}
        role="img"
        aria-label="Interactive 3D orthographic choropleth globe showing modeled visitor geography"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerEnter={() => setIsHoveringGlobe(true)}
        onPointerLeave={() => {
          setIsHoveringGlobe(false);
          setHoveredCountryId(null);
        }}
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={SIZE * 0.44}
          className="gardener-globe-ocean"
        />
        <path d={graticulePath} className="gardener-globe-graticule" />
        <g>
          {countries.map((country, idx) => {
            const id = padIsoId(country.id);
            const d = pathGenerator(country);
            if (!d) return null;
            const match = geoById.get(id);
            const tier = match ? heatTier(Number(match.weight), maxWeight) : 0;
            const isHovered = hoveredCountryId === id && match !== undefined;

            return (
              <path
                key={id || `country-${idx}`}
                d={d}
                className={`gardener-globe-country gardener-globe-tier--${tier} ${
                  isHovered ? 'gardener-globe-country--active' : ''
                }`}
                onPointerEnter={() => {
                  if (match) setHoveredCountryId(id);
                }}
              >
                <title>
                  {match
                    ? `${match.country_name}: ${match.modeled_views.toLocaleString('en-US')} modeled views (${(Number(match.weight) * 100).toFixed(1)}%)`
                    : country.properties?.name || 'Region'}
                </title>
              </path>
            );
          })}
        </g>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={SIZE * 0.44}
          className="gardener-globe-rim"
          pointerEvents="none"
        />
      </svg>

      <div className="gardener-globe-scale" aria-hidden="true">
        <span>Low</span>
        <span className="gardener-scale-swatches">
          <i className="gardener-globe-tier--1" />
          <i className="gardener-globe-tier--2" />
          <i className="gardener-globe-tier--3" />
          <i className="gardener-globe-tier--4" />
          <i className="gardener-globe-tier--5" />
        </span>
        <span>High</span>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className="gardener-globe-compact">
        {globeVisual}
        <div className="gardener-globe-compact-meta">
          {activeGeo ? (
            <span className="gardener-globe-compact-readout" aria-live="polite">
              <strong>{activeGeo.country_name}</strong> ·{' '}
              {(Number(activeGeo.weight) * 100).toFixed(1)}% share
            </span>
          ) : (
            <span className="gardener-globe-compact-readout">
              Drag globe to inspect
            </span>
          )}
          <span className="gardener-globe-compact-hint">
            Drag to rotate · Modeled distribution
          </span>
        </div>
      </div>
    );
  }

  return (
    <section
      className="gardener-panel gardener-panel--globe"
      aria-labelledby="gardener-globe-heading"
    >
      <div className="gardener-panel-head">
        <div>
          <h2 id="gardener-globe-heading" className="gardener-panel-title">
            Geographic Distribution
          </h2>
          <p className="gardener-panel-subtitle">
            Drag to rotate · Modeled global choropleth (zero IP collection)
          </p>
        </div>
        <div className="gardener-globe-presets">
          {REGION_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="gardener-inline-btn"
              onClick={() => setRotation(preset.rotation)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="gardener-globe-layout">
        {globeVisual}

        <div className="gardener-globe-sidebar">
          {activeGeo && (
            <div className="gardener-globe-readout" aria-live="polite">
              <span className="gardener-globe-readout-kicker">
                {hoveredCountryId ? 'Focused country' : 'Top region'}
              </span>
              <strong className="gardener-globe-readout-name">
                {activeGeo.country_name}
              </strong>
              <span className="gardener-globe-readout-meta">
                {activeGeo.modeled_views.toLocaleString('en-US')} views ·{' '}
                {(Number(activeGeo.weight) * 100).toFixed(1)}% share
              </span>
            </div>
          )}

          <h3 className="gardener-subhead">Leading regions</h3>
          <ul className="gardener-geo-list">
            {topCountries.map((country) => (
              <li
                key={country.iso_numeric}
                className={`gardener-geo-item ${
                  hoveredCountryId === padIsoId(country.iso_numeric)
                    ? 'gardener-geo-item--active'
                    : ''
                }`}
                onMouseEnter={() =>
                  setHoveredCountryId(padIsoId(country.iso_numeric))
                }
                onMouseLeave={() => setHoveredCountryId(null)}
              >
                <span className="gardener-geo-name">
                  <span className="gardener-geo-code">
                    {country.iso_alpha2}
                  </span>
                  {country.country_name}
                </span>
                <span className="gardener-geo-val">
                  {(Number(country.weight) * 100).toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
