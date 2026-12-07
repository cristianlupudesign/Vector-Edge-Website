import React from 'react';
import { C } from './theme';

/**
 * Cartoon London: a simplified Greater London outline, the Thames, and the North/South
 * Circular as a ring. Drawn from scratch — not a copy of any official map.
 */
export const BOUNDS = { west: -0.52, east: 0.34, south: 51.28, north: 51.7 };
const MAP_W = 920;
const MAP_H = 760;

export function project(lat: number, lon: number) {
  const latMid = ((BOUNDS.north + BOUNDS.south) / 2) * (Math.PI / 180);
  const xScale = Math.cos(latMid);
  const spanX = (BOUNDS.east - BOUNDS.west) * xScale;
  const spanY = BOUNDS.north - BOUNDS.south;
  const s = Math.min(MAP_W / spanX, MAP_H / spanY);
  const x = (lon - BOUNDS.west) * xScale * s + (MAP_W - spanX * s) / 2;
  const y = (BOUNDS.north - lat) * s + (MAP_H - spanY * s) / 2;
  return { x, y };
}

const path = (pts: [number, number][], close = false) =>
  pts
    .map(([lat, lon], i) => {
      const p = project(lat, lon);
      return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    })
    .join(' ') + (close ? ' Z' : '');

// Stylised Greater London boundary (rounded, approximate)
const OUTLINE: [number, number][] = [
  [51.69, -0.25], [51.68, -0.05], [51.66, 0.06], [51.63, 0.19], [51.6, 0.28], [51.53, 0.33],
  [51.47, 0.22], [51.42, 0.16], [51.35, 0.1], [51.3, 0.03], [51.29, -0.08], [51.33, -0.2],
  [51.37, -0.3], [51.39, -0.38], [51.45, -0.47], [51.5, -0.5], [51.56, -0.5], [51.61, -0.45],
  [51.65, -0.37],
];
const THAMES: [number, number][] = [
  [51.405, -0.38], [51.41, -0.31], [51.455, -0.305], [51.47, -0.27], [51.49, -0.24], [51.465, -0.215],
  [51.48, -0.17], [51.487, -0.13], [51.503, -0.12], [51.509, -0.1], [51.506, -0.075], [51.5, -0.05],
  [51.507, -0.025], [51.49, -0.012], [51.497, 0.005], [51.51, 0.007], [51.497, 0.03], [51.498, 0.065],
  [51.51, 0.11], [51.49, 0.17], [51.465, 0.24], [51.46, 0.3],
];
// A loose ring, roughly where the North and South Circular run
const RING: [number, number][] = [
  [51.6, -0.2], [51.61, -0.08], [51.59, 0.03], [51.55, 0.07], [51.5, 0.08], [51.46, 0.05],
  [51.44, -0.05], [51.44, -0.16], [51.47, -0.27], [51.52, -0.29], [51.57, -0.26],
];

export const LondonMap: React.FC<{ pin?: { lat: number; lon: number }; pinScale?: number; pulse?: number }> = ({
  pin,
  pinScale = 1,
  pulse = 0,
}) => {
  const p = pin ? project(pin.lat, pin.lon) : null;
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} width={MAP_W} height={MAP_H} style={{ overflow: 'visible' }}>
      <path d={path(OUTLINE, true)} fill={C.surface} stroke={C.line} strokeWidth={6} strokeLinejoin="round" />
      <path d={path(RING, true)} fill="none" stroke={C.muted} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="18 14" />
      <path d={path(THAMES)} fill="none" stroke={C.cyan} strokeOpacity={0.75} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      {p && (
        <g transform={`translate(${p.x} ${p.y})`}>
          <circle r={30 + pulse * 70} fill={C.amber} fillOpacity={0.35 * (1 - pulse)} />
          <g transform={`scale(${pinScale}) translate(-36 -86)`}>
            <path
              d="M36 86s-30-28.6-30-51.7a30 30 0 0 1 60 0C66 57.4 36 86 36 86z"
              fill={C.amber}
              stroke={C.bg}
              strokeWidth={5}
            />
            <circle cx={36} cy={34} r={11} fill={C.bg} />
          </g>
        </g>
      )}
    </svg>
  );
};
