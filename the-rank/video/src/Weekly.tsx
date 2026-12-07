import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource-variable/inter/index.css';
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, interpolate } from 'remotion';
import type { VideoProps, Scene } from './types';
import { IntroScene, HotspotScene, ClosureScene, RuleScene, MoneyScene, OutroScene } from './scenes/Scenes';
import { C } from './theme';

const renderScene = (scene: Scene, d: number) => {
  switch (scene.type) {
    case 'intro':
      return <IntroScene scene={scene} durationInFrames={d} />;
    case 'hotspot':
      return <HotspotScene scene={scene} durationInFrames={d} />;
    case 'closure':
      return <ClosureScene scene={scene} durationInFrames={d} />;
    case 'rule':
      return <RuleScene scene={scene} durationInFrames={d} />;
    case 'money':
      return <MoneyScene scene={scene} durationInFrames={d} />;
    case 'outro':
      return <OutroScene scene={scene} durationInFrames={d} />;
  }
};

export const Weekly: React.FC<VideoProps> = ({ script, durations, voice, music }) => {
  const starts: number[] = [];
  durations.reduce((acc, d) => {
    starts.push(acc);
    return acc + d;
  }, 0);
  const total = durations.reduce((a, b) => a + b, 0);
  const hasVoice = voice.some(Boolean);
  // Music is ducked under the voice: quiet while anyone speaks, a little louder in gaps and the outro.
  const musicVolume = (f: number) => {
    const fadeIn = interpolate(f, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
    const fadeOut = interpolate(f, [total - 45, total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const base = hasVoice ? 0.12 : 0.45;
    return base * fadeIn * fadeOut;
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {script.scenes.map((scene, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={durations[i]} name={`${i + 1}-${scene.type}`}>
          {renderScene(scene, durations[i])}
          {voice[i] && <Audio src={staticFile(voice[i]!)} />}
        </Sequence>
      ))}
      {music && <Audio src={staticFile(music)} volume={musicVolume} />}
    </AbsoluteFill>
  );
};
