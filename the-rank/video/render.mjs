#!/usr/bin/env node
/**
 * Renders the weekly video from video/scripts/YYYY-MM-DD.json.
 *
 *   npm run video:render                 # latest script
 *   npm run video:render -- 2026-12-07   # a specific week
 *
 * Steps: voiceover (optional TTS) → music bed (optional, local licensed tracks only)
 *        → MP4 1080×1920 → cover.png → caption.txt
 *
 * Env:
 *   TTS_API_KEY          key for the provider in src/config.ts (VIDEO.TTS_PROVIDER). Missing = captions only.
 *   TTS_PROVIDER         optional override: elevenlabs | openai | google | none
 *   TTS_VOICE            optional override of VIDEO.TTS_VOICE
 *   BROWSER_EXECUTABLE   optional path to Chrome/Chromium (Remotion downloads its own otherwise)
 */
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const here = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const WPS = 2.6;
const log = (...a) => console.log('[video]', ...a);

/* ---------- which script ---------- */
const scriptsDir = path.join(here, 'scripts');
const arg = process.argv.slice(2).find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
const all = (await fs.readdir(scriptsDir)).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
if (!all.length) throw new Error('No scripts in video/scripts/');
const date = arg ?? all.at(-1).replace('.json', '');
const script = JSON.parse(await fs.readFile(path.join(scriptsDir, `${date}.json`), 'utf8'));
validate(script);
log(`script ${date}: ${script.scenes.length} scenes`);

/* ---------- config from src/config.ts (read-only) ---------- */
const configTs = await fs.readFile(path.join(here, '..', 'src', 'config.ts'), 'utf8').catch(() => '');
const cfg = (key) => configTs.match(new RegExp(`${key}:\\s*'([^']*)'`))?.[1];
const provider = (process.env.TTS_PROVIDER || cfg('TTS_PROVIDER') || 'none').toLowerCase();
const voiceName = process.env.TTS_VOICE || cfg('TTS_VOICE') || '';
const ttsKey = process.env.TTS_API_KEY || '';

/* ---------- voiceover ---------- */
const publicDir = path.join(here, 'public');
const voiceDir = path.join(publicDir, 'voice', date);
const voice = script.scenes.map(() => null);
const durations = [];

let ttsOn = provider !== 'none' && ttsKey;
if (!ttsOn) {
  log(provider === 'none' ? 'TTS_PROVIDER is none: rendering captions only.' : 'TTS_API_KEY not set: skipping voiceover, rendering captions only.');
}
if (ttsOn) await fs.mkdir(voiceDir, { recursive: true });

for (const [i, scene] of script.scenes.entries()) {
  let secs = estimate(scene);
  if (ttsOn) {
    try {
      const file = path.join(voiceDir, `${String(i).padStart(2, '0')}.mp3`);
      const audio = await tts(scene.voiceover);
      await fs.writeFile(file, audio);
      const d = probe(file);
      if (d) secs = Math.max(secs * 0.6, d + 0.5);
      voice[i] = path.relative(publicDir, file).split(path.sep).join('/');
    } catch (e) {
      log(`TTS failed on scene ${i + 1} (${e.message}). Falling back to captions only for the whole video.`);
      ttsOn = false;
      voice.fill(null);
    }
  }
  durations.push(Math.round(secs * FPS));
}
if (!ttsOn) {
  // keep estimated timings if voice was abandoned part-way
  script.scenes.forEach((s, i) => (durations[i] = Math.round(estimate(s) * FPS)));
}

/* ---------- music: only local tracks listed in music/LICENCES.md ---------- */
let music = null;
const musicDir = path.join(here, 'music');
const licences = await fs.readFile(path.join(musicDir, 'LICENCES.md'), 'utf8').catch(() => '');
const tracks = (await fs.readdir(musicDir).catch(() => []))
  .filter((f) => /\.(mp3|m4a|wav|aac|ogg)$/i.test(f))
  .filter((f) => {
    const ok = licences.includes(f);
    if (!ok) log(`music: skipping ${f} — not listed in video/music/LICENCES.md`);
    return ok;
  })
  .sort();
if (tracks.length) {
  const week = Math.floor(new Date(`${date}T12:00:00Z`).getTime() / (7 * 86400000));
  const pick = tracks[week % tracks.length];
  await fs.mkdir(path.join(publicDir, 'music'), { recursive: true });
  const dest = path.join(publicDir, 'music', `bed${path.extname(pick)}`);
  await fs.copyFile(path.join(musicDir, pick), dest);
  music = `music/bed${path.extname(pick)}`;
  log(`music: ${pick}`);
} else {
  log('music: no licensed tracks in video/music/ — rendering without music.');
}

