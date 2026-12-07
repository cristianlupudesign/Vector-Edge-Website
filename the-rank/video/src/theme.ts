/**
 * Video style sheet — same palette and type as the site (src/styles/global.css).
 * Change colours here and in the site together.
 */
export const C = {
  bg: '#121417',
  bg2: '#0d0f11',
  surface: '#1a1d21',
  surface2: '#22262b',
  line: '#2f343b',
  text: '#f3f0e9',
  muted: '#a4a9b1',
  amber: '#ffb400',
  amberInk: '#1b1400',
  cyan: '#3dd6d0',
  red: '#ff5a4e',
  green: '#5bd97a',
  thames: '#2b5d7a',
} as const;

export const FONT_DISPLAY = '"Barlow Condensed", "Arial Narrow", sans-serif';
export const FONT_BODY = '"Inter Variable", Inter, system-ui, sans-serif';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** Safe area: keep text clear of platform UI (Reels/TikTok overlays bottom and right). */
export const SAFE = { top: 220, bottom: 420, side: 80, right: 150 };
