import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import brand from './brand-paths.json';
import { C, FONT_BODY, FONT_DISPLAY, SAFE, W } from './theme';

export const Background: React.FC<{ accent?: string }> = ({ accent = C.amber }) => {
  const frame = useCurrentFrame();
  const shift = (frame * 2) % 120;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 2.5px, transparent 2.5px)',
          backgroundSize: '44px 44px',
        }}
      />
      {/* rank-marking dashes, drifting slowly along the bottom */}
      <div
        style={{
          position: 'absolute',
          left: -120 + shift,
          right: 0,
          bottom: 120,
          height: 22,
          backgroundImage: `repeating-linear-gradient(90deg, ${accent} 0 80px, transparent 80px 120px)`,
          opacity: 0.9,
        }}
      />
    </AbsoluteFill>
  );
};

export const Mark: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} dangerouslySetInnerHTML={{ __html: brand.mark }} />
);

export const Wordmark: React.FC<{ height: number; color?: string }> = ({ height, color = C.text }) => {
  const width = (brand.width / brand.height) * height;
  return (
    <svg viewBox={`0 0 ${brand.width} ${brand.height}`} width={width} height={height}>
      <g dangerouslySetInnerHTML={{ __html: brand.mark }} />
      <path d={brand.word} fill={color} />
    </svg>
  );
};

/** Pill label at the top of each scene: "HOTSPOT", "ROAD CLOSURE"… */
export const Tag: React.FC<{ label: string; color?: string; icon?: React.ReactNode }> = ({ label, color = C.amber, icon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE.top - 40,
        left: SAFE.side,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        transform: `translateX(${(1 - s) * -200}px)`,
        opacity: s,
      }}
    >
      <Mark size={84} />
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontWeight: 800,
          fontSize: 54,
          letterSpacing: 6,
          color: C.bg,
          background: color,
          padding: '8px 22px',
          borderRadius: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          textTransform: 'uppercase',
        }}
      >
        {icon}
        {label}
      </div>
    </div>
  );
};

/** Burned-in captions: voiceover split into short chunks spread across the scene. */
export const Captions: React.FC<{ text: string; durationInFrames: number }> = ({ text, durationInFrames }) => {
  const frame = useCurrentFrame();
  const words = text.trim().split(/\s+/);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; ) {
    let n = Math.min(5, words.length - i);
    // don't leave a single orphan word at the end
    if (words.length - (i + n) === 1) n += 1;
    chunks.push(words.slice(i, i + n).join(' '));
    i += n;
  }
  const lead = 6;
  const usable = Math.max(1, durationInFrames - lead - 6);
  const weights = chunks.map((c) => c.length + 6);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = lead;
  let idx = chunks.length - 1;
  for (let i = 0; i < chunks.length; i++) {
    const len = (weights[i] / total) * usable;
    if (frame < acc + len) {
      idx = i;
      break;
    }
    acc += len;
  }
  if (frame < lead) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.side,
        right: SAFE.right,
        bottom: SAFE.bottom - 120,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          fontFamily: FONT_BODY,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.2,
          color: C.text,
          background: 'rgba(13,15,17,0.88)',
          padding: '18px 28px',
          borderRadius: 18,
          textAlign: 'center',
          borderBottom: `6px solid ${C.amber}`,
          maxWidth: W - SAFE.side - SAFE.right,
        }}
      >
        {chunks[idx]}
      </div>
    </div>
  );
};

export const popIn = (frame: number, fps: number, delay = 0) =>
  spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 120 } });

export const fadeUp = (frame: number, delay = 0, dist = 60) => ({
  opacity: interpolate(frame - delay, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  transform: `translateY(${interpolate(frame - delay, [0, 12], [dist, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px)`,
});

/* Icons: same originals as the site, drawn at video scale. */
const ic = (d: string) => (props: { size?: number; color?: string }) => (
  <svg
    viewBox="0 0 24 24"
    width={props.size ?? 48}
    height={props.size ?? 48}
    fill="none"
    stroke={props.color ?? 'currentColor'}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    dangerouslySetInnerHTML={{ __html: d }}
  />
);
export const IconPin = ic('<path d="M12 21.5s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0c0 5-6.5 11.2-6.5 11.2z"/><circle cx="12" cy="10.2" r="2.4"/>');
export const IconCone = ic('<path d="M9.8 4h4.4l4.3 14.5H5.5z"/><path d="M3.5 20.5h17M8.2 9.5h7.6M7 14h10"/>');
export const IconRule = ic('<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M14.5 3.5V7.5h4M9 11.5h6M9 15h6"/>');
export const IconPound = ic('<path d="M16.5 6.5A3.8 3.8 0 0 0 9.3 8.2V19H17"/><path d="M7 13h7M7 19h2.3"/>');
export const IconClock = ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>');
