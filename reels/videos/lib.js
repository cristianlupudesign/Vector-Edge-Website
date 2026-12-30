/* What every reel shares: scenes that follow each other with a straight cut, easing, the fitting tape, and the offcut's hop. Times in seconds. */
window.LIB = (() => {
  const W = 1080, H = 1204, clamp = v => Math.max(0, Math.min(1, v)), io = v => (v = clamp(v)) * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;
  // a value that eases from one [time, value] to the next
  const key = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], io((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
  const spring = (t, from, amp, f = 3.4, d = 6.5) => t < from ? 0 : amp * Math.exp(-d * (t - from)) * Math.cos(2 * Math.PI * f * (t - from));
  const blink = (t, ...at) => Math.max(0, ...at.map(a => key(t, [[a, 0], [a + .06, 1], [a + .11, 1], [a + .19, 0]])));
  const cv = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // how far the tape is off: slow at first, then it keeps its speed until it has left the picture
  const pull = (t, t0, t1) => { const u = (t - t0) / (t1 - t0); return u <= 0 ? 0 : u <= 1 ? u * .4 + u * u * .6 : 1 + (u - 1) * 1.6; };
  // tape over the box [x, y, w, h], off = 0 (all on) to 1 (all off, then on its way out), rolled back from the top left. under = a layer that comes off with it
  function tape(g, [x, y, w, h], off, { a = .66, r = 44, flat = .62, under } = {}) {
    const far = w * Math.cos(a) + h * Math.sin(a); if (off > 1) { const go = (off - 1) * 2 * far; if (go > 1700) return; g.save(); g.translate(go * Math.cos(a), go * Math.sin(a)); tape(g, [x, y, w, h], .9995, { a, r, flat, under }); g.restore(); return; }
    const sheet = PICS.layer(q => { q.fillStyle = '#E4E9F1'; q.fillRect(x, y, w, h); }), d = far * (1 - off);
    if (off <= 0) { if (under) g.drawImage(under, 0, 0); g.save(); g.globalAlpha = flat; g.drawImage(sheet, 0, 0); g.restore(); return; }
    PICS.peel(g, sheet, { ang: Math.PI + a, at: [x + w - d * Math.cos(a), y + h - d * Math.sin(a)], r, back: '#F4F6FA', flat, under });
  }
  // where a point of the tape is once the tape is off that far
  function onFlap([x, y, w, h], off, [px, py], { a = .66, r = 44 } = {}) { const far = w * Math.cos(a) + h * Math.sin(a), s = far * off - ((px - x) * Math.cos(a) + (py - y) * Math.sin(a)), go = s <= 0 ? 0 : s < Math.PI * r ? s - r * Math.sin(s / r) : 2 * s - Math.PI * r; return [px + go * Math.cos(a), py + go * Math.sin(a)]; }
  // the same tape on its way in: dx to go, letters drawn by f and lying under the tape, so nothing changes when it lands
  function arrive(g, [x, y, w, h], dx, f, flat = .62) { const air = clamp(Math.abs(dx) / 90), sheet = a => { g.globalAlpha = a; g.fillStyle = '#E4E9F1'; g.fillRect(x, y, w, h); }; g.save(); g.translate(dx, 0); g.save(); g.shadowColor = `rgba(0,16,46,${.45 * air})`; g.shadowBlur = 34 * air; g.shadowOffsetY = 20 * air; sheet(.6 * air); g.restore(); f(g); sheet(flat); g.restore(); }
  // old letters coming off: the layer rolls back from the right, then leaves the picture on the left
  function strip(g, layer, [x, y, w, h], off, { a = -.32, r = 20, k = .5, under, back = '#AEBBD3' } = {}) { const far = w * Math.cos(a) + h * Math.sin(-a) + 60, d = far * Math.min(off, 1) - 30, go = Math.max(0, off - 1) * 2 * far; if (go > 1500) return; g.save(); g.translate(-go * Math.cos(a), -go * Math.sin(a)); PICS.peel(g, layer, { ang: a, at: [x + w - d * Math.cos(a), y - d * Math.sin(a)], r, back, k, under }); g.restore(); }
  // the offcut comes off and sticks again somewhere else: down first, then across, then up, so it goes round what is between
  const hop = (t, t0, t1, a, b, dip) => { const u = clamp((t - t0) / (t1 - t0)), up = Math.sin(Math.PI * u); return { x: mix(a[0], b[0], io((u - .2) / .6)), y: mix(a[1], b[1], u) + dip * up ** .7, lift: up * .8 }; };
  // several moments in one frame, for anything that moves fast
  // each step is drawn whole first and then laid on, so a thing in front keeps its colour
  let step; function smear(g, n, f) { if (n < 2) return f(0, g); step = step || cv(W, H); const q = step.getContext('2d'); for (let i = 0; i < n; i++) { q.clearRect(0, 0, W, H); f(i / n, q); g.save(); g.globalAlpha = 1 / (i + 1); g.drawImage(step, 0, 0); g.restore(); } }
  // scenes: { at, reel: {h, t, ...}, draw(g, time since this scene started, its element) }
  function film({ dur, scenes, sounds, ready, drive, cover }) {
    async function load() {
      await PICS.load(); if (ready) await ready(); const st = document.getElementById('stage');
      scenes.forEach(s => { s.pic = cv(); s.el = REEL({ ...s.reel, pic: s.pic }); st.append(s.el); }); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode()));
      for (const s of scenes) for (const n of s.el.querySelectorAll('h1, h1 .hi, .k-t')) { const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.right > 1080 - 60) throw new Error('too wide: ' + n.textContent + ' ' + Math.round(b.right)); }
      draw(0); return { dur, sounds, drive, cover };
    }
    function draw(t) { const i = scenes.reduce((k, s, j) => t >= s.at - 1e-6 ? j : k, 0); scenes.forEach((s, j) => { s.el.style.display = i === j ? '' : 'none'; }); const s = scenes[i], g = s.pic.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.save(); s.draw(g, t - s.at, s.el); g.restore(); }
    return { load, draw };
  }
  return { W, H, clamp, io, mix, key, spring, blink, cv, pull, onFlap, tape, arrive, strip, hop, smear, film };
})();
