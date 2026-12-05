/* Cozy corner: gentle mini-games for the hard hour after eating.
   Rules for every game: no score, no timer, no moves counted, no way to fail,
   leave whenever you like. Visuospatial games first (they help most with
   intrusive thoughts and urges after meals). */
(function () {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const list = [
    { id: 'shelf', emoji: '🪵', name: 'Settle the shelf', blurb: 'Fit soft shapes onto a cozy shelf. Full rows glow away.' },
    { id: 'drift', emoji: '🎨', name: 'Colour drift', blurb: 'Swap tiles until the colours flow like a sunset.' },
    { id: 'picture', emoji: '🧩', name: 'Little picture', blurb: 'Put a sleepy evening scene back together.' },
    { id: 'mandala', emoji: '🌸', name: 'Mandala glow', blurb: 'Tap to colour. Every touch is mirrored all the way round.' },
    { id: 'words', emoji: '🔤', name: 'Kind words', blurb: 'Find gentle words hidden in the letters.' },
  ];

  function done(el, msg, onNext) {
    const d = document.createElement('div');
    d.className = 'game-done';
    d.innerHTML = `<p class="words">${esc(msg)}</p><div class="btn-row"><button class="btn soft" data-act="again">Play again</button><button class="btn" data-act="next">Next gentle thing</button></div>`;
    el.appendChild(d);
    d.scrollIntoView({ behavior: 'smooth', block: 'center' });
    d.querySelector('[data-act="again"]').onclick = () => onNext('again');
    d.querySelector('[data-act="next"]').onclick = () => onNext('next');
  }

  // ---------- 1. Settle the shelf: block fitting, no game over ----------
  const SHAPES = [
    [[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]],
    [[0, 0], [0, 1], [0, 2], [1, 1]],
  ];
  const SOFT = ['#DDB29A', '#A8B89A', '#F2C4A8', '#FFD696', '#C9D7E6', '#E5B7A8'];
  function shelf(el, onNext) {
    const N = 8;
    const grid = Array.from({ length: N }, () => Array(N).fill(null));
    let tray = [], sel = 0, placed = 0, finished = false;
    el.innerHTML = `
      <p class="muted">Pick a shape, then tap where its top-left block should go. There's always room. Nothing can go wrong here.</p>
      <div class="shelf-grid" role="grid" aria-label="Shelf"></div>
      <div class="shelf-tray" role="group" aria-label="Shapes"></div>
      <p class="shelf-note muted" aria-live="polite"></p>`;
    const g = el.querySelector('.shelf-grid'), t = el.querySelector('.shelf-tray'), note = el.querySelector('.shelf-note');
    const newPiece = () => ({ cells: SHAPES[rnd(SHAPES.length)], color: SOFT[rnd(SOFT.length)] });
    const fits = (p, r, c) => p.cells.every(([dr, dc]) => r + dr < N && c + dc < N && !grid[r + dr][c + dc]);
    const anyFit = (p) => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(p, r, c)) return true; return false; };
    function refill() { tray = [newPiece(), newPiece(), newPiece()]; sel = 0; }
    function makeRoom() {
      // The shelf gently makes space instead of ever ending.
      let cleared = 0;
      for (let i = 0; i < 400 && cleared < 10; i++) { const r = rnd(N), c = rnd(N); if (grid[r][c]) { grid[r][c] = null; cleared++; } }
      note.textContent = 'The shelf shuffled a little to make room.';
    }
    function draw(glow = []) {
      g.innerHTML = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const b = document.createElement('button');
        b.className = 'cell' + (grid[r][c] ? ' full' : '') + (glow.includes(r + ',' + c) ? ' glow' : '');
        if (grid[r][c]) b.style.background = grid[r][c];
        b.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}${grid[r][c] ? ', filled' : ''}`);
        b.onclick = () => place(r, c, b);
        b.onpointerenter = () => preview(r, c, true);
        b.onpointerleave = () => preview(r, c, false);
        g.appendChild(b);
      }
      t.innerHTML = '';
      tray.forEach((p, i) => {
        if (!p) return;
        const b = document.createElement('button');
        b.className = 'piece' + (i === sel ? ' sel' : '');
        b.setAttribute('aria-pressed', String(i === sel));
        b.setAttribute('aria-label', 'Shape ' + (i + 1));
        const rows = Math.max(...p.cells.map((x) => x[0])) + 1, cols = Math.max(...p.cells.map((x) => x[1])) + 1;
        b.style.gridTemplateColumns = `repeat(${cols}, 16px)`; b.style.gridTemplateRows = `repeat(${rows}, 16px)`;
        p.cells.forEach(([r, c]) => { const s = document.createElement('i'); s.style.gridRow = r + 1; s.style.gridColumn = c + 1; s.style.background = p.color; b.appendChild(s); });
        b.onclick = () => { sel = i; draw(); };
        t.appendChild(b);
      });
    }
    function preview(r, c, on) {
      const p = tray[sel]; if (!p) return;
      const ok = fits(p, r, c);
      p.cells.forEach(([dr, dc]) => { const cell = g.children[(r + dr) * N + (c + dc)]; if (cell && r + dr < N && c + dc < N) cell.classList.toggle(ok ? 'ghost' : 'nope', on); });
    }
    function place(r, c, btn) {
      const p = tray[sel]; if (!p || finished) return;
      if (!fits(p, r, c)) { btn.classList.remove('wiggle'); void btn.offsetWidth; btn.classList.add('wiggle'); return; }
      p.cells.forEach(([dr, dc]) => { grid[r + dr][c + dc] = p.color; });
      tray[sel] = null; placed++; note.textContent = '';
      const glow = [];
      const fullRows = [], fullCols = [];
      for (let i = 0; i < N; i++) { if (grid[i].every(Boolean)) fullRows.push(i); if (grid.every((row) => row[i])) fullCols.push(i); }
      fullRows.forEach((i) => { for (let j = 0; j < N; j++) glow.push(i + ',' + j); });
      fullCols.forEach((j) => { for (let i = 0; i < N; i++) glow.push(i + ',' + j); });
      if (glow.length) note.textContent = pickGlow();
      draw(glow);
      setTimeout(() => {
        glow.forEach((k) => { const [a, b] = k.split(',').map(Number); grid[a][b] = null; });
        if (tray.every((x) => !x)) refill();
        sel = tray.findIndex(Boolean);
        if (!tray.some((p) => p && anyFit(p))) makeRoom();
        draw();
        if (placed >= 12 && !finished) { finished = true; done(el, 'That was steady work. Pip set a tiny lantern on your shelf. 🏮', onNext); }
      }, glow.length ? 450 : 0);
    }
    const pickGlow = () => ['A row glowed and floated away.', 'Lovely. Space opened up.', 'Soft and steady.'][rnd(3)];
    refill(); draw();
  }

  // ---------- 2. Colour drift: swap tiles into a gradient ----------
  function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
  const PALETTES = [
    [[246, 222, 196], [242, 179, 143], [168, 184, 154], [95, 115, 84]],   // sand, apricot, sage, moss
    [[201, 215, 230], [242, 196, 168], [181, 209, 161], [154, 86, 56]],   // sky, peach, leaf, terracotta
    [[255, 236, 190], [229, 183, 168], [168, 184, 154], [110, 92, 74]],   // honey, dusty rose, sage, walnut
  ];
  function drift(el, onNext) {
    const R = 6, Cn = 4;
    const [tl, tr, bl, br] = PALETTES[rnd(PALETTES.length)];
    const target = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) {
      const top = mix(tl, tr, c / (Cn - 1)), bot = mix(bl, br, c / (Cn - 1));
      target.push(`rgb(${mix(top, bot, r / (R - 1)).join(',')})`);
    }
    const pinned = new Set([0, Cn - 1, (R - 1) * Cn, R * Cn - 1]);
    const free = target.map((_, i) => i).filter((i) => !pinned.has(i));
    const order = target.map((_, i) => i);
    const sh = shuffle(free.slice());
    free.forEach((pos, k) => { order[pos] = sh[k]; });
    let pick = null, finished = false;
    el.innerHTML = `<p class="muted">The dotted corners stay put. Tap two tiles to swap them, until the colours flow smoothly.</p><div class="drift" style="grid-template-columns:repeat(${Cn},1fr)"></div>`;
    const box = el.querySelector('.drift');
    function draw() {
      box.innerHTML = '';
      order.forEach((ti, pos) => {
        const b = document.createElement('button');
        b.className = 'tile' + (pinned.has(pos) ? ' pin' : '') + (pick === pos ? ' sel' : '') + (finished ? ' ripple' : '');
        b.style.background = target[ti]; b.dataset.i = ti;
        b.style.animationDelay = (pos * 40) + 'ms';
        b.setAttribute('aria-label', pinned.has(pos) ? 'Fixed corner tile' : 'Colour tile');
        if (!pinned.has(pos)) b.onclick = () => tap(pos);
        else b.disabled = true;
        box.appendChild(b);
      });
    }
    function tap(pos) {
      if (finished) return;
      if (pick === null) { pick = pos; draw(); return; }
      if (pick !== pos) { [order[pick], order[pos]] = [order[pos], order[pick]]; }
      pick = null; draw();
      if (order.every((ti, pos) => ti === pos)) { finished = true; draw(); done(el, 'The colours settled into a soft evening sky.', onNext); }
    }
    draw();
  }

  // ---------- 3. Little picture: 3x3 swap puzzle of a calm scene ----------
  function scene(size) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const x = cv.getContext('2d');
    const sky = x.createLinearGradient(0, 0, 0, size); sky.addColorStop(0, '#2A2420'); sky.addColorStop(.55, '#9A6B54'); sky.addColorStop(1, '#F2C4A8');
    x.fillStyle = sky; x.fillRect(0, 0, size, size);
    x.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(Math.random() * size, Math.random() * size * .45, Math.random() * 1.6 + .3, 0, 7); x.fill(); }
    x.fillStyle = '#FFF0C8'; x.beginPath(); x.arc(size * .76, size * .2, size * .07, 0, 7); x.fill();
    x.fillStyle = '#3E322B'; x.beginPath(); x.arc(size * .73, size * .18, size * .065, 0, 7); x.fill();
    const hill = (y, col, amp) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, size); for (let i = 0; i <= 20; i++) x.lineTo(i * size / 20, y + Math.sin(i * .7 + y) * amp); x.lineTo(size, size); x.fill(); };
    hill(size * .62, '#5F7354', size * .03); hill(size * .74, '#55684B', size * .025); hill(size * .86, '#3F4F38', size * .02);
    // little house with a lit window and a lantern
    x.fillStyle = '#38312A'; x.fillRect(size * .2, size * .62, size * .16, size * .12);
    x.beginPath(); x.moveTo(size * .18, size * .63); x.lineTo(size * .28, size * .54); x.lineTo(size * .38, size * .63); x.fill();
    x.fillStyle = '#FFD696'; x.fillRect(size * .25, size * .655, size * .05, size * .045);
    const glow = x.createRadialGradient(size * .5, size * .78, 2, size * .5, size * .78, size * .12); glow.addColorStop(0, 'rgba(255,214,150,.9)'); glow.addColorStop(1, 'rgba(255,214,150,0)');
    x.fillStyle = glow; x.fillRect(0, 0, size, size);
    x.fillStyle = '#F2C4A8'; x.fillRect(size * .48, size * .75, size * .04, size * .06);
    return cv.toDataURL('image/png');
  }
  function picture(el, onNext) {
    const S = 3, img = scene(600);
    const order = shuffle([...Array(S * S).keys()]);
    if (order.every((v, i) => v === i)) [order[0], order[1]] = [order[1], order[0]];
    let pick = null, finished = false, hint = false;
    el.innerHTML = `<p class="muted">Tap two pieces to swap them. Take all the time you like.</p>
      <div class="pic-wrap"><div class="pic"></div></div>
      <div class="btn-row"><button class="btn ghost" id="picHint" aria-pressed="false">Show the picture faintly</button></div>`;
    const box = el.querySelector('.pic');
    el.querySelector('#picHint').onclick = (e) => { hint = !hint; e.currentTarget.setAttribute('aria-pressed', String(hint)); box.classList.toggle('hint', hint); };
    box.style.setProperty('--img', `url(${img})`);
    function draw() {
      box.innerHTML = '';
      order.forEach((piece, pos) => {
        const b = document.createElement('button');
        b.className = 'pc' + (pick === pos ? ' sel' : '') + (piece === pos ? ' home' : '');
        b.style.backgroundImage = `url(${img})`; b.dataset.i = piece;
        b.style.backgroundPosition = `${(piece % S) * 50}% ${Math.floor(piece / S) * 50}%`;
        b.setAttribute('aria-label', 'Picture piece');
        b.onclick = () => tap(pos);
        box.appendChild(b);
      });
    }
    function tap(pos) {
      if (finished) return;
      if (pick === null) { pick = pos; draw(); return; }
      if (pick !== pos) [order[pick], order[pos]] = [order[pos], order[pick]];
      pick = null; draw();
      if (order.every((v, i) => v === i)) {
        finished = true; box.classList.add('whole');
        for (let i = 0; i < 12; i++) { const f = document.createElement('span'); f.className = 'firefly'; f.style.left = 10 + Math.random() * 80 + '%'; f.style.top = 50 + Math.random() * 45 + '%'; f.style.animationDelay = Math.random() * 2 + 's'; box.appendChild(f); }
        done(el, 'The little house is glowing again. Fireflies came out to say hi.', onNext);
      }
    }
    draw();
  }

  // ---------- 4. Mandala glow: mirrored colouring ----------
  const MCOL = ['#F2C4A8', '#DDB29A', '#A8B89A', '#FFD696', '#C9D7E6', '#E5B7A8', '#FFFBF4'];
  function mandala(el, onNext) {
    const rings = [[10, 30], [30, 52], [52, 74], [74, 96]], segs = [6, 12, 12, 24], sym = [6, 6, 6, 6];
    let color = MCOL[0];
    const arc = (r0, r1, a0, a1) => {
      const p = (r, a) => [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
      const [x0, y0] = p(r1, a0), [x1, y1] = p(r1, a1), [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0);
      return `M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
    };
    let paths = '';
    rings.forEach(([r0, r1], ri) => {
      const n = segs[ri];
      for (let k = 0; k < n; k++) {
        const a0 = (k / n) * Math.PI * 2 + (ri % 2 ? Math.PI / n : 0), a1 = a0 + Math.PI * 2 / n;
        paths += `<path d="${arc(r0, r1, a0 + .01, a1 - .01)}" data-ring="${ri}" data-k="${k % (n / sym[ri])}" fill="var(--card)" stroke="var(--line)" stroke-width=".8"/>`;
      }
    });
    el.innerHTML = `
      <p class="muted">Choose a colour, then tap any shape. It blooms all the way round.</p>
      <div class="palette" role="group" aria-label="Colours">${MCOL.map((c, i) => `<button class="sw" style="background:${c}" data-c="${c}" aria-label="Colour ${i + 1}" aria-pressed="${i === 0}"></button>`).join('')}</div>
      <svg class="mandala" viewBox="0 0 200 200" role="img" aria-label="Mandala to colour"><circle cx="100" cy="100" r="10" fill="#FFD696"/>${paths}</svg>
      <div class="btn-row"><button class="btn" id="mDone">I'm done with this one</button></div>`;
    el.querySelectorAll('.sw').forEach((b) => b.onclick = () => { color = b.dataset.c; el.querySelectorAll('.sw').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); });
    el.querySelectorAll('.mandala path').forEach((p) => p.onclick = () => {
      el.querySelectorAll(`.mandala path[data-ring="${p.dataset.ring}"][data-k="${p.dataset.k}"]`).forEach((q) => q.setAttribute('fill', color));
    });
    el.querySelector('#mDone').onclick = (e) => { e.currentTarget.disabled = true; el.querySelector('.mandala').classList.add('glowing'); done(el, 'It\'s beautiful because you made it. No need for it to be perfect.', onNext); };
  }

  // ---------- 5. Kind words: gentle word search ----------
  const WORDS = ['EMBER', 'MEADOW', 'GLOW', 'BREEZE', 'HOPE', 'KIND', 'REST', 'BLOOM', 'CALM', 'STARS', 'BRAVE', 'SOFT', 'LIGHT', 'HOME', 'GENTLE', 'DAWN', 'MOSS', 'RIVER'];
  function words(el, onNext) {
    const N = 7;
    let grid, placed;
    for (let attempt = 0; attempt < 50; attempt++) {
      grid = Array.from({ length: N }, () => Array(N).fill(''));
      placed = [];
      const pickWords = shuffle(WORDS.slice()).filter((w) => w.length <= N);
      for (const w of pickWords) {
        if (placed.length === 4) break;
        for (let tries = 0; tries < 60; tries++) {
          const dir = rnd(2) ? [0, 1] : [1, 0];
          const r = rnd(N - dir[0] * (w.length - 1)), c = rnd(N - dir[1] * (w.length - 1));
          let ok = true;
          for (let i = 0; i < w.length; i++) { const ch = grid[r + dir[0] * i][c + dir[1] * i]; if (ch && ch !== w[i]) { ok = false; break; } }
          if (!ok) continue;
          const cells = [];
          for (let i = 0; i < w.length; i++) { grid[r + dir[0] * i][c + dir[1] * i] = w[i]; cells.push((r + dir[0] * i) * N + c + dir[1] * i); }
          placed.push({ w, cells, found: false });
          break;
        }
      }
      if (placed.length === 4) break;
    }
    const filler = 'AEIOULNRSTMDGHBCPWY';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = filler[rnd(filler.length)];
    let start = null;
    el.innerHTML = `
      <p class="muted">Tap the first letter of a word, then its last letter. Words go across or down.</p>
      <div class="ws-words">${placed.map((p) => `<span data-w="${p.w}">${p.w}</span>`).join('')}</div>
      <div class="ws" style="grid-template-columns:repeat(${N},1fr)"></div>
      <div class="btn-row"><button class="btn ghost" id="wsHint">A little hint</button></div>`;
    const box = el.querySelector('.ws');
    const cellsEl = [];
    for (let i = 0; i < N * N; i++) {
      const b = document.createElement('button'); b.className = 'wl'; b.textContent = grid[Math.floor(i / N)][i % N];
      b.onclick = () => tap(i); box.appendChild(b); cellsEl.push(b);
    }
    function tap(i) {
      if (start === null) { start = i; cellsEl[i].classList.add('sel'); return; }
      cellsEl[start].classList.remove('sel');
      const a = Math.min(start, i), b = Math.max(start, i);
      const hit = placed.find((p) => !p.found && Math.min(...p.cells) === a && Math.max(...p.cells) === b);
      start = null;
      if (!hit) { if (a === b) return; cellsEl[i].classList.remove('wiggle'); void cellsEl[i].offsetWidth; cellsEl[i].classList.add('wiggle'); return; }
      hit.found = true;
      hit.cells.forEach((c) => cellsEl[c].classList.add('found'));
      el.querySelector(`[data-w="${hit.w}"]`).classList.add('got');
      if (placed.every((p) => p.found)) {
        const ws = placed.map((p) => p.w.toLowerCase());
        done(el, `${cap(ws[0])} and ${ws[1]}, ${ws[2]} and ${ws[3]}. All of these are yours to keep.`, onNext);
      }
    }
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    el.querySelector('#wsHint').onclick = () => {
      const p = placed.find((x) => !x.found); if (!p) return;
      const c = cellsEl[Math.min(...p.cells)]; c.classList.remove('hinted'); void c.offsetWidth; c.classList.add('hinted');
    };
  }

  // ---------- gentle rain (made with Web Audio, no files) ----------
  let rain = null;
  function toggleRain() {
    if (rain) { rain.gain.gain.setTargetAtTime(0, rain.ctx.currentTime, .4); const r = rain; rain = null; setTimeout(() => r.ctx.close(), 1200); return false; }
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
    const ctx = new Ctx();
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2 + w * .035; } }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    const gain = ctx.createGain(); gain.gain.value = 0; gain.gain.setTargetAtTime(.5, ctx.currentTime, .8);
    src.connect(lp).connect(gain).connect(ctx.destination); src.start();
    rain = { ctx, gain };
    return true;
  }

  const impl = { shelf, drift, picture, mandala, words };
  window.LanternGames = {
    list,
    rainOn: () => !!rain,
    toggleRain,
    mount(id, el, onNext) { el.innerHTML = ''; (impl[id] || shelf)(el, onNext || (() => {})); },
  };
})();
