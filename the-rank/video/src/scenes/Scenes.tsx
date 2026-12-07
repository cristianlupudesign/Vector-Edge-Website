import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Background, Captions, Mark, Tag, Wordmark, fadeUp, popIn, IconPin, IconCone, IconRule, IconPound, IconClock } from '../parts';
import { LondonMap } from '../LondonMap';
import { C, FONT_BODY, FONT_DISPLAY, SAFE } from '../theme';
import type { Scene } from '../types';

type Of<T extends Scene['type']> = Extract<Scene, { type: T }>;
interface P<T extends Scene['type']> {
  scene: Of<T>;
  durationInFrames: number;
}

const big: React.CSSProperties = {
  fontFamily: FONT_DISPLAY,
  fontWeight: 800,
  textTransform: 'uppercase',
  lineHeight: 0.92,
  color: C.text,
  margin: 0,
};

/* ---------- Intro sting ---------- */
export const IntroScene: React.FC<P<'intro'>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = popIn(frame, fps);
  const lineW = interpolate(frame, [8, 30], [0, 920], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ padding: `${SAFE.top + 120}px ${SAFE.side}px`, justifyContent: 'flex-start' }}>
        <div style={{ transform: `scale(${0.6 + s * 0.4})`, transformOrigin: 'left center', opacity: s }}>
          <Wordmark height={130} />
        </div>
        <svg width={920} height={90} style={{ marginTop: 70 }}>
          <path d={`M10 45 H${lineW}`} stroke={C.cyan} strokeWidth={16} strokeLinecap="round" />
          <circle cx={10} cy={45} r={24} fill={C.bg} stroke={C.text} strokeWidth={10} />
          {lineW > 880 && <circle cx={900} cy={45} r={30} fill={C.amber} />}
        </svg>
        <h1 style={{ ...big, fontSize: 168, marginTop: 70, ...fadeUp(frame, 10) }}>{scene.headline}</h1>
        <p
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 78,
            color: C.amber,
            margin: '40px 0 0',
            letterSpacing: 4,
            textTransform: 'uppercase',
            ...fadeUp(frame, 18),
          }}
        >
          {scene.sub}
        </p>
      </AbsoluteFill>
      <Captions text={scene.voiceover} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

/* ---------- Hotspot: map pin + event + time ---------- */
export const HotspotScene: React.FC<P<'hotspot'>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = popIn(frame, fps, 6);
  const pulse = ((frame - 10) % 40) / 40;
  return (
    <AbsoluteFill>
      <Background />
      <Tag label="Hotspot" icon={<IconPin size={50} color={C.bg} />} />
      <div style={{ position: 'absolute', top: SAFE.top + 90, left: 80, opacity: interpolate(frame, [0, 8], [0, 1]) }}>
        <LondonMap pin={{ lat: scene.lat, lon: scene.lon }} pinScale={drop * 1.4} pulse={frame > 10 ? pulse : 0} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: SAFE.side,
          right: SAFE.right - 70,
          top: 1000,
          ...fadeUp(frame, 8),
        }}
      >
        <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
          <span
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: 64,
              background: C.amber,
              color: C.amberInk,
              borderRadius: 14,
              padding: '4px 20px',
              textTransform: 'uppercase',
            }}
          >
            {scene.day}
          </span>
          <span style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 44, color: C.cyan }}>
            {scene.venue}
          </span>
        </div>
        <h2 style={{ ...big, fontSize: 112, marginTop: 26 }}>{scene.event}</h2>
        <div style={{ display: 'flex', gap: 40, marginTop: 26, alignItems: 'center', color: C.text }}>
          <IconClock size={64} color={C.amber} />
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 92, color: C.amber }}>{scene.time}</span>
          {scene.finish && (
            <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 54, color: C.muted, textTransform: 'uppercase' }}>
              Out {scene.finish}
            </span>
          )}
        </div>
      </div>
      <Captions text={scene.voiceover} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

