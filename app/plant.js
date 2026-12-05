/* The lantern plant: grows a little every day someone checks in.
   It only ever grows. It never wilts, never resets, and never shows a number. */
(function () {
  'use strict';

  // Cumulative check-in days at which each stage is reached (front-loaded so growth shows early).
  const STAGES = [1, 2, 3, 5, 7, 10, 14, 18, 23, 29, 36, 45];
  const LINES = {
    grow: ['A new leaf opened.', "It's reaching for the light.", 'It grew a little taller today.', 'Look, a new little branch.', 'It stretched toward the window.'],
    bud: ['A bud appeared.', 'Something is getting ready to bloom.'],
    bloom: ['It bloomed.', 'A flower opened, just like that.'],
    full: ["It's in full bloom.", 'It glows now. You did that, a day at a time.'],
    water: ['Pip gave it a little water.', 'It looks happy you stopped by.', 'It swayed a little when you arrived.', 'Pip says it likes the company.'],
    back: ['Look, it kept growing toward the window.'],
  };
  const KINDS = {
    lantern: { name: 'Lantern tree', bloom: '#F2B38F', bloom2: '#F4D58D', fruit: '#E9A65A' },
    lemon: { name: 'Little lemon tree', bloom: '#FFFBF4', bloom2: '#F4D58D', fruit: '#F2D16B' },
    blossom: { name: 'Cherry blossom', bloom: '#F4C7BC', bloom2: '#FBE3DC', fruit: '#E9A0A0' },
  };

  function stageFor(days) { let s = 0; for (let i = 0; i < STAGES.length; i++) if (days >= STAGES[i]) s = i + 1; return s; }

  function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

  function season(d = new Date()) {
    const m = d.getMonth();
    return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter';
  }

  // Returns an SVG string. viewBox 0 0 200 240; pot sits at the bottom.
  function svg(stage, kind = 'lantern', seed = 7, opts = {}) {
    const K = KINDS[kind] || KINDS.lantern;
    const r = rng(seed);
    const sea = opts.season || season();
    const leafA = '#8DB585', leafB = '#B5D1A1', autumnLeaf = '#D9A766';
    const stem = stage >= 7 ? '#9C7A5B' : '#6F9A6B';
    const parts = [];
    const potTop = 196;

    // glow behind a full-grown plant
    if (stage >= 12) parts.push(`<circle cx="100" cy="95" r="80" fill="url(#pglow)"/>`);

    if (stage >= 1 && stage < 2) {
      // a little soil mound with a seed just peeking out
      parts.push(`<ellipse cx="100" cy="${potTop - 8}" rx="18" ry="7" fill="#8A6A4F"/>`);
      parts.push(`<ellipse cx="100" cy="${potTop - 14}" rx="6" ry="8" fill="#C9A27A" transform="rotate(-18 100 ${potTop - 14})"/>`);
      parts.push(`<path d="M101 ${potTop - 21} q 2 -6 7 -7" stroke="#8DB585" stroke-width="2.5" fill="none" stroke-linecap="round"/>`);
    }

    // stem height grows with stage
    const h = stage < 2 ? 0 : [0, 0, 18, 30, 46, 62, 76, 92, 104, 114, 122, 128, 132][stage];
    const topY = potTop - h;
    const sway = (r() - .5) * 10;
    if (h > 0) {
      const w = stage >= 7 ? 7 : stage >= 4 ? 4.5 : 3;
      parts.push(`<path class="pl-stem" d="M100 ${potTop} C ${100 + sway} ${potTop - h * .4}, ${100 - sway} ${potTop - h * .7}, 100 ${topY}" stroke="${stem}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`);
    }

    const leaf = (x, y, ang, s, col) => `<path d="M0 0 C ${6 * s} ${-6 * s}, ${16 * s} ${-6 * s}, ${22 * s} 0 C ${16 * s} ${6 * s}, ${6 * s} ${6 * s}, 0 0 Z" transform="translate(${x} ${y}) rotate(${ang})" fill="${col}"/>`;
    const leafCol = () => (sea === 'autumn' && r() < .35 ? autumnLeaf : r() < .5 ? leafA : leafB);

    // branches from stage 6
    const branches = [];
    if (stage >= 6) {
      const n = stage >= 10 ? 4 : stage >= 8 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const y = potTop - h * (.45 + i * .13);
        const dir = i % 2 ? 1 : -1;
        const len = 22 + r() * 14 + (stage - 6) * 3;
        const ex = 100 + dir * len, ey = y - 14 - r() * 10;
        branches.push([ex, ey]);
        parts.push(`<path d="M100 ${y} Q ${100 + dir * len * .5} ${y - 4}, ${ex} ${ey}" stroke="${stem}" stroke-width="${stage >= 8 ? 4 : 3}" fill="none" stroke-linecap="round"/>`);
      }
      if (stage === 6) branches.forEach(([x, y], i) => { parts.push(leaf(x, y, i % 2 ? -20 : -160, .7, leafA), leaf(x, y, i % 2 ? -70 : -110, .6, leafB)); });
    }

    // leaves
    if (stage >= 2) {
      const pairs = Math.min(1 + Math.floor(stage / 2), 6);
      for (let i = 0; i < pairs; i++) {
        const y = potTop - h * ((i + 1) / (pairs + 1)) - 4;
        const s = stage >= 7 ? .9 : .75;
        parts.push(leaf(100, y, -150 - r() * 25, s, leafCol()), leaf(100, y - 3, -30 + r() * 25, s, leafCol()));
      }
      parts.push(leaf(100, topY + 2, -110, .7, leafB), leaf(100, topY + 2, -70, .7, leafA));
    }
    // crown of foliage from stage 7
    if (stage >= 7) {
      const blobs = stage >= 10 ? 9 : stage >= 8 ? 7 : 5;
      const cy = topY + 12, spread = 26 + (stage - 7) * 6;
      for (let i = 0; i < blobs; i++) {
        const a = (i / blobs) * Math.PI * 2, rad = spread * (.55 + r() * .45);
        parts.push(`<circle cx="${100 + Math.cos(a) * rad}" cy="${cy + Math.sin(a) * rad * .6}" r="${14 + r() * 8 + (stage - 7) * 1.5}" fill="${leafCol()}" opacity=".95"/>`);
      }
      branches.forEach(([x, y]) => parts.push(`<circle cx="${x}" cy="${y}" r="${12 + r() * 6}" fill="${leafCol()}"/>`));
    }
    // buds, blooms, fruit
    const spots = [];
    const cy = topY + 12, spread = 26 + Math.max(0, stage - 7) * 6;
    for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, rad = spread * (.3 + r() * .8); spots.push([100 + Math.cos(a) * rad, cy + Math.sin(a) * rad * .6]); }
    branches.forEach((b) => spots.push(b));
    if (stage === 8) spots.slice(0, 3).forEach(([x, y]) => parts.push(`<ellipse cx="${x}" cy="${y}" rx="3.5" ry="5" fill="${K.bloom}" stroke="#6F9A6B" stroke-width="1"/>`));
    if (stage >= 9) {
      const n = stage >= 11 ? 10 : stage >= 10 ? 6 : 3;
      spots.slice(0, n).forEach(([x, y], i) => {
        const c = i % 2 ? K.bloom : K.bloom2;
        for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; parts.push(`<circle cx="${x + Math.cos(a) * 4}" cy="${y + Math.sin(a) * 4}" r="3.6" fill="${c}"/>`); }
        parts.push(`<circle cx="${x}" cy="${y}" r="2.2" fill="#E9A65A"/>`);
      });
    }
    if (stage >= 12) {
      spots.slice(10, 15).forEach(([x, y]) => {
        parts.push(`<circle cx="${x}" cy="${y + 8}" r="9" fill="${K.fruit}" opacity=".35"/>`);
        parts.push(`<rect x="${x - 3.5}" y="${y + 3}" width="7" height="10" rx="3" fill="${K.fruit}"/>`);
      });
    }

    // the pot (drawn last so it sits in front)
    parts.push(`<path d="M68 ${potTop} L132 ${potTop} L124 ${potTop + 36} Q100 ${potTop + 42} 76 ${potTop + 36} Z" fill="#C98B6B"/>`);
    parts.push(`<rect x="64" y="${potTop - 6}" width="72" height="10" rx="5" fill="#B87A5C"/>`);
    parts.push(`<ellipse cx="100" cy="${potTop - 1}" rx="30" ry="3" fill="#8A6A4F"/>`);
    if (sea === 'winter') parts.push(`<path d="M66 ${potTop - 5} q8 -5 16 0 q8 -5 16 0 q8 -5 16 0 q8 -5 16 0 q4 -3 6 0" fill="#FFFFFF" opacity=".9"/>`);
    if (opts.name) parts.push(`<text x="100" y="${potTop + 24}" text-anchor="middle" font-family="Nunito, sans-serif" font-size="9" font-weight="700" fill="#FFF6EC">${String(opts.name).replace(/[<&>"]/g, '')}</text>`);

    return `<svg viewBox="0 0 200 240" class="plant-svg" role="img" aria-label="${opts.label || 'Your plant'}">
      <defs><radialGradient id="pglow"><stop offset="0" stop-color="#FFD696" stop-opacity=".55"/><stop offset="1" stop-color="#FFD696" stop-opacity="0"/></radialGradient></defs>
      ${parts.join('')}</svg>`;
  }

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function lineFor(prevStage, stage, returning) {
    if (returning) return pick(LINES.back);
    if (stage > prevStage) {
      if (stage === 12) return pick(LINES.full);
      if (stage === 9 || stage === 11) return pick(LINES.bloom);
      if (stage === 8) return pick(LINES.bud);
      return pick(LINES.grow);
    }
    return pick(LINES.water);
  }

  window.LanternPlant = { STAGES, KINDS, stageFor, svg, season, lineFor, MAX: STAGES.length };
})();
