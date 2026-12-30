/* Workshop sounds, made from numbers: tear, drop, stretch, snap, tape. Returns a 48 kHz stereo wav. */
const SR = 48000;
module.exports = (list, dur, drive = 0) => { // drive = brings the quiet sounds up to the loud ones
  const N = Math.round(SR * dur), mix = new Float32Array(N); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
  // a filter that lets one band through; its middle can move
  const band = () => { let a = 0, b = 0; return (x, f, q) => { const k = 2 * Math.sin(Math.PI * Math.min(f, SR / 6.5) / SR); b += k * a; const h = x - b - a / q; a += k * h; return a; }; };
  const add = (t, d, f) => { const s = Math.round(t * SR), n = Math.round(d * SR); for (let i = 0; i < n && s + i < N; i++) mix[s + i] += f(i / SR, i / n, i); }, edge = (u, a, r) => Math.min(1, u / a, (1 - u) / r);
  const make = {
    // vinyl leaving its paper: many tiny clicks that come faster
    tear: ({ t, dur, size }) => { const f = band(), g = band(); let next = 0, amp = 0; add(t, dur, (s, u) => { if (s >= next) { amp = .5 + .5 * Math.abs(rnd()); next = s + 1 / (90 + 240 * u) * (.6 + .8 * Math.abs(rnd())); } amp *= .9965; const x = rnd(); return size * edge(u, .06, .12) * (f(x * amp, 1900 + 2600 * u, 1.6) * .5 + g(x * .12, 5200, .9) * .35); }); },
    drop: ({ t }) => { const f = band(); add(t, .09, (s, u) => f(rnd(), 320, .8) * .16 * Math.exp(-u * 6)); },
    // rubbery creak while it is pulled: slow pulses that rise
    stretch: ({ t, dur, size }) => { const f = band(), g = band(); let ph = 0; add(t, dur, (s, u) => { ph += (46 + 120 * u * u) / SR; const p = ph % 1, x = p < .06 ? 1 : -.06; return size * edge(u, .15, .02) * (.35 + .65 * u) * (f(x, 620 + 900 * u, 6) * .22 + g(rnd() * (p < .12), 2600, 2) * .1); }); },
    // back on the paper: a slap, then a short wobble
    snap: ({ t, size }) => { const f = band(); let ph = 0; add(t, .34, (s, u) => { ph += (190 * Math.exp(-s * 5) + 70) / SR; return size * (f(rnd(), 1500, .8) * .8 * Math.exp(-s * 75) + Math.sin(2 * Math.PI * ph) * .42 * Math.exp(-s * 13) * (.75 + .25 * Math.cos(2 * Math.PI * 13 * s)) * edge(u, .004, .2)); }); },
    tape: ({ t, dur }) => { const f = band(), g = band(); let next = 0, amp = 0; add(t, dur, (s, u) => { if (s >= next) { amp = .45 + .55 * Math.abs(rnd()); next = s + 1 / (60 + 260 * u * u) * (.6 + .8 * Math.abs(rnd())); } amp *= .996; const x = rnd(); return edge(u, .05, .1) * (.5 + .5 * u) * (f(x * amp, 1100 + 2300 * u, 1.3) * .5 + g(x * .1, 4300, .9) * .3); }); }
  };
  // vinyl laid flat with a hand
  make.pat = ({ t, size = 1 }) => { const f = band(), g = band(); add(t, .16, s => size * (f(rnd(), 420, .9) * .7 * Math.exp(-s * 38) + g(rnd(), 1700, .8) * .35 * Math.exp(-s * 90))); };
  // paper or a box sliding past
  make.slide = ({ t, dur, size = 1 }) => { const f = band(); add(t, dur, (s, u) => size * Math.sin(Math.PI * u) ** 2 * f(rnd(), 500 + 900 * Math.sin(Math.PI * u), .8) * .2); };
  // the phone: a key, and the dead tone of a number that does not exist
  const HZ = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], 0: [941, 1336] };
  make.key = ({ t, key }) => add(t, .1, (s, u) => edge(u, .08, .15) * .045 * (Math.sin(2 * Math.PI * HZ[key][0] * s) + Math.sin(2 * Math.PI * HZ[key][1] * s)));
  make.dead = ({ t, dur }) => add(t, dur, (s, u) => edge(u, .02, .06) * .028 * Math.sin(2 * Math.PI * 400 * s));
  // vinyl rubbing on paint: the offcut moving
  make.squeak = ({ t, size = 1, up = 1 }) => { let ph = 0; add(t, .1, (s, u) => { ph += (up > 0 ? 620 + 520 * u : 1100 - 480 * u) / SR; return size * Math.sin(Math.PI * u) ** 2 * .13 * (Math.sin(2 * Math.PI * ph) + .35 * Math.sin(6 * Math.PI * ph)); }); };
  make.tick = ({ t, size = 1 }) => { const f = band(); add(t, .03, s => size * f(rnd(), 2600, 3) * .35 * Math.exp(-s * 220)); };
  list.forEach(e => make[e.kind](e)); let top = 0; for (const v of mix) top = Math.max(top, Math.abs(v)); const k = top ? .7 / top : 0, out = Buffer.alloc(44 + N * 4);
  out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const x = mix[i] * k, v = Math.round((drive ? .7 * Math.tanh(x / .7 * drive) / Math.tanh(drive) : x) * 32767); out.writeInt16LE(v, 44 + i * 4); out.writeInt16LE(v, 46 + i * 4); } return out;
};
