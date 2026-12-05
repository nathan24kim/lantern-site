/* Lantern — a gentle companion. No accounts, no numbers, no tracking.
   Everything is stored only on this device. */
(function () {
  'use strict';
  const C = window.CONTENT;
  const F = window.SafeFilter;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const KEY = 'lantern.v1';
  // Feature switches: config.js turns parts off for the public version.
  const CFG = Object.assign({ notesWall: true, creator: true }, window.LANTERN_CONFIG || {});

  // ---------- storage (always safe to fail) ----------
  const defaults = {
    onboarded: false, intent: null, age: null, pip: true, faith: false, country: null, disguise: false, theme: 'auto',
    lastVisit: null, visitDays: [], flowers: [], plant: null, greenhouse: [], plantMoment: null, reasons: [], pocket: [], letters: [],
    myNotes: [], reacted: {}, reminderTime: '19:30', cardFlippedOn: null, nick: null,
  };
  let S = load();
  function load() {
    try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return Object.assign({}, defaults); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { warnNoSave(); } }
  // Can this browser keep things between visits? (Private browsing, blocked cookies and
  // in-app browsers often can't.) If not, say so gently instead of quietly forgetting.
  function canSave() {
    try { localStorage.setItem('lantern.test', '1'); const ok = localStorage.getItem('lantern.test') === '1'; localStorage.removeItem('lantern.test'); return ok; }
    catch (e) { return false; }
  }
  function warnNoSave() {
    if (document.getElementById('saveWarn')) return;
    const d = document.createElement('div');
    d.id = 'saveWarn'; d.className = 'save-warn'; d.setAttribute('role', 'status');
    d.innerHTML = '<b>This browser can\'t save your plant and reasons.</b> Open Lantern in Safari (not private browsing), then tap Share → Add to Home Screen, and open it from there. <button class="linkish" id="saveWarnClose">Okay</button>';
    document.body.appendChild(d);
    document.getElementById('saveWarnClose').onclick = () => d.remove();
  }

  // ---------- helpers ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600); }
  const isTeen = () => S.age === 'teen';
  const isChild = () => S.age === 'child';

  function region() {
    if (S.country) return S.country;
    return guessRegion();
  }
  function guessRegion() {
    const lang = (navigator.language || 'en-US').toUpperCase();
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (tz.startsWith('Europe/London') || lang.endsWith('-GB')) return 'GB';
    if (tz.startsWith('Australia/') || lang.endsWith('-AU')) return 'AU';
    if (lang.endsWith('-CA') || /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina)/.test(tz)) return 'CA';
    if (tz === 'Asia/Taipei' || lang.endsWith('-TW')) return 'TW';
    if (tz.startsWith('America/') || tz.startsWith('Pacific/Honolulu') || lang.endsWith('-US')) return 'US';
    return 'WORLD';
  }

  const pipSVG = (mood = '') => `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 6c2 4 6 5 8 3" fill="none" stroke="#5F7354" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="38" cy="7" rx="5" ry="3" fill="#A8B89A" transform="rotate(-20 38 7)"/>
      <ellipse cx="32" cy="38" rx="24" ry="21" fill="#E6B98F"/>
      <ellipse cx="32" cy="44" rx="14" ry="10" fill="#F7E4C8"/>
      <g class="pip-eyes">
        ${mood === 'sleepy'
          ? '<path d="M22 33q3 3 6 0M36 33q3 3 6 0" fill="none" stroke="#38312A" stroke-width="2.5" stroke-linecap="round"/>'
          : '<circle cx="25" cy="33" r="3" fill="#38312A"/><circle cx="39" cy="33" r="3" fill="#38312A"/>'}
      </g>
      <circle cx="19" cy="40" r="3" fill="#E39A7E"/><circle cx="45" cy="40" r="3" fill="#E39A7E"/>
      <path d="M29 41q3 3 6 0" fill="none" stroke="#38312A" stroke-width="2" stroke-linecap="round"/>
    </svg>`;

  const COUNTRIES = [['US', '🇺🇸 United States'], ['TW', '🇹🇼 Taiwan'], ['GB', '🇬🇧 United Kingdom'], ['CA', '🇨🇦 Canada'], ['AU', '🇦🇺 Australia'], ['WORLD', '🌍 Somewhere else']];

  // ---------- visits & garden (only grows, never counted) ----------
  function verseHTML() {
    const v = dailyVerse();
    return `<section class="card verse"><div class="kind">Verse for today</div>
      <blockquote>“${esc(v.text)}”</blockquote><p class="ref">${esc(v.ref)}</p>
      <p class="reflect">${esc(v.reflect)}</p><p class="credit">${esc(C.bibleCredit)}</p></section>`;
  }

  function markVisit() {
    const k = todayKey();
    const prev = S.lastVisit;
    S.returning = !!(prev && prev !== k && (Date.now() - (S.lastVisitTs || 0)) > 2 * 864e5);
    // Existing visitors get credit for the days they already came.
    if (!S.plant) S.plant = { kind: 'lantern', name: '', seed: Math.floor(Math.random() * 1e9), days: S.visitDays.length };
    if (!S.visitDays.includes(k)) {
      S.visitDays.push(k);
      if (S.visitDays.length > 60) S.visitDays = S.visitDays.slice(-60);
      const P = window.LanternPlant;
      const before = P ? P.stageFor(S.plant.days) : 0;
      S.plant.days += 1; // only ever goes up: no streak to break, nothing to lose
      const after = P ? P.stageFor(S.plant.days) : 0;
      S.plantMoment = { day: k, prev: before, stage: after, returning: S.returning, line: P ? P.lineFor(before, after, S.returning && before > 0) : '' };
    }
    if (S.returning) S.postcardSeen = false;
    S.lastVisit = k; S.lastVisitTs = Date.now();
    save();
  }

  function dailyCard() {
    let pool = C.cards;
    if (S.intent === 'unsure' && hash(todayKey()) % 2 === 0) pool = C.cards.filter((c) => c.kind === 'unsure');
    return pool[hash(todayKey() + (S.intent || '')) % pool.length];
  }

  function dailyVerse() { return C.verses[hash('verse' + todayKey()) % C.verses.length]; }

  function greeting() {
    if (!S.visitDays || S.visitDays.length <= 1) return C.greetings.first;
    if (S.returning) return C.greetings.back;
    const h = new Date().getHours();
    if (h < 5) return C.greetings.night;
    if (h < 12) return C.greetings.morning;
    if (h < 18) return C.greetings.afternoon;
    if (h < 22) return C.greetings.evening;
    return C.greetings.night;
  }

  // ---------- views ----------
  const views = {};

  // ---------- Today: something to receive, not something to do ----------
  const dayNumber = () => { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5); };
  function todayContent() {
    const n = dayNumber();
    if (S.faith) {
      const v = C.verses[n % C.verses.length];
      const dv = C.devotions[v.ref] || {};
      return { faith: true, label: 'Verse for today', main: '“' + v.text + '”', ref: v.ref, sub: v.reflect, thought: dv.thought, close: dv.prayer, keep: v.text + ' (' + v.ref + ')' };
    }
    const w = C.days[n % C.days.length];
    return { faith: false, label: 'Word for today', title: w.title, main: w.word, sub: w.carry, thought: w.thought, close: w.carry, keep: w.word };
  }

  views.home = () => {
    const t = todayContent();
    const saved = S.pocket.includes(t.keep);
    const kind = window.LanternScenes ? window.LanternScenes.kindFor(todayKey()) : 'dawn';
    view.innerHTML = `
      <div class="greet">
        ${S.pip ? `<button class="pip" id="pip" aria-label="Pet Pip">${pipSVG()}</button>` : ''}
        <div><h1>${esc(greeting())}</h1>${S.pip ? '<p class="muted" id="pipSays">Pip is here, no pressure.</p>' : ''}</div>
      </div>

      <section class="hero ${kind === 'night' ? 'dark' : ''}" aria-labelledby="heroLabel">
        <canvas class="hero-art" id="heroArt" aria-hidden="true"></canvas>
        <div class="hero-text">
          <div class="hero-label" id="heroLabel">${esc(t.label)}${t.title ? ' · ' + esc(t.title) : ''}</div>
          <blockquote class="hero-main">${esc(t.main)}</blockquote>
          ${t.ref ? `<p class="hero-ref">${esc(t.ref)}</p>` : ''}
          <p class="hero-sub">${esc(t.sub || '')}</p>
          ${t.faith ? `<p class="hero-credit">${esc(C.bibleCredit)}</p>` : ''}
        </div>
      </section>
      <div class="hero-actions">
        <button class="btn soft" id="pocket" aria-pressed="${saved}">${saved ? 'Kept in your pocket' : 'Keep this one'}</button>
        <button class="linkish" id="asPicture">Save as a picture</button>
      </div>

      <div id="plantSlot"></div>

      <section class="card" id="weatherCard">
        <h3>How's the weather inside?</h3>
        <p class="muted">Only if you want to. It isn't saved anywhere.</p>
        <div class="weather" role="group" aria-label="Inner weather">
          ${Object.entries(C.weather).map(([k, w]) => `<button data-w="${k}" aria-pressed="false"><span class="e">${w.emoji}</span>${w.label}</button>`).join('')}
        </div>
        <button class="linkish" id="justShow" style="margin-top:10px">Skip this, just show me something</button>
      </section>
      <div id="branch" aria-live="polite"></div>

      <p class="today-end" id="todayEnd"><span class="end-lantern" aria-hidden="true">🏮</span> ${esc(C.todayEnd)}</p>

      ${S.pip && S.returning && !S.postcardSeen ? `<section class="card postcard"><div class="kind">A postcard from Pip</div><p class="words" style="font-size:1.1rem">${esc(pick(C.postcards))}</p><p class="muted" style="margin:0">Welcome back. No catching up needed.</p></section>` : ''}
      <div id="creatorSlot"></div>


    `;
    if (S.returning && !S.postcardSeen) { S.postcardSeen = true; save(); }
    paintHero();
    plantCard();
    creatorSlot();
    $('#pocket').onclick = (e) => {
      if (!S.pocket.includes(t.keep)) { S.pocket.push(t.keep); save(); }
      e.currentTarget.textContent = 'Kept in your pocket'; e.currentTarget.setAttribute('aria-pressed', 'true');
      toast('Tucked into your pocket 💛');
    };
    $('#asPicture').onclick = () => showPicture(t);
    view.querySelectorAll('[data-w]').forEach((b) => b.onclick = () => {
      view.querySelectorAll('[data-w]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      showBranch(['stormy', 'numb'].includes(b.dataset.w) ? 'heavy' : 'sit', b.dataset.w, t);
    });
    $('#justShow').onclick = () => showBranch('sit', null, t);
    const pip = $('#pip');
    if (pip) pip.onclick = () => { pip.classList.remove('bounce'); void pip.offsetWidth; pip.classList.add('bounce'); $('#pipSays').textContent = pick(C.pip); };
  };

  function paintHero() {
    const cv = document.getElementById('heroArt');
    if (!cv || !window.LanternScenes) return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    window.LanternScenes.draw(cv, todayKey());
  }
  window.addEventListener('resize', () => { if (currentRoute() === 'home') paintHero(); });

  function showBranch(kind, weather, t) {
    const el = $('#branch');
    const reply = weather ? `<p class="words" style="font-size:1.1rem">${esc(C.weather[weather].reply)}</p>` : '';
    if (kind === 'heavy') {
      const notes = S.pocket.concat(S.reasons);
      el.innerHTML = `
        <section class="card branch">
          <div class="kind">${esc(C.heavy.title)}</div>
          ${reply}
          <p class="muted">${esc(C.heavy.intro)}</p>
          <div class="doors">
            <button class="door" data-d="breathe"><span class="e">🫧</span>Breathe with me</button>
            <button class="door" data-d="lantern"><span class="e">🏮</span>The lantern</button>
            <button class="door" data-d="note"><span class="e">💛</span>${notes.length ? 'Something you kept' : 'A kind word'}</button>
          </div>
          <div id="doorOut"></div>
          <button class="linkish" data-swap="sit">It's a different kind of day</button>
        </section>`;
      el.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => {
        const out = $('#doorOut');
        if (b.dataset.d === 'lantern') return openHelp();
        if (b.dataset.d === 'breathe') { out.innerHTML = `<div class="breath-circle"></div><p class="breath-label" id="bl2" aria-live="polite">Breathe in…</p>`; breathLabels($('#bl2')); }
        if (b.dataset.d === 'note') { const pool = notes.length ? notes : C.cards.map((c) => c.text); out.innerHTML = `<p class="words" style="font-size:1.15rem">${esc(pick(pool))}</p>`; }
        lightEnd();
      });
    } else {
      el.innerHTML = `
        <section class="card branch">
          <div class="kind">${esc(C.sit.title)}</div>
          ${reply}
          <p class="sit-thought">${esc(t.thought || '')}</p>
          ${t.faith
            ? `<p class="prayer"><span class="muted" style="font-style:normal;display:block;font-size:.85rem">If you'd like to pray</span>🙏 ${esc(t.close || '')}</p>`
            : `<p class="carry"><span class="muted" style="display:block;font-size:.85rem">Something to carry with you</span>${esc(t.close || '')}</p>`}
          <button class="linkish" data-swap="heavy">Today feels heavier than that</button>
        </section>`;
      lightEnd();
    }
    el.querySelectorAll('[data-swap]').forEach((b) => b.onclick = () => showBranch(b.dataset.swap, null, t));
    el.firstElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ---------- the lantern plant ----------
  function plantCard() {
    const el = document.getElementById('plantSlot');
    const P = window.LanternPlant;
    if (!el || !P || !S.plant) return;
    const stage = Math.max(1, P.stageFor(S.plant.days));
    const m = S.plantMoment && S.plantMoment.day === todayKey() ? S.plantMoment : null;
    const grewToday = m && m.stage > m.prev;
    const full = stage >= P.MAX;
    const kindName = (P.KINDS[S.plant.kind] || P.KINDS.lantern).name;
    el.innerHTML = `
      <section class="card plant-card">
        <div class="plant-head">
          <h3>${S.plant.name ? esc(S.plant.name) : 'Your ' + esc(kindName.toLowerCase())}</h3>
          <button class="linkish" id="namePlant">${S.plant.name ? 'Rename' : 'Give it a name'}</button>
        </div>
        <div class="plant-stage ${grewToday ? 'grew' : ''} ${m ? 'watered' : ''}">
          ${P.svg(stage, S.plant.kind, S.plant.seed, { label: kindName, name: '' })}
          ${m ? '<span class="drop d1"></span><span class="drop d2"></span><span class="drop d3"></span>' : ''}
          ${S.pip && m ? `<div class="pip-water" aria-hidden="true">${pipSVG()}</div>` : ''}
        </div>
        <p class="plant-line" aria-live="polite">${esc(m ? m.line : 'It\'s resting in the sun.')}</p>
        <p class="muted plant-note">It grows a little every day you stop by. It never wilts and never goes backwards, even if you're away for a while.</p>
        <div id="nameBox"></div>
        ${full ? `<div class="new-seed"><p>It's in full bloom. Would you like to plant a new seed? This one will move to your greenhouse, where it stays forever.</p>
          <div class="chips">${Object.entries(P.KINDS).map(([k, v]) => `<button class="chip seed" data-seed="${k}">🌱 ${esc(v.name)}</button>`).join('')}</div></div>` : ''}
        ${S.greenhouse.length ? `<div class="greenhouse" aria-label="Your greenhouse"><div class="kind">Your greenhouse</div><div class="shelf">${S.greenhouse.map((g) => `<div class="gh">${P.svg(P.MAX, g.kind, g.seed, { label: g.name || P.KINDS[g.kind].name })}<span>${esc(g.name || '')}</span></div>`).join('')}</div></div>` : ''}
      </section>`;
    $('#namePlant').onclick = () => {
      $('#nameBox').innerHTML = `<div class="name-row"><input id="plantName" type="text" maxlength="20" aria-label="Plant name" value="${esc(S.plant.name || '')}" placeholder="Clover, Sunny, Hope…"><button class="btn soft" id="saveName">Save</button></div>`;
      $('#plantName').focus();
      $('#saveName').onclick = () => { S.plant.name = $('#plantName').value.trim().slice(0, 20); save(); plantCard(); };
    };
    el.querySelectorAll('[data-seed]').forEach((b) => b.onclick = () => {
      S.greenhouse.push({ kind: S.plant.kind, seed: S.plant.seed, name: S.plant.name });
      S.plant = { kind: b.dataset.seed, name: '', seed: Math.floor(Math.random() * 1e9), days: 1 };
      S.plantMoment = { day: todayKey(), prev: 0, stage: 1, returning: false, line: 'A new seed, tucked in. Your first plant is safe in the greenhouse.' };
      save(); plantCard();
    });
  }

  function lightEnd() { const e = $('#todayEnd'); if (e) e.classList.add('lit'); }

  function showPicture(t) {
    if (!window.LanternScenes) return;
    const cv = window.LanternScenes.picture(todayKey(), t.faith ? t.main : t.main, t.ref || '');
    const url = cv.toDataURL('image/png');
    const box = document.createElement('div');
    box.className = 'pic-modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Picture of today\'s words');
    box.innerHTML = `<div class="pic-modal-inner"><img src="${url}" alt="${esc(t.main)}"><p class="muted">Press and hold the picture to save or share it. It only has today's words, nothing about you.</p><div class="btn-row" style="justify-content:center"><button class="btn soft" id="picShare" hidden>Share</button><button class="btn ghost" id="picClose">Close</button></div></div>`;
    document.body.appendChild(box);
    const close = () => box.remove();
    box.querySelector('#picClose').onclick = close;
    box.onclick = (e) => { if (e.target === box) close(); };
    cv.toBlob((blob) => {
      try {
        const file = new File([blob], 'lantern-today.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          const sb = box.querySelector('#picShare'); sb.hidden = false;
          sb.onclick = () => navigator.share({ files: [file] }).catch(() => {});
        }
      } catch (e) {}
    });
  }

  views.ate = () => {
    view.innerHTML = `
      <h1 style="margin-top:12px">You just ate?</h1>
      <p class="muted">You can share a photo, or just tap. Both count exactly the same. Lantern never looks at what's in a photo, and never counts anything.</p>
      <div class="card">
        <label class="btn block" for="photo" style="margin-bottom:10px">📷 Take a photo, just for me</label>
        <input id="photo" type="file" accept="image/*" capture="environment" hidden>
        <button class="btn soft block" id="justTap">Just tap, no photo</button>
        <p class="muted" style="margin:.8em 0 0">Photos stay on this phone and aren't kept. They're gone when you leave this screen.</p>
      </div>
      <div id="ateResult"></div>
    `;
    $('#photo').onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      // Redraw to a canvas so location/EXIF data is dropped; the image is never uploaded or analysed.
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const max = 900, scale = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        showAteResult(cv.toDataURL('image/jpeg', .8));
      };
      img.onerror = () => { URL.revokeObjectURL(url); showAteResult(null); };
      img.src = url;
    };
    $('#justTap').onclick = () => showAteResult(null);
  };

  function showAteResult(photo) {
    const words = pick(C.mealWords);
    $('#ateResult').innerHTML = `
      <section class="card" id="ateCard">
        ${photo ? `<img class="photo-preview" src="${photo}" alt="Your photo">` : ''}
        ${S.pip ? `<div class="pip" style="width:48px;height:48px">${pipSVG('sleepy')}</div>` : ''}
        <p class="words">${esc(words)}</p>
        ${S.faith ? `<p class="prayer">🙏 ${esc(C.prayers.after)}</p>` : ''}
        <p class="muted">The time after eating can be the loudest. Want something soft to do for a couple of minutes?</p>
      </section>
      <div class="landing-grid" id="landing">
        <button data-l="breathe"><span class="e">🫧</span>Breathe with me</button>
        <button data-l="ground"><span class="e">🌿</span>Notice 5 things</button>
        <button data-l="story"><span class="e">📖</span>A tiny story</button>
        <button data-l="lights"><span class="e">🏮</span>Light the lanterns</button>
      </div>
      <a class="btn block" href="#play" style="margin-top:12px">🎮 Play a cozy game</a>
      <p class="muted" style="margin-top:10px">Games that use your eyes and hands can quiet loud thoughts. Play one, or a few in a row, for as long as it helps.</p>
      <div id="landingOut"></div>
    `;
    $('#ateCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#landing').querySelectorAll('button').forEach((b) => b.onclick = () => landing(b.dataset.l));
  }

  function landing(kind) {
    const out = $('#landingOut');
    if (kind === 'breathe') {
      out.innerHTML = `<section class="card"><div class="breath-circle"></div><p class="breath-label" id="bl" aria-live="polite">Breathe in…</p><p class="muted" style="text-align:center">In as the circle grows, out as it shrinks. Stop whenever you like.</p></section>`;
      breathLabels($('#bl'));
    } else if (kind === 'ground') {
      let i = 0;
      out.innerHTML = `<section class="card"><p class="words" id="gs" aria-live="polite"></p><button class="btn soft" id="gn">Next</button></section>`;
      const step = () => { $('#gs').textContent = C.ground[i]; $('#gn').textContent = i < C.ground.length - 1 ? 'Next' : 'All done. Nice.'; };
      step(); $('#gn').onclick = () => { if (i < C.ground.length - 1) { i++; step(); } else out.innerHTML = ''; };
    } else if (kind === 'story') {
      out.innerHTML = `<section class="card"><p class="words" style="font-size:1.1rem">${esc(pick(C.stories))}</p></section>`;
    } else if (kind === 'lights') {
      // A loose grid with a little wobble, so lanterns never sit on top of each other.
      const spots = Array.from({ length: 16 }, (_, i) => `<button class="lt" aria-label="A lantern" style="left:${12.5 + (i % 4) * 25 + (Math.random() * 10 - 5)}%;top:${12.5 + Math.floor(i / 4) * 25 + (Math.random() * 10 - 5)}%"></button>`).join('');
      out.innerHTML = `<section class="card"><p class="muted">Tap to light them. There's no score, they just glow.</p><div class="stars">${spots}</div></section>`;
      out.querySelectorAll('.lt').forEach((l) => l.onclick = () => l.classList.toggle('on'));
    }
    out.firstElementChild && out.firstElementChild.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function breathLabels(el) {
    let inhale = true;
    clearInterval(breathLabels._t);
    breathLabels._t = setInterval(() => { if (!document.body.contains(el)) return clearInterval(breathLabels._t); inhale = !inhale; el.textContent = inhale ? 'Breathe in…' : 'And slowly out…'; }, 5000);
  }

  views.play = () => {
    const G = window.LanternGames;
    view.innerHTML = `
      <h1 style="margin-top:12px">Cozy corner</h1>
      <p class="muted">Little games with no scores, no timers and no way to lose. Leave whenever you like.</p>
      <button class="btn soft" id="rainBtn" aria-pressed="${G.rainOn()}">${G.rainOn() ? '🌧️ Rain is on' : '🌧️ Play soft rain'}</button>
      <div class="game-list">
        ${G.list.map((g) => `<a class="card game-card" href="#game-${g.id}"><span class="ge">${g.emoji}</span><span><b>${esc(g.name)}</b><br><span class="muted">${esc(g.blurb)}</span></span></a>`).join('')}
      </div>`;
    $('#rainBtn').onclick = (e) => { const on = G.toggleRain(); e.currentTarget.textContent = on ? '🌧️ Rain is on' : '🌧️ Play soft rain'; e.currentTarget.setAttribute('aria-pressed', String(on)); };
  };

  function gameView(id) {
    const G = window.LanternGames;
    const g = G.list.find((x) => x.id === id) || G.list[0];
    view.innerHTML = `
      <div class="game-head"><a href="#play" class="back" aria-label="Back to the cozy corner">‹</a><h1>${g.emoji} ${esc(g.name)}</h1></div>
      <div id="gameArea" class="card"></div>`;
    G.mount(g.id, $('#gameArea'), (act) => {
      if (act === 'again') return gameView(g.id);
      const i = G.list.findIndex((x) => x.id === g.id);
      location.hash = '#game-' + G.list[(i + 1) % G.list.length].id;
    });
  }

  views.jar = () => {
    view.innerHTML = `
      <h1 style="margin-top:12px">Your jar of reasons</h1>
      <p class="muted">Things you'd love to have more of, in your own words. Kept only on this phone.</p>
      <div class="card jar-wrap">
        <button class="jar" id="jar" aria-label="Tap the jar for a reason">
          <svg viewBox="0 0 120 150" aria-hidden="true">
            <rect x="34" y="6" width="52" height="14" rx="5" fill="#A8B89A"/>
            <path d="M30 22h60c6 0 10 4 10 10v96c0 10-8 18-18 18H38c-10 0-18-8-18-18V32c0-6 4-10 10-10z" fill="rgba(221,178,154,.25)" stroke="#DDB29A" stroke-width="4"/>
            ${S.reasons.slice(0, 12).map((_, i) => `<rect x="${32 + (i % 4) * 14}" y="${120 - Math.floor(i / 4) * 16}" width="12" height="12" rx="3" fill="${['#F2C4A8', '#FFD696', '#A8B89A', '#DDB29A'][i % 4]}" transform="rotate(${(i * 37) % 30 - 15} ${38 + (i % 4) * 14} ${126 - Math.floor(i / 4) * 16})"/>`).join('')}
          </svg>
        </button>
        <p class="reason-out" id="reasonOut" aria-live="polite">${S.reasons.length ? 'Tap the jar.' : 'Your jar is empty for now. Add anything, big or tiny.'}</p>
      </div>
      <div class="card">
        <label for="reasonIn"><h3>Add a reason</h3></label>
        <input id="reasonIn" type="text" maxlength="140" placeholder="Something I want back, or want to try…">
        <div class="chips">${C.jarIdeas.map((i) => `<button class="chip" data-idea="${esc(i)}">${esc(i)}</button>`).join('')}</div>
        <button class="btn" id="addReason">Drop it in</button>
        ${S.reasons.length ? `<details style="margin-top:14px"><summary class="muted">See what's inside</summary><ul class="list">${S.reasons.map((r, i) => `<li><span>${esc(r)}</span><button class="x" data-del="${i}" aria-label="Remove">✕</button></li>`).join('')}</ul></details>` : ''}
      </div>
      ${S.pocket.length ? `<div class="card"><h3>Your pocket</h3><p class="muted">Kind things you kept.</p><ul class="list">${S.pocket.map((p, i) => `<li><span>${esc(p)}</span><button class="x" data-pdel="${i}" aria-label="Remove">✕</button></li>`).join('')}</ul></div>` : ''}
    `;
    $('#jar').onclick = () => {
      const j = $('#jar'); j.classList.remove('shake'); void j.offsetWidth; j.classList.add('shake');
      $('#reasonOut').textContent = S.reasons.length ? pick(S.reasons) : 'Your jar is empty for now. Add anything, big or tiny.';
    };
    view.querySelectorAll('[data-idea]').forEach((c) => c.onclick = () => { $('#reasonIn').value = c.dataset.idea; $('#reasonIn').focus(); });
    $('#addReason').onclick = () => {
      const v = $('#reasonIn').value.trim();
      if (!v) return;
      S.reasons.push(v); save(); views.jar(); toast('In the jar 🫙');
    };
    view.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { S.reasons.splice(+b.dataset.del, 1); save(); views.jar(); });
    view.querySelectorAll('[data-pdel]').forEach((b) => b.onclick = () => { S.pocket.splice(+b.dataset.pdel, 1); save(); views.jar(); });
  };

  // ---------- community: anonymous, structured, pre-moderated ----------
  function nick() {
    if (!S.nick) { S.nick = pick(C.nickA) + ' ' + pick(C.nickB); save(); }
    return S.nick;
  }

  views.wall = () => {
    if (isChild()) {
      view.innerHTML = `<h1 style="margin-top:12px">Notes</h1><div class="card"><p>The notes space is for people 13 and older. Everything else in Lantern is here for you.</p><p>If things feel heavy, talking with a grown-up you trust, like a parent, a teacher, or a school counselor, can really help. The lantern button at the top has people you can call or text any time.</p></div>`;
      return;
    }
    const room = isTeen() ? 'Teens (13–17)' : 'Adults (18+)';
    const mine = S.myNotes.filter((n) => n.room === room);
    const notes = [...mine.map((n) => ({ ...n, pending: true })), ...C.seedWall];
    view.innerHTML = `
      <h1 style="margin-top:12px">Notes from people who get it</h1>
      <p class="muted">${esc(room)} room · Anonymous · A real person reads every note before it's shared · No numbers, no body talk</p>
      <section class="card">
        <h3>Leave a note</h3>
        <div role="group" aria-label="Kind of note" class="chips" id="kinds">
          ${Object.entries(C.wallKinds).map(([k, v], i) => `<button class="choice" style="width:auto;margin:0" data-k="${k}" aria-pressed="${i === 0}">${esc(v)}</button>`).join('')}
        </div>
        <textarea id="noteIn" maxlength="280" aria-label="Your note" placeholder="Write as much or as little as you like…"></textarea>
        <div class="counter" id="ctr" aria-hidden="true"></div>
        <div id="gentle"></div>
        <button class="btn" id="send">Send as ${esc(nick())}</button>
      </section>
      <div id="notes">
        ${notes.map((n, i) => noteHTML(n, i)).join('')}
      </div>
    `;
    let kind = 'win';
    view.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      kind = b.dataset.k;
      view.querySelectorAll('[data-k]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    const ta = $('#noteIn');
    ta.oninput = () => { const left = 280 - ta.value.length; $('#ctr').textContent = left < 40 ? 'a little room left' : ''; $('#gentle').innerHTML = ''; };
    $('#send').onclick = () => {
      const text = ta.value.trim();
      if (!text) return;
      const r = F.check(text);
      if (r.action === 'soften') { $('#gentle').innerHTML = `<div class="gentle" role="status">${S.pip ? '🐾 ' : ''}${esc(r.message)}</div>`; return; }
      const flagged = r.action === 'crisis' || r.action === 'hold';
      S.myNotes.unshift({ kind, text, nick: nick(), room, at: Date.now(), flagged });
      save();
      views.wall();
      $('#gentle').innerHTML = `<div class="gentle" role="status">${esc(r.action === 'ok' ? C.postReplies.ok : r.action === 'hold' ? C.postReplies.hold : r.message)}${r.action === 'hold' ? ' <button class="btn soft" id="gHold" style="margin-top:8px">Open the lantern</button>' : ''}</div>`;
      const g = $('#gHold'); if (g) g.onclick = openHelp;
      if (r.action === 'crisis') openHelp();
    };
    view.querySelectorAll('[data-react]').forEach((b) => b.onclick = () => {
      const id = b.dataset.react;
      S.reacted[id] = S.reacted[id] === b.dataset.r ? null : b.dataset.r; save();
      b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(S.reacted[id] === x.dataset.r)));
      if (S.reacted[id]) toast('Warmth sent 💛');
    });
    view.querySelectorAll('[data-report]').forEach((b) => b.onclick = () => { b.textContent = 'Thanks, a moderator will take a look'; b.disabled = true; });
  };

  function noteHTML(n, i) {
    const id = n.pending ? 'mine-' + n.at : 'seed-' + i;
    return `
      <article class="note ${n.pending ? 'pending' : ''}">
        <div class="meta"><span class="tag">${esc(C.wallKinds[n.kind] || '')}</span><span>${esc(n.nick)}</span></div>
        <p>${esc(n.text)}</p>
        ${n.pending
          ? `<p class="muted" style="margin:0">Only you can see this until a person has read it. Pip is carrying it over.</p>`
          : `<div class="reacts">${C.reactions.map((r) => `<button data-react="${id}" data-r="${esc(r)}" aria-pressed="${S.reacted[id] === r}">${esc(r)}</button>`).join('')}</div>
             <button class="report" data-report="${id}">Something feels off about this note</button>`}
      </article>`;
  }

  views.more = () => {
    view.innerHTML = `
      <h1 style="margin-top:12px">More</h1>
      ${CFG.creator ? `<a class="card" href="#studio" id="studioLink" style="display:block;text-decoration:none;color:inherit"${Creator.isOwner ? '' : ' hidden'}><h3>🎥 Creator studio</h3><p class="muted" style="margin:0">Only you see this. Share words and videos with everyone.</p></a>` : ''}
      ${CFG.creator ? `<a class="card" href="#messages" style="display:block;text-decoration:none;color:inherit"><h3>🕯️ From the founder</h3><p class="muted" style="margin:0">Words and videos from someone who has been there.</p></a>` : ''}
      <a class="card" href="#letter" style="display:block;text-decoration:none;color:inherit"><h3>✉️ A letter to future you</h3><p class="muted" style="margin:0">Write something now and it'll open on a day you choose.</p></a>
      <a class="card" href="#shortcuts" style="display:block;text-decoration:none;color:inherit"><h3>📲 Put Lantern on your iPhone</h3><p class="muted" style="margin:0">Home screen, Siri, Back Tap and gentle reminders.</p></a>
      <section class="card">
        <h3>Make it yours</h3>
        <label class="row"><span>Pip the companion</span><input type="checkbox" id="optPip" ${S.pip ? 'checked' : ''}></label>
        <label class="row"><span>Bible verses and prayers<br><span class="muted">A verse with your daily card and short optional prayers</span></span><input type="checkbox" id="optFaith" ${S.faith ? 'checked' : ''}></label>
        <label class="row"><span>Quiet mode<br><span class="muted">Shows the name "Notes" instead of Lantern so it's private on your screen</span></span><input type="checkbox" id="optDisguise" ${S.disguise ? 'checked' : ''}></label>
        <label class="row"><span>Where you are<br><span class="muted">Decides which help numbers you see</span></span>
          <select id="optCountry" style="width:auto">${COUNTRIES.map(([k, t]) => `<option value="${k}" ${region() === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <label class="row"><span>Look</span>
          <select id="optTheme" style="width:auto">
            <option value="auto" ${S.theme === 'auto' ? 'selected' : ''}>Match my phone</option>
            <option value="light" ${S.theme === 'light' ? 'selected' : ''}>Oat (light)</option>
            <option value="dark" ${S.theme === 'dark' ? 'selected' : ''}>Night cabin (dark)</option>
          </select></label>
      </section>
      <section class="card">
        <h3>A gentle reminder, if you'd like one</h3>
        <p class="muted">Off unless you add it. It just says "a little light is here, whenever". Never anything about food.</p>
        <label class="row"><span>Time</span><input type="time" id="remTime" value="${esc(S.reminderTime)}" style="width:auto"></label>
        <button class="btn soft" id="addCal">Add to my calendar</button>
        <p class="muted" style="margin-top:10px">You can remove it from your calendar any time. No guilt if you ignore it.</p>
      </section>
      <section class="card">
        <h3>About Lantern</h3>
        <p>Lantern is a companion, not treatment, and it isn't a replacement for a doctor or care team. It never counts, weighs or judges food. Everything you add stays on this phone.</p>
        <p class="muted">If you ever want to talk to someone about getting support, the lantern at the top has people who'd be glad to hear from you.</p>
        <button class="btn ghost" id="wipe">Delete everything on this phone</button>
      </section>
    `;
    $('#optPip').onchange = (e) => { S.pip = e.target.checked; save(); };
    $('#optFaith').onchange = (e) => { S.faith = e.target.checked; save(); };
    $('#optDisguise').onchange = (e) => { S.disguise = e.target.checked; save(); applyPrefs(); };
    $('#optCountry').onchange = (e) => { S.country = e.target.value; save(); toast('Help numbers updated'); };
    $('#optTheme').onchange = (e) => { S.theme = e.target.value; save(); applyPrefs(); };
    $('#remTime').onchange = (e) => { S.reminderTime = e.target.value || '19:30'; save(); };
    $('#addCal').onclick = downloadICS;
    $('#wipe').onclick = (e) => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to delete everything'; return; }
      try { localStorage.removeItem(KEY); } catch (e) {}
      S = load(); applyPrefs(); location.hash = '#home'; route();
    };
  };

  function downloadICS() {
    const [hh, mm] = (S.reminderTime || '19:30').split(':');
    const d = new Date(); d.setHours(+hh, +mm, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    const dt = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const title = S.disguise ? 'A little moment' : 'A little light is here, whenever ✨';
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Notes//EN', 'BEGIN:VEVENT',
      'UID:r' + Date.now() + '@local', 'DTSTAMP:' + dt, 'DTSTART:' + dt, 'DURATION:PT5M',
      'RRULE:FREQ=DAILY', 'SUMMARY:' + title, 'DESCRIPTION:' + (S.disguise ? 'Just a little moment for you.' : 'Open Lantern if you feel like it. No pressure.'),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'gentle-reminder.ics';
    document.body.appendChild(a); a.click(); a.remove();
    toast('Opening your calendar…');
  }

  views.letter = () => {
    const now = Date.now();
    const ready = S.letters.filter((l) => l.openOn <= now);
    const sealed = S.letters.filter((l) => l.openOn > now);
    view.innerHTML = `
      <h1 style="margin-top:12px">A letter to future you</h1>
      <p class="muted">Write whatever you want them to hear. It stays sealed on this phone until the day you pick.</p>
      ${ready.map((l) => `<section class="card"><p class="muted">A letter from you, written ${esc(new Date(l.at).toLocaleDateString())}</p><p class="words" style="font-size:1.15rem;white-space:pre-wrap">${esc(l.text)}</p></section>`).join('')}
      ${sealed.length ? `<section class="card"><p>✉️ You have a sealed letter waiting. It'll open on ${esc(new Date(sealed[0].openOn).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }))}.</p></section>` : ''}
      <section class="card">
        <textarea id="letterIn" aria-label="Your letter" placeholder="Dear future me…"></textarea>
        <label class="row"><span>Open it</span>
          <select id="when" style="width:auto"><option value="7">next week</option><option value="30" selected>next month</option><option value="91">in a few months</option><option value="365">next year</option></select>
        </label>
        <button class="btn" id="seal">Seal it</button>
      </section>
    `;
    $('#seal').onclick = () => {
      const text = $('#letterIn').value.trim();
      if (!text) return;
      const days = +$('#when').value;
      S.letters.push({ text, at: Date.now(), openOn: Date.now() + days * 864e5 }); save();
      if (F.check(text).action === 'crisis') { views.letter(); openHelp(); return; }
      views.letter(); toast('Sealed with care ✉️');
    };
  };

  views.shortcuts = () => {
    const base = location.href.split('#')[0].split('?')[0];
    const sc = [['Hold on', 'hold', "Hey Siri, hold on"], ['I just ate', 'ate', 'Hey Siri, I just ate'], ["Today's kind thing", 'home', "Hey Siri, kind thing"], ['My reasons', 'jar', 'Hey Siri, my reasons']];
    view.innerHTML = `
      <h1 style="margin-top:12px">Lantern on your iPhone</h1>
      <section class="card">
        <h3>1. Add to your Home Screen</h3>
        <ol class="steps"><li>Open Lantern in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow).</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>
        <p class="muted">It'll open full screen with the lantern loading screen, like a regular app.</p>
      </section>
      <section class="card">
        <h3>2. Make a Shortcut (works with Siri)</h3>
        <ol class="steps"><li>Open the <b>Shortcuts</b> app and tap <b>+</b>.</li><li>Add the action <b>Open URLs</b> and paste one of the links below.</li><li>Name the shortcut with the phrase you want to say to Siri.</li></ol>
        <ul class="list">
          ${sc.map(([n, go, siri]) => `<li style="display:block"><b>${esc(n)}</b> <span class="muted">· "${esc(siri)}"</span><br><span class="code">${esc(base)}?go=${go}</span> <button class="chip" data-copy="${esc(base)}?go=${go}">Copy</button></li>`).join('')}
        </ul>
      </section>
      <section class="card">
        <h3>3. Back Tap or Action Button (optional)</h3>
        <p><b>Back Tap:</b> Settings → Accessibility → Touch → Back Tap → Double Tap → pick your "Hold on" shortcut. Now two taps on the back of your phone opens the lantern.</p>
        <p><b>Action Button</b> (newer iPhones): Settings → Action Button → Shortcut → pick one.</p>
      </section>
      <section class="card">
        <h3>4. A gentle reminder from Shortcuts</h3>
        <p>In Shortcuts → <b>Automation</b> → <b>+</b> → <b>Time of Day</b>, pick a time, choose <b>Run Immediately</b> off, and add <b>Open URLs</b> with the "Today's kind thing" link. You'll get a soft tap to open it, and you can ignore it whenever you like.</p>
      </section>
    `;
    view.querySelectorAll('[data-copy]').forEach((b) => b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); toast('Copied'); } catch (e) { toast('Press and hold the link to copy'); }
    });
  };

  // ---------- onboarding (short, choice-first, no diagnosis questions) ----------
  function onboarding(step = 0) {
    document.body.classList.add('onboarding');
    const dots = (n) => `<div class="step-dots">${[0, 1, 2, 3, 4, 5].map((i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>`;
    if (step === 0) {
      view.innerHTML = `
        <div style="text-align:center;margin-top:8vh">
          <div class="pip" style="width:110px;height:110px;margin:0 auto">${pipSVG()}</div>
          <h1 style="margin-top:14px">Hi. Glad you're here.</h1>
          <p class="muted">Lantern is a quiet little place for hard days. No one's watching, nothing's being counted.</p>
          <button class="btn block" id="n" style="margin-top:20px">Look around</button>
          ${dots(0)}
        </div>`;
      $('#n').onclick = () => onboarding(1);
    } else if (step === 1) {
      const opts = [['looking', "Just looking around"], ['unsure', "Not sure I want anything to change"], ['company', 'Some company on hard days'], ['supporting', "I'm supporting someone else"]];
      view.innerHTML = `
        <h1 style="margin-top:6vh">What brings you here?</h1>
        <p class="muted">Every answer is a good one. You can change your mind any time.</p>
        ${opts.map(([k, t]) => `<button class="choice" data-i="${k}">${esc(t)}</button>`).join('')}
        ${dots(1)}`;
      view.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { S.intent = b.dataset.i; save(); onboarding(2); });
    } else if (step === 2) {
      view.innerHTML = `
        <h1 style="margin-top:6vh">Which fits you?</h1>
        <p class="muted">${CFG.notesWall ? 'This just helps us put you in the right notes room.' : 'This helps us keep Lantern right for you.'}</p>
        <button class="choice" data-a="child">12 or younger</button>
        <button class="choice" data-a="teen">13 to 17</button>
        <button class="choice" data-a="adult">18 or older</button>
        ${dots(2)}`;
      view.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { S.age = b.dataset.a; save(); onboarding(3); });
    } else if (step === 3) {
      const guess = guessRegion();
      view.innerHTML = `
        <h1 style="margin-top:6vh">Where are you right now?</h1>
        <p class="muted">So the Hold on button shows help you can actually call. This stays on your phone.</p>
        ${COUNTRIES.map(([k, t]) => `<button class="choice" data-c="${k}" aria-pressed="${k === guess}">${esc(t)}</button>`).join('')}
        ${dots(3)}`;
      view.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { S.country = b.dataset.c; save(); onboarding(4); });
    } else if (step === 4) {
      view.innerHTML = `
        <h1 style="margin-top:6vh">Would you like a Bible verse with your daily card?</h1>
        <p class="muted">Some people find comfort in faith, and some don't. Both are completely welcome here. You can change this any time.</p>
        <button class="choice" data-f="yes">Yes, please</button>
        <button class="choice" data-f="no">No thanks</button>
        ${dots(4)}`;
      view.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { S.faith = b.dataset.f === 'yes'; save(); onboarding(5); });
    } else {
      view.innerHTML = `
        <h1 style="margin-top:6vh">A few honest things</h1>
        <div class="card">
          <p>🕯️ Lantern is a companion, not treatment. It's not a replacement for a doctor or care team.</p>
          <p>🍽️ It will never count, weigh or judge your food.</p>
          <p>🔒 Everything you add stays on this phone.</p>
          <p style="margin:0">🏮 The <b>Hold on</b> button at the top is always there if you need a real person.</p>
        </div>
        <label class="row card" style="margin-top:0"><span>Keep Pip around?<br><span class="muted">A sleepy little friend. You can turn it off later.</span></span><input type="checkbox" id="obPip" checked></label>
        <button class="btn block" id="done">Okay</button>
        ${dots(5)}`;
      $('#done').onclick = () => {
        S.pip = $('#obPip').checked; S.onboarded = true; save();
        document.body.classList.remove('onboarding');
        markVisit();
        location.hash = '#home'; route();
      };
    }
    view.focus({ preventScroll: true });
  }

  // ---------- help sheet ----------
  let lastFocus = null;
  function openHelp() {
    lastFocus = document.activeElement;
    const reg = region();
    const world = reg === 'WORLD';
    const list = world ? C.help.US.map((h) => Object.assign({}, h, { note: 'In the US · ' + h.note })) : (C.help[reg] || C.help.US);
    $('#helpList').innerHTML = list.map((h) => `
      <li><div class="nm">${esc(h.name)}</div><div class="nt">${esc(h.note)}${h.display ? ' · ' + esc(h.display) : ''}</div>
        <div class="acts">
          ${h.call ? `<a href="tel:${h.call}">Call${h.display ? '' : ' ' + esc(h.call)}</a>` : ''}
          ${h.text ? `<a class="alt" href="sms:${h.text}">Text ${esc(h.text)}</a>` : ''}
          ${h.textTo ? `<a class="alt" href="sms:${h.textTo}&body=${encodeURIComponent(h.body)}">Text ${esc(h.body)} to ${esc(h.textTo)}</a>` : ''}
        </div></li>`).join('');
    const num = (C.emergency && C.emergency[reg]) || 'your local emergency number';
    $('#helpEmerg').textContent = C.helpEmergency.replace('{n}', num);
    if (world) {
      $('#helpList').insertAdjacentHTML('afterbegin', `<li><div class="nm">${esc(C.helpWorld.name)}</div><div class="nt">${esc(C.helpWorld.note)}</div><div class="acts"><a href="${C.helpWorld.url}" target="_blank" rel="noopener">Find help where you are</a></div></li>`);
    }
    const hp = $('#helpPrayer');
    if (S.faith) { hp.hidden = false; hp.textContent = '🙏 ' + C.prayers.hard; } else hp.hidden = true;
    const hr = $('#helpReason');
    if (S.reasons.length) { hr.hidden = false; hr.textContent = '🫙 From your jar: ' + pick(S.reasons); } else hr.hidden = true;
    $('#help').hidden = false; $('#helpBackdrop').hidden = false;
    breathLabels($('#help .breath-label'));
    $('#helpTitle').setAttribute('tabindex', '-1'); $('#helpTitle').focus();
  }
  function closeHelp() {
    $('#help').hidden = true; $('#helpBackdrop').hidden = true;
    if (/^#\/?hold$/.test(location.hash)) history.replaceState(null, '', '#home');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('#holdBtn').onclick = openHelp;
  $('#helpClose').onclick = closeHelp;
  $('#helpBackdrop').onclick = closeHelp;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#help').hidden) closeHelp(); });

  // ---------- prefs, routing ----------
  function applyPrefs() {
    const root = document.documentElement;
    if (S.theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', S.theme);
    const name = S.disguise ? 'Notes' : 'Lantern';
    $('#brand').textContent = name; document.title = name;
  }

  const currentRoute = () => (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];

  function route() {
    const tt = document.getElementById('toast'); if (tt) tt.classList.remove('show');
    // Deep links from iOS Shortcuts: ?go=hold|ate|home|jar|wall
    const params = new URLSearchParams(location.search);
    const go = params.get('go');
    if (go) { history.replaceState(null, '', location.pathname + '#' + go); }
    let r = (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];
    if (!S.onboarded) { if (r === 'hold') openHelp(); return onboarding(0); }
    document.body.classList.remove('onboarding');
    if (r === 'hold') { r = 'home'; setTimeout(openHelp, 0); }
    if (r.startsWith('game-')) { setTabs('play'); gameView(r.slice(5)); window.scrollTo(0, 0); return; }
    if ((r === 'wall' && !CFG.notesWall) || ((r === 'messages' || r === 'studio') && !CFG.creator)) r = 'home';
    if (!views[r]) r = 'home';
    setTabs(r);
    views[r]();
    window.scrollTo(0, 0);
  }
  function setTabs(r) {
    document.querySelectorAll('.tabs a').forEach((a) => {
      const on = a.dataset.tab === r || ['letter', 'shortcuts', 'messages', 'studio'].includes(r) && a.dataset.tab === 'more';
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', route);


  // ---------- creator content: only the owner can post; everyone can read ----------
  const Creator = { db: null, assets: null, isOwner: false, posts: [], ready: false, offline: false, listeners: [] };
  const onCreator = (fn) => Creator.listeners.push(fn);
  const creatorChanged = () => Creator.listeners.forEach((fn) => { try { fn(); } catch (e) {} });
  async function initCreator() {
    if (!CFG.creator) { Creator.ready = true; return; }
    if (!window.claude || typeof window.claude.use !== 'function') { Creator.ready = true; return; }
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      Creator.isOwner = user ? await user.isOwner() : false;
      if (Creator.isOwner) Creator.assets = await window.claude.use('assets');
      if (!db) { Creator.ready = true; creatorChanged(); return; }
      Creator.db = db;
      const timer = setTimeout(() => { if (!Creator.ready) { Creator.offline = true; Creator.ready = true; creatorChanged(); } }, 10000);
      db.collection('creator').orderBy('createdAt', 'desc').limit(200).onSnapshot((snap) => {
        Creator.posts = snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
        if (!snap.metadata.fromCache) { clearTimeout(timer); Creator.offline = false; }
        Creator.ready = true; creatorChanged();
      }, () => { clearTimeout(timer); Creator.ready = true; creatorChanged(); });
      creatorChanged();
    } catch (e) { Creator.ready = true; creatorChanged(); }
  }
  const blobUrl = (id) => '/_blob/' + encodeURIComponent(id);

  function postHTML(p, compact) {
    const when = p.createdAt ? new Date(p.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : '';
    return `
      <article class="creator-post${compact ? ' compact' : ''}">
        <div class="creator-by"><span class="creator-dot" aria-hidden="true">🕯️</span><span>${esc(C.creatorName)}</span>${when ? `<span class="muted">· ${esc(when)}</span>` : ''}</div>
        ${p.title ? `<h3>${esc(p.title)}</h3>` : ''}
        ${p.videoId ? `<video class="creator-video" src="${blobUrl(p.videoId)}" controls playsinline preload="metadata"></video>` : ''}
        ${p.text ? `<p class="creator-text">${esc(p.text)}</p>` : ''}
      </article>`;
  }

  function creatorSlot() {
    const el = document.getElementById('creatorSlot');
    if (!el) return;
    const featured = Creator.posts.find((p) => p.featured) || Creator.posts[0];
    if (!featured) { el.innerHTML = ''; return; }
    el.innerHTML = `<section class="card creator-card">${postHTML(featured, true)}
      ${Creator.posts.length > 1 ? '<a class="more-link" href="#messages">More from the founder</a>' : ''}</section>`;
  }
  onCreator(() => {
    creatorSlot();
    const r = currentRoute();
    if (r === 'messages') views.messages();
    if (r === 'more') { const s = document.getElementById('studioLink'); if (s) s.hidden = !Creator.isOwner; }
    if (r === 'studio') renderStudioList();
  });

  views.messages = () => {
    view.innerHTML = `
      <h1 style="margin-top:12px">From the founder</h1>
      <p class="muted">Words and videos from someone who has been where you are.</p>
      ${!Creator.ready ? '<p class="muted">Loading…</p>' : Creator.posts.length
        ? Creator.posts.map((p) => `<section class="card">${postHTML(p)}</section>`).join('')
        : '<div class="card"><p>Nothing here yet. New words and videos will show up here when they\'re shared.</p></div>'}
      ${Creator.offline ? '<p class="muted">Can\'t reach new messages right now. What you see may be out of date.</p>' : ''}
    `;
  };

  views.studio = () => {
    if (!Creator.isOwner) { view.innerHTML = '<div class="card" style="margin-top:20px"><p>This space is only for the person who made Lantern.</p></div>'; return; }
    view.innerHTML = `
      <h1 style="margin-top:12px">Creator studio</h1>
      <p class="muted">Only you can see this page. What you share shows up for everyone on their Today screen and under "From the founder".</p>
      <section class="card">
        <label for="stTitle"><h3>Title <span class="muted">(optional)</span></h3></label>
        <input id="stTitle" type="text" maxlength="80" placeholder="A little note for tonight">
        <label for="stText"><h3 style="margin-top:14px">Your words</h3></label>
        <textarea id="stText" maxlength="1200" placeholder="Write something kind…"></textarea>
        <label for="stVideo"><h3 style="margin-top:14px">Video <span class="muted">(optional)</span></h3></label>
        <input id="stVideo" type="file" accept="video/mp4,video/webm">
        <p class="muted" style="margin-top:6px">MP4 or WebM, up to 20 MB. If an iPhone video won't upload, save it as "Most Compatible" in Settings → Camera → Formats, or share it at a smaller size.</p>
        <label class="row"><span>Feature it on everyone's Today screen</span><input type="checkbox" id="stFeature" checked></label>
        <div id="stCheck"></div>
        <button class="btn" id="stPost">Share it</button>
        <p id="stStatus" class="muted" role="status" aria-live="polite"></p>
      </section>
      <h2>What you've shared</h2>
      <div id="studioList"></div>
    `;
    $('#stText').oninput = () => { $('#stCheck').innerHTML = ''; delete $('#stPost').dataset.ok; };
    $('#stPost').onclick = postCreator;
    renderStudioList();
  };

  // Gentle check of the founder's own words against the same rules the rest of the app follows.
  function creatorWarnings(text) {
    const w = [];
    const r = F.check(text);
    if (r.action === 'soften') w.push(r.message);
    if (/\bcalori|\bweigh|\bportion|\bhealthy\b|\bjunk\b|\bguilt[- ]free|\bcheat\b|\bburn\b|\bdiet\b|\bskinny\b|\bthin\b/i.test(text)) w.push('This mentions food or body words that can be hard for some people to read.');
    if (/\byou (must|should|need to)\b/i.test(text)) w.push('"Should" and "must" can feel like pressure. Maybe try "you could" or "it\'s okay to".');
    return w;
  }

  async function postCreator() {
    const btn = $('#stPost'), status = $('#stStatus');
    const title = $('#stTitle').value.trim(), text = $('#stText').value.trim();
    const file = $('#stVideo').files && $('#stVideo').files[0];
    if (!text && !file) { status.textContent = 'Add some words or a video first.'; return; }
    const warns = creatorWarnings(title + ' ' + text);
    if (warns.length && !btn.dataset.ok) {
      $('#stCheck').innerHTML = `<div class="gentle">${warns.map(esc).join('<br>')}<br><b>Share anyway?</b> Tap again to share as it is, or edit it first.</div>`;
      btn.dataset.ok = '1'; return;
    }
    if (file && file.size > 20 * 1024 * 1024) { status.textContent = 'That video is over 20 MB. Try a shorter clip or a smaller size.'; return; }
    btn.disabled = true;
    try {
      let videoId = null;
      if (file) {
        if (!Creator.assets) throw { code: 'not_granted' };
        status.textContent = 'Uploading your video…';
        const type = /\.webm$/i.test(file.name) ? 'video/webm' : 'video/mp4';
        const up = await Creator.assets.upload(file, { type: file.type === 'video/webm' || file.type === 'video/mp4' ? file.type : type });
        videoId = up.id;
      }
      status.textContent = 'Sharing…';
      const featured = $('#stFeature').checked;
      if (featured) {
        for (const p of Creator.posts.filter((p) => p.featured)) await Creator.db.collection('creator').doc(p.id).update({ featured: false });
      }
      await Creator.db.collection('creator').add({ title, text, videoId, featured, createdAt: Date.now() });
      views.studio();
      $('#stStatus').textContent = 'Shared. Everyone will see it next time they open Lantern.';
    } catch (e) {
      const code = e && e.code;
      status.textContent = code === 'too_large' ? 'That video is too big. Try a shorter clip.'
        : code === 'unsupported_type' ? 'That video format isn\'t supported. Use MP4 or WebM.'
        : code === 'quota_or_state' || code === 'quota_exceeded' ? 'Storage is full. Delete an older video to make room.'
        : code === 'rate_limited' ? 'That was a lot at once. Wait a moment and try again.'
        : 'Couldn\'t share that right now. Please try again in a moment.';
      btn.disabled = false;
    }
  }

  function renderStudioList() {
    const el = document.getElementById('studioList');
    if (!el) return;
    if (!Creator.posts.length) { el.innerHTML = '<p class="muted">Nothing yet. Your first message will appear here.</p>'; return; }
    el.innerHTML = Creator.posts.map((p) => `
      <section class="card">${postHTML(p)}
        <div class="btn-row">
          ${p.featured ? '<span class="chip" style="border-style:solid">Featured on Today</span>' : `<button class="btn soft" data-feature="${esc(p.id)}">Feature on Today</button>`}
          <button class="btn ghost" data-remove="${esc(p.id)}">Delete</button>
        </div>
      </section>`).join('');
    el.querySelectorAll('[data-feature]').forEach((b) => b.onclick = async () => {
      b.disabled = true;
      try {
        for (const p of Creator.posts.filter((p) => p.featured)) await Creator.db.collection('creator').doc(p.id).update({ featured: false });
        await Creator.db.collection('creator').doc(b.dataset.feature).update({ featured: true });
      } catch (e) { b.disabled = false; toast('Couldn\'t change that. Try again.'); }
    });
    el.querySelectorAll('[data-remove]').forEach((b) => b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; return; }
      b.disabled = true;
      const p = Creator.posts.find((x) => x.id === b.dataset.remove);
      try {
        await Creator.db.collection('creator').doc(b.dataset.remove).delete();
        if (p && p.videoId && Creator.assets) { try { await Creator.assets.delete(p.videoId); } catch (e) {} }
        toast('Deleted');
      } catch (e) { b.disabled = false; toast('Couldn\'t delete that. Try again.'); }
    });
  }

  // ---------- start ----------
  if (!CFG.notesWall) { const w = document.querySelector('.tabs a[data-tab="wall"]'); if (w) w.remove(); }
  applyPrefs();
  if (!canSave()) setTimeout(warnNoSave, 1600);
  if (S.onboarded) markVisit();
  route();
  initCreator();
  const splash = $('#splash');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const deep = /[?&]go=hold/.test(location.search) || /^#\/?hold$/.test(location.hash);
  setTimeout(() => { splash.classList.add('gone'); setTimeout(() => splash.remove(), 500); }, deep || reduce ? 150 : 1400);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  window.__lantern = { state: () => S };
})();
