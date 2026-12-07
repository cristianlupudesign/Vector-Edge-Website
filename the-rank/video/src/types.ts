export type Scene =
  | { type: 'intro'; headline: string; sub: string; voiceover: string }
  | {
      type: 'hotspot';
      venue: string;
      area: string;
      event: string;
      day: string;
      time: string;
      finish?: string;
      lat: number;
      lon: number;
      voiceover: string;
    }
  | { type: 'closure'; road: string; area: string; when: string; detail: string; voiceover: string }
  | { type: 'rule'; title: string; detail: string; effective: string; voiceover: string }
  | { type: 'money'; title: string; figure: string; figureLabel?: string; detail: string; voiceover: string }
  | { type: 'outro'; headline: string; url: string; voiceover: string };

export interface VideoScript {
  date: string;
  title: string;
  weekLabel: string;
  scenes: Scene[];
  caption: { hook: string; lines: string[]; hashtags: string[] };
}

/** What the renderer passes in: the script plus timing and audio resolved at render time. */
export interface VideoProps extends Record<string, unknown> {
  script: VideoScript;
  /** frames per scene, same order as script.scenes */
  durations: number[];
  /** public/ paths to voice files per scene, or null when rendering without voice */
  voice: (string | null)[];
  /** public/ path to the music bed, or null */
  music: string | null;
}