const total = durations.reduce((a, b) => a + b, 0) / FPS;
log(`length ${total.toFixed(1)}s${total < 45 || total > 75 ? ' (outside the 45–75s target: adjust the script)' : ''}`);

/* ---------- render ---------- */
const outDir = path.join(here, 'out', date);
await fs.mkdir(outDir, { recursive: true });
const inputProps = { script, durations, voice, music };
const browserExecutable = process.env.BROWSER_EXECUTABLE || undefined;

log('bundling…');
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.ts'), publicDir });
const composition = await selectComposition({ serveUrl, id: 'Weekly', inputProps, browserExecutable });

const mp4 = path.join(outDir, `the-rank-${date}.mp4`);
log('rendering MP4…');
let last = -1;
await renderMedia({
  composition,
  serveUrl,
  codec: 'h264',
  outputLocation: mp4,
  inputProps,
  browserExecutable,
  crf: 20,
  pixelFormat: 'yuv420p',
  audioCodec: 'aac',
  chromiumOptions: { gl: 'swangle' },
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10);
    if (p !== last) {
      last = p;
      log(`  ${p * 10}%`);
    }
  },
});

// Cover: a frame from the first hotspot scene (or the intro)
const firstHot = script.scenes.findIndex((s) => s.type === 'hotspot');
const coverScene = firstHot >= 0 ? firstHot : 0;
const coverFrame = durations.slice(0, coverScene).reduce((a, b) => a + b, 0) + Math.min(45, durations[coverScene] - 1);
const cover = path.join(outDir, 'cover.png');
await renderStill({ composition, serveUrl, output: cover, frame: coverFrame, inputProps, browserExecutable, chromiumOptions: { gl: 'swangle' } });

const caption = [script.caption.hook, '', ...script.caption.lines, '', script.caption.hashtags.join(' ')].join('\n');
await fs.writeFile(path.join(outDir, 'caption.txt'), caption + '\n');
await fs.writeFile(
  path.join(outDir, 'render.json'),
  JSON.stringify({ date, seconds: total, voice: ttsOn ? provider : 'none', music: music ? path.basename(music) : null }, null, 2),
);
log(`done → ${path.relative(process.cwd(), outDir)}/ (MP4, cover.png, caption.txt)`);

/* ---------- helpers ---------- */
function estimate(s) {
  const words = s.voiceover.trim().split(/\s+/).length;
  const min = s.type === 'intro' ? 3 : s.type === 'outro' ? 3.5 : 4;
  return Math.max(min, words / WPS + 0.8);
}

function probe(file) {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
    return parseFloat(out.trim()) || null;
  } catch {
    return null;
  }
}

async function tts(text) {
  if (provider === 'elevenlabs') {
    const id = voiceName || 'JBFqnCBsd6RMkjVDRZzb'; // default voice id; set TTS_VOICE to a UK voice you like
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': ttsKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
    });
    if (!r.ok) throw new Error(`ElevenLabs ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
  }
  if (provider === 'openai') {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${ttsKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: voiceName || 'ash',
        input: text,
        instructions: 'Natural, friendly London accent. Conversational, like a driver talking to another driver. Not salesy.',
        response_format: 'mp3',
      }),
    });
    if (!r.ok) throw new Error(`OpenAI TTS ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
  }
  if (provider === 'google') {
    const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(ttsKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: 'en-GB', name: voiceName || 'en-GB-Neural2-B' },
        audioConfig: { audioEncoding: 'MP3', speakingRate: 1.05 },
      }),
    });
    if (!r.ok) throw new Error(`Google TTS ${r.status}`);
    return Buffer.from((await r.json()).audioContent, 'base64');
  }
  throw new Error(`Unknown TTS provider "${provider}"`);
}

function validate(s) {
  const types = new Set(['intro', 'hotspot', 'closure', 'rule', 'money', 'outro']);
  if (!Array.isArray(s.scenes) || !s.scenes.length) throw new Error('script.scenes missing');
  s.scenes.forEach((sc, i) => {
    if (!types.has(sc.type)) throw new Error(`scene ${i + 1}: unknown type ${sc.type}`);
    if (!sc.voiceover) throw new Error(`scene ${i + 1}: voiceover missing`);
    if (sc.type === 'hotspot' && (typeof sc.lat !== 'number' || typeof sc.lon !== 'number')) throw new Error(`scene ${i + 1}: lat/lon missing`);
  });
  if (!s.caption?.hook || !Array.isArray(s.caption.hashtags)) throw new Error('caption missing');
}

if (!existsSync(path.join(here, 'node_modules'))) log('Run `npm install` in video/ first.');
