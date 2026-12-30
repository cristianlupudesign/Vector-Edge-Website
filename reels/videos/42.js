/* Reel 42, weeding: the centres come out one by one. Under the last one sits the offcut, and it won't come out. */
window.VIDEO = (() => {
  const W = 1080, H = 1204, Z = 2.5, INK = '#14233C', DUR = 9, LAST = 6;
  const clamp = v => Math.max(0, Math.min(1, v)), io = v => (v = clamp(v)) * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;
  const key = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], io((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
  const spring = (t, from, amp, f = 4, d = 6.5) => t < from ? 0 : amp * Math.exp(-d * (t - from)) * Math.cos(2 * Math.PI * f * (t - from));
  // when each centre starts to lift, and where it lands
  const PULL = .34, OUT = [['P', .04, 640, 1010, .5], ['8a', .36, 210, 985, -.7], ['8b', .66, 400, 1085, .25], ['o', .96, 830, 1060, 1.1], ['6', 1.24, 520, 985, -.3], ['O', 1.62, 300, 1100, .4]];
  const WAKE = 2.12, P1 = [2.75, 3.4], P2 = [3.95, 4.75];
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  let letters, bits = {}, scene, A, B, C, last;

  function sign() {
    letters = cv(W * Z, H * Z); const g = letters.getContext('2d', { willReadFrequently: true }); g.scale(Z, Z); g.fillStyle = INK; g.textAlign = 'center';
    const row = (s, y) => { g.font = '700 100px Barlow'; const k = 900 / g.measureText(s).width * 100; g.font = `700 ${k}px Barlow`; g.fillText(s, W / 2, y); return k; };
    row('OPEN', 372); row('8 to 6', 700);
    // everything inside a letter that the outside can't reach is a centre
    const w = letters.width, h = letters.height, d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h), stack = new Int32Array(w * h);
    const fill = (s, v) => { let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, area = 0; stack[n++] = s; m[s] = v; while (n) { const p = stack[--n], x = p % w, y = (p - x) / w; area++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < w * h && !m[q] && d[q * 4 + 3] < 128) { m[q] = v; stack[n++] = q; } } return { x0, x1, y0, y1, area, v }; };
    fill(0, 1); const found = []; let v = 2; for (let i = 0; i < w * h; i++) if (!m[i] && d[i * 4 + 3] < 128) { const f = fill(i, v); if (f.area > 400) { found.push(f); v++; } }
    const top = found.filter(f => f.y1 < 372 * Z).sort((a, b) => a.x0 - b.x0), low = found.filter(f => f.y1 >= 372 * Z).sort((a, b) => a.x0 - b.x0), eight = low.slice(0, 2).sort((a, b) => a.y0 - b.y0);
    Object.entries({ O: top[0], P: top[1], '8a': eight[0], '8b': eight[1], o: low[2], 6: low[3] }).forEach(([k, f]) => {
      const pad = 6, x = f.x0 - pad, y = f.y0 - pad, bw = f.x1 - f.x0 + 2 * pad, bh = f.y1 - f.y0 + 2 * pad, mk = (colour, cut) => { const c = cv(bw, bh), q = c.getContext('2d'), im = q.createImageData(c.width, c.height);
        for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { let near = 0; for (let b = -2; b <= 2 && !near; b++) for (let a = -2; a <= 2; a++) if (m[(y + j + b) * w + x + i + a] === f.v) { near = 1; break; } if (near) im.data[(j * c.width + i) * 4 + 3] = 255 - d[((y + j) * w + x + i) * 4 + 3]; }
        q.putImageData(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = colour; q.fillRect(0, 0, c.width, c.height);
        if (cut) { q.globalCompositeOperation = 'destination-out'; const s = 1.5 * Z; for (let a = 0; a < 8; a++) q.drawImage(letters, -x + s * Math.cos(a * Math.PI / 4), -y + s * Math.sin(a * Math.PI / 4)); } return c; };
      bits[k] = { x: x / Z, y: y / Z, w: bw / Z, h: bh / Z, gap: mk('#7F95C2'), face: mk(INK, 1), back: mk('#AEBBD3', 1) }; });
  }

  // one centre: rolls back from its top right, turns over and drops
  function centre(g, t, [k, t0, lx, ly, spin]) {
    const b = bits[k], c = [b.x + b.w / 2, b.y + b.h / 2], a = -.75, half = (b.w * Math.abs(Math.cos(a)) + b.h * Math.abs(Math.sin(a))) / 2, p = (t - t0) / PULL;
    if (p <= 0) { g.drawImage(b.gap, b.x, b.y, b.w, b.h); g.drawImage(b.face, b.x, b.y, b.w, b.h); return; }
    const at = v => half - v * 2 * half;
    if (p < 1) { const v = p * p * .35 + p * .65, q = at(v); g.save(); g.translate(b.x, b.y); g.scale(1 / Z, 1 / Z); PICS.peel(g, b.face, { ang: a, at: [(b.w / 2 + q * Math.cos(a)) * Z, (b.h / 2 + q * Math.sin(a)) * Z], r: Math.min(13, half * .32) * Z, back: '#AEBBD3', k: .45 }); g.restore(); return; }
    const e = t - t0 - PULL, T = .42, u = clamp(e / T), s = [c[0] - 2 * half * Math.cos(a), c[1] - 2 * half * Math.sin(a)], x = mix(s[0], lx, u), y = s[1] - 190 * u * (1 - u) * 1.6 + (ly - s[1]) * u * u, turn = spin * 2.4 * u, air = 1 - u;
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(1, 1 - .45 * Math.sin(Math.PI * u) ** 2); g.transform(-Math.cos(2 * a), -Math.sin(2 * a), -Math.sin(2 * a), Math.cos(2 * a), 0, 0);
    g.shadowColor = 'rgba(0,16,46,.32)'; g.shadowBlur = 6 + 26 * air; g.shadowOffsetY = 3 + 20 * air; g.drawImage(b.back, -b.w / 2, -b.h / 2, b.w, b.h); g.restore();
  }

  // how the offcut feels at each moment
  function mood(t) {
    const pull = (a, b, amp) => t < a || t >= b ? 0 : amp * io((t - a) / (b - a - .12));
    const s1 = pull(P1[0], P1[1], -.85), s2 = pull(P2[0], P2[1], -1.55), back1 = spring(t, P1[1], -.85, 3.6, 7), back2 = t < P2[1] ? 0 : spring(t, P2[1], -1.2, 3.4, 5.5);
    const wake = t < WAKE ? .8 : spring(t, WAKE, .8, 2.6, 7), sleep = key(t, [[5.45, 0], [5.8, .42]]);
    return { squash: Math.min(1.1, wake + s1 + s2 + (t < P2[0] ? back1 : 0) + back2 + sleep), bend: key(t, [[P1[0], 0], [P1[1], -.16], [P1[1] + .02, 0], [P2[0], 0], [P2[1], .2], [P2[1] + .02, 0]]) + spring(t, P1[1], -.2, 2.7, 5) * (t < P2[0]) + spring(t, P2[1], .34, 2.4, 4.5),
      curl: key(t, [[P1[0], .32], [P1[0] + .15, .12], [P1[1], .08], [P1[1] + .08, .3], [P2[0], .3], [P2[0] + .15, .1], [P2[1], .05], [P2[1] + .08, .32]]), lid: Math.max(key(t, [[WAKE + .08, 1], [WAKE + .22, 0]]), key(t, [[P1[1] - .02, 0], [P1[1] + .05, 1], [P1[1] + .16, 1], [P1[1] + .24, 0]]), key(t, [[P2[1] - .02, 0], [P2[1] + .05, 1], [P2[1] + .2, 1], [P2[1] + .3, 0]]), key(t, [[5.4, 0], [5.62, 1]])),
      look: [key(t, [[WAKE + .2, 0], [WAKE + .32, -.8], [WAKE + .42, -.8], [WAKE + .54, .8], [P1[0], .3], [P1[0] + .15, 0], [P2[1] + .35, 0]]), key(t, [[P1[0], 0], [P1[0] + .15, -.8], [P1[1], -.9], [P1[1] + .3, 0], [P2[0], 0], [P2[0] + .15, -.8], [P2[1], -.6], [P2[1] + .35, 0]])],
      brow: t < P1[0] ? null : t < P1[1] ? -1 : t < 5.38 ? 1 : null };
  }

  function draw(t) {
    A.style.display = t < 2.3 ? '' : 'none'; B.style.display = t >= 2.3 && t < LAST ? '' : 'none'; C.style.display = t >= LAST ? '' : 'none';
    if (t >= LAST) return drawLast(t - LAST);
    const host = t < 2.3 ? A : B, g = scene.getContext('2d'); if (scene.parentNode !== host) host.insertBefore(scene, host.querySelector('.k-cap'));
    const O = bits.O, cx = O.x + O.w / 2, cy = O.y + O.h / 2, z = key(t, [[1.92, 1], [2.55, 2.1]]), v = (z - 1) / 1.1, foot = O.y + O.h - 7, s = O.w / 100;
    g.setTransform(1, 0, 0, 1, 0, 0); PICS.backing(g);
    g.setTransform(z, 0, 0, z, mix(cx, 470, v) - cx * z, mix(cy, 350, v) - cy * z);
    const last = OUT[5], under = t > last[1] && t < last[1] + PULL + .04, him = () => CAST.offcut(g, { x: cx + 2, y: foot, s, ...mood(t) });
    if (under) { g.save(); g.beginPath(); g.rect(O.x - 4, O.y - 4, O.w + 8, O.h + 8); g.clip(); him(); g.restore(); }
    g.save(); g.shadowColor = 'rgba(0,16,46,.28)'; g.shadowBlur = 4 * z; g.shadowOffsetY = 2 * z; g.drawImage(letters, 0, 0, W, H); g.restore();
    if (t >= last[1] + PULL + .04) him();
    OUT.forEach(o => centre(g, t, o));
  }

  // the last frame: the same sign on the window, and the offcut still in its O
  function drawLast(t) {
    const k = .74, ox = W / 2 - W / 2 * k, oy = 40, O = bits.O, off = clamp((t - .1) / .95), tape = 1 - (off * off * .6 + off * .4), blink = Math.max(key(t, [[1.5, 0], [1.56, 1], [1.62, 1], [1.7, 0]]), t < .75 ? 1 : key(t, [[.75, 1], [.9, 0]]));
    const p = PICS.shop({ tape: tape > .001 ? tape : 0, onGlass: g => { g.drawImage(letters, ox, oy, W * k, H * k); CAST.offcut(g, { x: ox + (O.x + O.w / 2 + 2) * k, y: oy + (O.y + O.h - 7) * k, s: O.w / 100 * k, lid: blink, squash: key(t, [[.75, .42], [1, 0]]), look: [0, key(t, [[1.05, 0], [1.2, -.9], [2, -.9], [2.2, 0]])], curl: key(t, [[1.7, .32], [1.95, .42], [2.3, .32]]) }); } });
    const g = this.end.getContext('2d'); g.drawImage(p, 0, 0);
  }

  async function load() {
    await PICS.load(); sign(); scene = cv(W, H); const end = cv(W, H); drawLast = drawLast.bind({ end });
    A = REEL({ h: 'Out come|<b>the centres</b>', pic: scene }); B = REEL({ h: 'One piece|<b>won’t come out</b>', pic: cv(1, 1) }); B.querySelector('canvas').remove(); C = REEL({ kind: 'last', h: 'Send a photo|<b>of your window</b>', t: 'vectoredge.co.uk', pic: end });
    // the label is put in after the picture, so B needs its own
    if (!B.querySelector('.k-cap')) B.insertAdjacentHTML('beforeend', '<div class="k-cap">Example design</div>');
    const st = document.getElementById('stage'); st.append(A, B, C); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); draw(0); return { dur: DUR, sounds };
  }
  const sounds = [...OUT.map(([k, t]) => ({ kind: 'tear', t, dur: PULL, size: k === 'O' ? 1 : .6 })), ...OUT.map(([, t]) => ({ kind: 'drop', t: t + PULL + .42 })).filter(s => s.t < 2.3),
    { kind: 'stretch', t: P1[0], dur: P1[1] - P1[0], size: .6 }, { kind: 'snap', t: P1[1], size: .7 }, { kind: 'stretch', t: P2[0], dur: P2[1] - P2[0], size: 1 }, { kind: 'snap', t: P2[1], size: 1 }, { kind: 'tape', t: LAST + .1, dur: .95 }];
  return { load, draw };
})();