/* ---------- Road closure ---------- */
export const ClosureScene: React.FC<P<'closure'>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = popIn(frame, fps, 4);
  return (
    <AbsoluteFill>
      <Background accent={C.red} />
      <Tag label="Road closure" color={C.red} icon={<IconCone size={50} color={C.bg} />} />
      {/* barrier */}
      <div
        style={{
          position: 'absolute',
          top: SAFE.top + 140,
          left: -40,
          right: -40,
          height: 130,
          transform: `rotate(-4deg) scaleX(${s})`,
          backgroundImage: `repeating-linear-gradient(45deg, ${C.red} 0 60px, ${C.text} 60px 120px)`,
          borderRadius: 10,
        }}
      />
      <div style={{ position: 'absolute', left: SAFE.side, right: SAFE.right - 70, top: SAFE.top + 380 }}>
        <p style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 46, color: C.cyan, margin: 0, ...fadeUp(frame, 6) }}>
          {scene.area}
        </p>
        <h2 style={{ ...big, fontSize: 130, marginTop: 20, ...fadeUp(frame, 10) }}>{scene.road}</h2>
        <p
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 76,
            color: C.amber,
            textTransform: 'uppercase',
            margin: '40px 0 0',
            ...fadeUp(frame, 16),
          }}
        >
          {scene.when}
        </p>
        <p style={{ fontFamily: FONT_BODY, fontSize: 46, lineHeight: 1.35, color: C.text, margin: '30px 0 0', ...fadeUp(frame, 22) }}>
          {scene.detail}
        </p>
      </div>
      <Captions text={scene.voiceover} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

/* ---------- Rule change ---------- */
export const RuleScene: React.FC<P<'rule'>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stamp = popIn(frame, fps, 18);
  return (
    <AbsoluteFill>
      <Background accent={C.cyan} />
      <Tag label="Rule change" color={C.cyan} icon={<IconRule size={50} color={C.bg} />} />
      <div
        style={{
          position: 'absolute',
          left: SAFE.side,
          right: SAFE.right - 70,
          top: SAFE.top + 150,
          background: C.surface,
          border: `4px solid ${C.line}`,
          borderRadius: 32,
          padding: 56,
          ...fadeUp(frame, 4, 120),
        }}
      >
        <h2 style={{ ...big, fontSize: 116 }}>{scene.title}</h2>
        <p style={{ fontFamily: FONT_BODY, fontSize: 50, lineHeight: 1.35, color: C.text, margin: '36px 0 0' }}>{scene.detail}</p>
        <div
          style={{
            marginTop: 50,
            display: 'inline-block',
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 66,
            color: C.cyan,
            border: `6px solid ${C.cyan}`,
            borderRadius: 14,
            padding: '6px 24px',
            textTransform: 'uppercase',
            transform: `rotate(-3deg) scale(${0.5 + stamp * 0.5})`,
            opacity: stamp,
          }}
        >
          {scene.effective}
        </div>
      </div>
      <Captions text={scene.voiceover} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

/* ---------- Money tip: big animated number ---------- */
export const MoneyScene: React.FC<P<'money'>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = popIn(frame, fps, 8);
  // count up any number inside the figure (e.g. "55p", "£18", "£13.50")
  const m = scene.figure.match(/^([^\d]*)([\d.,]+)(.*)$/);
  let shown = scene.figure;
  if (m) {
    const target = parseFloat(m[2].replace(/,/g, ''));
    const dp = (m[2].split('.')[1] || '').length;
    const v = interpolate(frame, [6, 30], [0, target], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    shown = `${m[1]}${v.toFixed(dp)}${m[3]}`;
  }
  return (
    <AbsoluteFill>
      <Background accent={C.green} />
      <Tag label="Money tip" color={C.green} icon={<IconPound size={50} color={C.bg} />} />
      <div style={{ position: 'absolute', left: SAFE.side, right: SAFE.right - 70, top: SAFE.top + 160 }}>
        <h2 style={{ ...big, fontSize: 100, ...fadeUp(frame, 2) }}>{scene.title}</h2>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 380,
            lineHeight: 1,
            color: C.amber,
            marginTop: 40,
            transform: `scale(${0.7 + s * 0.3})`,
            transformOrigin: 'left center',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {shown}
        </div>
        {scene.figureLabel && (
          <p
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 700,
              fontSize: 64,
              color: C.text,
              textTransform: 'uppercase',
              margin: 0,
              ...fadeUp(frame, 20),
            }}
          >
            {scene.figureLabel}
          </p>
        )}
        <p style={{ fontFamily: FONT_BODY, fontSize: 46, lineHeight: 1.35, color: C.muted, margin: '34px 0 0', ...fadeUp(frame, 26) }}>
          {scene.detail}
        </p>
      </div>
      <Captions text={scene.voiceover} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

/* ---------- Outro ---------- */
export const OutroScene: React.FC<P<'outro'>> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = popIn(frame, fps, 2);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: SAFE.side, paddingBottom: 300 }}>
        <div style={{ transform: `scale(${s})` }}>
          <Mark size={260} />
        </div>
        <h2 style={{ ...big, fontSize: 130, textAlign: 'center', marginTop: 60, ...fadeUp(frame, 8) }}>{scene.headline}</h2>
        <p
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 150,
            color: C.amber,
            margin: '30px 0 0',
            ...fadeUp(frame, 14),
          }}
        >
          {scene.url}
        </p>
      </AbsoluteFill>
      <Captions text={scene.voiceover} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};
