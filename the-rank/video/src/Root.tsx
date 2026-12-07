import React from 'react';
import { Composition } from 'remotion';
import { Weekly } from './Weekly';
import { FPS, H, W } from './theme';
import { estimateSeconds, toFrames } from './timing';
import type { VideoProps } from './types';
import sample from '../scripts/2026-12-07.json';

const defaultProps: VideoProps = {
  script: sample as VideoProps['script'],
  durations: (sample as VideoProps['script']).scenes.map((s) => toFrames(estimateSeconds(s))),
  voice: (sample as VideoProps['script']).scenes.map(() => null),
  music: null,
};

export const Root: React.FC = () => (
  <Composition
    id="Weekly"
    component={Weekly}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={defaultProps.durations.reduce((a, b) => a + b, 0)}
    defaultProps={defaultProps}
    calculateMetadata={({ props }) => ({ durationInFrames: props.durations.reduce((a, b) => a + b, 0) })}
  />
);
