/* Daily scenes: a calm painted background for "Today's word".
   The same scene all day (seeded by the date), a new one tomorrow.
   No image files, everything is drawn on a canvas. */
(function () {
  'use strict';

  function rng(seedStr) {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  const PAL = {
    dawn:   { sky: ['#F7D9C4', '#F2C4A8', '#E8B9A0'], hills: ['#D8C3A5', '#A8B89A', '#5F7354'], sun: '#FFF0C8', ink: '#38312A' },
    lake:   { sky: ['#DCE6EE', '#C9D7E6', '#F2C4A8'], hills: ['#9FB3C8', '#7D8FA8'], water: '#B8C9DA', sun: '#FFF6E0', ink: '#38312A' },
    meadow: { sky: ['#FBEBD5', '#F6E2C8', '#E8EFD9'], hills: ['#C7D3B4', '#A8B89A', '#8DA07F'], sun: '#FFE7B0', ink: '#38312A' },
    clouds: { sky: ['#EEF2F1', '#DCE6EA', '#F6DCCB'], hills: ['#B9C7C4'], sun: '#FFF3DA', ink: '#38312A' },
    night:  { sky: ['#1D1F26', '#2A2724', '#4A3B31'], hills: ['#3A3129', '#2F2822', '#221D19'], sun: '#FFF0C8', ink: '#F3EBDF' },
  };
  const KINDS = Object.keys(PAL);

  function kindFor(key) { return KINDS[Math.floor(rng('kind' + key)() * KINDS.length)]; }

  function draw(cv, key, opts = {}) {
    const w = cv.width, h = cv.height, x = cv.getContext('2d');
    const r = rng('scene' + key);
    const kind = opts.kind || kindFor(key);
    const P = PAL[kind];
    const t = opts.t || 0; // drift phase, 0..1

    const sky = x.createLinearGradient(0, 0, 0, h);
    P.sky.forEach((c, i) => sky.addColorStop(i / (P.sky.length - 1), c));
    x.fillStyle = sky; x.fillRect(0, 0, w, h);

    if (kind === 'night') {
      for (let i = 0; i < 140; i++) {
        const sx = r() * w, sy = r() * h * .7, s = r() * 1.6 + .3;
        x.globalAlpha = .4 + .6 * Math.abs(Math.sin(i + t * 6.28));
        x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(sx, sy, s * w / 400, 0, 7); x.fill();
      }
      x.globalAlpha = 1;
      const mx = w * (.2 + r() * .6), my = h * (.14 + r() * .1), mr = w * .07;
      const g = x.createRadialGradient(mx, my, mr * .5, mx, my, mr * 4); g.addColorStop(0, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = P.sun; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
    } else {
      const sx = w * (.15 + r() * .7), sy = h * (.2 + r() * .15), sr = w * (.09 + r() * .05);
      const g = x.createRadialGradient(sx, sy, sr * .3, sx, sy, sr * 3.5); g.addColorStop(0, 'rgba(255,240,200,.75)'); g.addColorStop(1, 'rgba(255,240,200,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = P.sun; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill();
    }

    // soft clouds
    const nClouds = kind === 'clouds' ? 9 : kind === 'night' ? 2 : 4;
    for (let i = 0; i < nClouds; i++) {
      const cx = ((r() * 1.4 - .2) + t * (.04 + r() * .04)) % 1.2 * w, cy = h * (.08 + r() * (kind === 'clouds' ? .55 : .3)), cw = w * (.18 + r() * .25);
      x.fillStyle = kind === 'night' ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.55)';
      for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * cw * .18, cy + Math.sin(k * 1.7) * cw * .04, cw * .22, cw * .12, 0, 0, 7); x.fill(); }
    }

    // hills
    const base = kind === 'lake' ? .55 : kind === 'clouds' ? .82 : .58;
    P.hills.forEach((col, i) => {
      const y0 = h * (base + i * .1), amp = h * (.035 - i * .006), ph = r() * 6.28, fr = 1.2 + r() * 1.5;
      x.fillStyle = col; x.beginPath(); x.moveTo(0, h);
      for (let k = 0; k <= 48; k++) { const px = k / 48 * w; x.lineTo(px, y0 + Math.sin(k / 48 * 6.28 * fr + ph) * amp + Math.sin(k / 48 * 20 + ph) * amp * .15); }
      x.lineTo(w, h); x.fill();
    });

    if (kind === 'lake') {
      const wy = h * .68;
      const wg = x.createLinearGradient(0, wy, 0, h); wg.addColorStop(0, P.water); wg.addColorStop(1, '#9FB3C8');
      x.fillStyle = wg; x.fillRect(0, wy, w, h - wy);
      x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = Math.max(1, w / 400);
      for (let i = 0; i < 14; i++) { const ly = wy + (h - wy) * r(), lx = w * r(), lw = w * (.05 + r() * .12); x.beginPath(); x.moveTo(lx + Math.sin(t * 6.28 + i) * 6, ly); x.lineTo(lx + lw, ly); x.stroke(); }
    }
    if (kind === 'meadow') {
      const cols = ['#F2C4A8', '#FFFBF4', '#C9D7E6', '#FFD696'];
      for (let i = 0; i < 70; i++) { x.fillStyle = cols[i % 4]; x.beginPath(); x.arc(w * r(), h * (.72 + r() * .28), (1.5 + r() * 2.5) * w / 400, 0, 7); x.fill(); }
    }
    if (kind === 'night' || kind === 'dawn') {
      // a little lantern glowing on the hill
      const lx = w * (.2 + r() * .6), ly = h * (base + .12);
      const lg = x.createRadialGradient(lx, ly, 1, lx, ly, w * .09); lg.addColorStop(0, 'rgba(255,214,150,.9)'); lg.addColorStop(1, 'rgba(255,214,150,0)');
      x.fillStyle = lg; x.fillRect(lx - w * .1, ly - w * .1, w * .2, w * .2);
      x.fillStyle = '#F2C4A8'; x.fillRect(lx - w * .01, ly - w * .015, w * .02, w * .03);
    }
    return kind;
  }

  function wrap(x, text, maxW) {
    const words = text.split(/\s+/), lines = []; let line = '';
    for (const wd of words) { const test = line ? line + ' ' + wd : wd; if (x.measureText(test).width > maxW && line) { lines.push(line); line = wd; } else line = test; }
    if (line) lines.push(line);
    return lines;
  }

  // A shareable picture of today's word. Nothing personal is in it.
  function picture(key, text, sub) {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
    const kind = draw(cv, key);
    const x = cv.getContext('2d');
    const scrim = x.createLinearGradient(0, 0, 0, cv.height);
    const dark = kind === 'night';
    scrim.addColorStop(0, dark ? 'rgba(24,19,16,.15)' : 'rgba(255,251,244,.05)');
    scrim.addColorStop(.5, dark ? 'rgba(24,19,16,.45)' : 'rgba(255,251,244,.55)');
    scrim.addColorStop(1, dark ? 'rgba(24,19,16,.15)' : 'rgba(255,251,244,.05)');
    x.fillStyle = scrim; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = PAL[kind].ink; x.textAlign = 'center';
    let size = 64; x.font = `500 ${size}px Fraunces, Georgia, serif`;
    let lines = wrap(x, text, 860);
    while (lines.length > 7 && size > 40) { size -= 4; x.font = `500 ${size}px Fraunces, Georgia, serif`; lines = wrap(x, text, 860); }
    const lh = size * 1.35, top = cv.height / 2 - (lines.length * lh) / 2;
    lines.forEach((l, i) => x.fillText(l, cv.width / 2, top + i * lh + size));
    if (sub) { x.font = `700 36px Nunito, sans-serif`; x.fillText(sub, cv.width / 2, top + lines.length * lh + 70); }
    x.font = `600 30px Nunito, sans-serif`; x.globalAlpha = .7; x.fillText('Lantern', cv.width / 2, cv.height - 60); x.globalAlpha = 1;
    return cv;
  }

  window.LanternScenes = { draw, picture, kindFor };
})();
