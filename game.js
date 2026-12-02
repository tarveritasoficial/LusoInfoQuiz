(() => {
  'use strict';

  const SVGNS = 'http://www.w3.org/2000/svg';
  const NATIONAL = ['distritos', 'nuts1', 'nuts2', 'nuts3'];
  const CONC = window.CONCELHOS || [];          // [{key, district, prep, count}]
  const concByKey = Object.fromEntries(CONC.map(c => [c.key, c]));
  const LEVEL_INFO = {
    distritos: { what: 'os <strong>18 distritos</strong> e as <strong>2 regiões autónomas</strong>', unit: 'distritos e regiões' },
    nuts1: { what: 'as <strong>3 regiões NUTS I</strong>: Continente, Açores e Madeira', unit: 'regiões NUTS I' },
    nuts2: { what: 'as <strong>9 regiões NUTS II</strong> (divisão de 2024)', unit: 'regiões NUTS II' },
    nuts3: { what: 'as <strong>26 sub-regiões NUTS III</strong> (divisão de 2024)', unit: 'sub-regiões NUTS III' }
  };
  function infoFor(k) {
    if (LEVEL_INFO[k]) return LEVEL_INFO[k];
    const c = concByKey[k];
    const where = c.label || `do distrito ${c.prep} ${c.district}`;
    return { what: `os <strong>${c.count} concelhos</strong> ${where}`, unit: `concelhos ${where}` };
  }

  // Os mapas de concelhos só são carregados quando escolhidos.
  function loadLevel(k) {
    if (LEVELS[k]) return Promise.resolve();
    return new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = 'maps/' + k + '.js';
      s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  let REGIONS = [], TOTAL = 0, byId = {};
  const INSETS = ['açores', 'madeira'];

  const $ = sel => document.querySelector(sel);
  const screens = { home: $('#screen-home'), start: $('#screen-start'), game: $('#screen-game'), end: $('#screen-end') };
  const map = $('#map');

  const store = {
    get(k, def) { try { const v = localStorage.getItem('vh:' + k); return v == null ? def : JSON.parse(v); } catch { return def; } },
    set(k, v) { try { localStorage.setItem('vh:' + k, JSON.stringify(v)); } catch {} }
  };

  let mode = store.get('mode', 'classic');
  let level = store.get('level', 'distritos');
  if (!LEVELS[level] && !concByKey[level]) level = 'distritos';
  let lastConc = concByKey[level] ? level : store.get('lastConc', CONC[0] && CONC[0].key);
  let soundOn = store.get('sound', true);
  let state = null;
  let timerId = null;
  // Temporizadores de transição (revelar, fim de jogo): cancelados ao sair ou recomeçar.
  let pending = [];
  function later(fn, ms) { const id = setTimeout(() => { pending = pending.filter(x => x !== id); fn(); }, ms); pending.push(id); }
  function clearPending() { pending.forEach(clearTimeout); pending = []; }
  let toastId = null;

  // ---------- Mapa ----------
  let els = {};      // id -> path
  let frames = {};   // id -> rect (moldura dos arquipélagos)
  let labels = {};   // id -> text
  let builtLevel = null;

  function buildMap() {
    if (builtLevel === level) return;
    builtLevel = level;
    const L = LEVELS[level];
    REGIONS = L.regions; TOTAL = REGIONS.length;
    byId = Object.fromEntries(REGIONS.map(r => [r.id, r]));
    els = {}; frames = {}; labels = {};
    map.replaceChildren();
    map.setAttribute('viewBox', L.viewBox);
    const gFrames = document.createElementNS(SVGNS, 'g');
    const gRegions = document.createElementNS(SVGNS, 'g');
    const gLabels = document.createElementNS(SVGNS, 'g');
    map.append(gFrames, gRegions, gLabels);

    // Caixas decorativas (ex.: grupos de ilhas dos Açores)
    for (const d of L.decor || []) {
      const r = document.createElementNS(SVGNS, 'rect');
      r.setAttribute('x', d.x); r.setAttribute('y', d.y); r.setAttribute('width', d.w); r.setAttribute('height', d.h);
      r.setAttribute('rx', 10); r.setAttribute('class', 'group-frame');
      const t = document.createElementNS(SVGNS, 'text');
      t.setAttribute('x', d.x + 4); t.setAttribute('y', d.y - 6); t.setAttribute('class', 'group-label');
      t.textContent = d.label;
      gFrames.append(r, t);
    }

    for (const r of REGIONS) {
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', r.d);
      p.setAttribute('class', 'region');
      p.dataset.id = r.id;
      gRegions.appendChild(p);
      els[r.id] = p;
    }

    // Molduras dos arquipélagos: toda a área conta como toque (ilhas são pequenas).
    for (const id of INSETS) {
      if (!byId[id]) continue;
      const b = bboxOf(byId[id].d);
      const pad = 8;
      const rect = document.createElementNS(SVGNS, 'rect');
      rect.setAttribute('x', b.x - pad); rect.setAttribute('y', b.y - pad);
      rect.setAttribute('width', b.width + pad * 2); rect.setAttribute('height', b.height + pad * 2);
      rect.setAttribute('rx', 8);
      rect.setAttribute('class', 'inset-frame');
      rect.dataset.id = id;
      gFrames.appendChild(rect);
      frames[id] = rect;
    }

    for (const r of REGIONS) {
      const isInset = !!frames[r.id];
      const b = bboxOf(r.d);
      if (isInset) { b.x -= 8; b.y -= 8; b.width += 16; b.height += 16; }
      const t = document.createElementNS(SVGNS, 'text');
      t.setAttribute('x', isInset ? b.x + b.width / 2 : r.lx);
      t.setAttribute('y', isInset ? b.y + b.height + 8 : r.ly);
      t.setAttribute('class', 'region-label' + (!isInset && (b.width < 40 || TOTAL > 20) ? ' small' : ''));
      t.textContent = r.short || r.name;
      t.style.display = 'none';
      gLabels.appendChild(t);
      labels[r.id] = t;
    }
  }

  // Caixa calculada a partir do caminho (getBBox falha enquanto o ecrã está escondido).
  function bboxOf(d) {
    const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < n.length; i += 2) {
      x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
      y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
    }
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  }

  function setRegionClass(id, cls) {
    els[id].classList.remove('done', 'revealed');
    if (frames[id]) frames[id].classList.remove('done', 'revealed');
    if (cls) {
      els[id].classList.add(cls);
      if (frames[id]) frames[id].classList.add(cls);
    }
  }

  function retrigger(el, cls, ms) {
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
    if (ms) setTimeout(() => el.classList.remove(cls), ms);
  }

  function resetMap() {
    for (const r of REGIONS) {
      setRegionClass(r.id, null);
      els[r.id].classList.remove('wrong', 'hint', 'flash');
      labels[r.id].style.display = 'none';
    }
  }

  // ---------- Som & vibração ----------
  let actx = null;
  function beep(freqs, dur = 0.12, type = 'sine', gain = 0.12) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      let t = actx.currentTime;
      for (const f of freqs) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(gain, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(actx.destination);
        o.start(t); o.stop(t + dur);
        t += dur * 0.8;
      }
    } catch {}
  }
  const sfx = {
    ok: () => beep([660, 880], 0.1, 'triangle'),
    bad: () => beep([200, 150], 0.14, 'sawtooth', 0.06),
    reveal: () => beep([440, 330], 0.16, 'triangle'),
    win: () => beep([523, 659, 784, 1047], 0.16, 'triangle')
  };
  const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  function updateSoundBtn() {
    $('#btn-sound').classList.toggle('muted', !soundOn);
  }

  // ---------- Toast ----------
  function toast(msg, kind = '') {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast show ' + kind;
    clearTimeout(toastId);
    toastId = setTimeout(() => t.classList.remove('show'), 1400);
  }

  // ---------- Fluxo de jogo ----------
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function show(name) {
    for (const k in screens) screens[k].classList.toggle('active', k === name);
  }

  function fmtTime(ms) {
    const s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  async function startGame() {
    try { await loadLevel(level); } catch { toast('Sem ligação para carregar o mapa', 'bad'); return; }
    clearPending();
    clearInterval(timerId);
    buildMap();
    resetMap();
    state = {
      mode,
      queue: shuffle(REGIONS.map(r => r.id)),
      idx: 0,
      attempts: 0,
      errors: 0,
      correct: 0,
      revealed: [],
      start: Date.now(),
      locked: false
    };
    show('game');
    $('#stat-errors').style.visibility = mode === 'explore' ? 'hidden' : '';
    $('#stat-time').style.visibility = mode === 'explore' ? 'hidden' : '';

    if (mode === 'explore') {
      $('#prompt-label').textContent = 'Modo explorar';
      $('#prompt-name').textContent = 'Toca numa região';
      $('#stat-progress').textContent = '0/' + TOTAL;
      $('#progress-bar').style.width = '0%';
      state.seen = new Set();
      return;
    }
    clearInterval(timerId);
    timerId = setInterval(() => { $('#stat-time').textContent = fmtTime(Date.now() - state.start); }, 250);
    $('#stat-time').textContent = '0:00';
    updateHud();
    nextPrompt();
  }

  function current() { return state.queue[state.idx]; }

  function nextPrompt() {
    state.attempts = 0;
    state.locked = false;
    $('#prompt-label').textContent = 'Onde fica';
    $('#prompt-name').textContent = byId[current()].name;
    retrigger($('#prompt'), 'pop', 400);
  }

  function updateHud() {
    const done = state.idx;
    $('#stat-progress').textContent = done + '/' + TOTAL;
    $('#stat-errors').textContent = state.errors + ' ✕';
    $('#progress-bar').style.width = (done / TOTAL * 100) + '%';
  }

  function onTap(id) {
    if (!state || !screens.game.classList.contains('active')) return;
    const r = byId[id];

    if (state.mode === 'explore') {
      labels[id].style.display = '';
      retrigger(els[id], 'flash', 600);
      $('#prompt-label').textContent = 'Isto é';
      $('#prompt-name').textContent = r.name;
      retrigger($('#prompt'), 'pop', 400);
      sfx.ok();
      state.seen.add(id);
      $('#stat-progress').textContent = state.seen.size + '/' + TOTAL;
      $('#progress-bar').style.width = (state.seen.size / TOTAL * 100) + '%';
      if (state.seen.size === TOTAL) toast('Já viste todas! Experimenta o modo Clássico.', 'good');
      return;
    }

    if (state.locked) return;
    if (els[id].classList.contains('done') || els[id].classList.contains('revealed')) {
      toast(r.name + ' já está encontrado');
      return;
    }

    if (id === current()) {
      state.correct++;
      setRegionClass(id, 'done');
      labels[id].style.display = '';
      sfx.ok(); vibrate(25);
      toast('✓ ' + r.name, 'good');
      advance();
    } else {
      state.errors++;
      state.attempts++;
      retrigger(els[id], 'wrong', 500);
      retrigger($('#prompt'), 'shake', 400);
      sfx.bad(); vibrate([40, 40, 40]);
      toast(state.mode === 'hard' ? '✕ Errado' : '✕ Isso é ' + r.name, 'bad');
      updateHud();
      const maxAttempts = state.mode === 'hard' ? 1 : 3;
      if (state.attempts >= maxAttempts) reveal();
    }
  }

  function reveal() {
    const id = current();
    state.locked = true;
    state.revealed.push(id);
    sfx.reveal();
    retrigger(els[id], 'hint', 2400);
    $('#prompt-label').textContent = 'Era aqui';
    later(() => {
      els[id].classList.remove('hint');
      setRegionClass(id, 'revealed');
      labels[id].style.display = '';
      advance();
    }, state.mode === 'hard' ? 1300 : 2000);
  }

  function advance() {
    state.idx++;
    updateHud();
    if (state.idx >= TOTAL) {
      state.locked = true;
      clearInterval(timerId);
      later(endGame, 700);
    } else {
      nextPrompt();
    }
  }

  function starsFor(s) {
    if (s.revealed.length === 0 && s.errors <= 1) return 3;
    if (s.revealed.length <= 2 && s.errors <= 6) return 2;
    return 1;
  }

  function endGame() {
    const s = state;
    const time = Date.now() - s.start;
    const stars = starsFor(s);
    const acc = Math.round(s.correct / Math.max(1, s.correct + s.errors) * 100);
    sfx.win(); vibrate([30, 60, 30, 60, 80]);

    $('#stars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : 'off'}">★</span>`).join('');
    $('#end-title').textContent = ['', 'Bom esforço!', 'Muito bem!', 'Perfeito, Viriato!'][stars];
    $('#res-time').textContent = fmtTime(time);
    $('#res-acc').textContent = acc + '%';
    $('#res-err').textContent = s.errors;

    $('#res-missed').innerHTML = s.revealed.length
      ? 'Para rever: ' + s.revealed.map(id => `<b>${byId[id].name}</b>`).join(', ')
      : '';

    // Recorde: menos regiões reveladas, depois menos erros, depois menos tempo.
    const key = bestKey(s.mode);
    const prev = store.get(key, null);
    const cur = { time, errors: s.errors, revealed: s.revealed.length, stars };
    const better = !prev ||
      cur.revealed < prev.revealed ||
      (cur.revealed === prev.revealed && (cur.errors < prev.errors || (cur.errors === prev.errors && cur.time < prev.time)));
    if (better) store.set(key, cur);
    if (window.GameHub) GameHub.refresh();
    $('#res-record').textContent = better
      ? (prev ? '🏆 Novo recorde!' : '🏆 Primeiro recorde registado!')
      : `Recorde: ${fmtTime(prev.time)} · ${prev.errors} erros`;

    state.result = { time, errors: s.errors, stars, mode: s.mode };
    show('end');
  }

  function renderBest() {
    if (mode === 'explore') { $('#best-line').textContent = 'Sem tempo nem erros: só aprender.'; return; }
    const b = store.get(bestKey(mode), null);
    $('#best-line').textContent = b ? `Recorde: ${'★'.repeat(b.stars)} ${fmtTime(b.time)} · ${b.errors} erros` : 'Ainda sem recorde neste modo.';
  }

  // Os recordes dos distritos mantêm a chave antiga para não se perderem.
  function bestKey(m) { return level === 'distritos' ? 'best:' + m : 'best:' + level + ':' + m; }

  function renderLevels() {
    const box = $('#levels');
    const isConc = !!concByKey[level];
    const chips = NATIONAL.map(k => [k, LEVELS[k].title, k === level]);
    if (CONC.length) chips.push([lastConc, 'Concelhos', isConc]);
    box.replaceChildren(...chips.map(([k, title, on]) => {
      const b = document.createElement('button');
      b.className = 'chip' + (on ? ' active' : '');
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on);
      b.textContent = title;
      b.addEventListener('click', () => selectLevel(k));
      return b;
    }));
    const sel = $('#district');
    sel.hidden = !isConc;
    if (isConc) sel.value = level;
    $('#lead-what').innerHTML = infoFor(level).what;
  }

  function fillDistricts() {
    const sel = $('#district');
    const groups = {};
    for (const c of CONC) (groups[c.group || 'Distritos'] ||= []).push(c);
    sel.replaceChildren(...Object.entries(groups).map(([name, list]) => {
      const g = document.createElement('optgroup');
      g.label = name === 'NUTS III' ? 'Por NUTS III (2024)' : name === 'Distritos' ? 'Por distrito' : name;
      g.append(...list.map(c => {
        const o = document.createElement('option');
        o.value = c.key; o.textContent = `${c.ra ? 'R. A. ' : ''}${c.district} · ${c.count} concelhos`;
        return o;
      }));
      return g;
    }));
    sel.addEventListener('change', () => selectLevel(sel.value));
  }

  function selectLevel(k) {
    level = k;
    store.set('level', k);
    if (concByKey[k]) { lastConc = k; store.set('lastConc', k); loadLevel(k).catch(() => {}); }
    renderLevels();
    renderBest();
  }

  function selectMode(m) {
    mode = m;
    store.set('mode', m);
    document.querySelectorAll('.mode').forEach(b => {
      const on = b.dataset.mode === m;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on);
    });
    renderBest();
  }

  async function share() {
    const r = state && state.result;
    const text = r
      ? `Encontrei ${TOTAL} ${infoFor(level).unit} de Portugal em ${fmtTime(r.time)} com ${r.errors} erros ${'★'.repeat(r.stars)} — LusoInfoQuiz`
      : 'LusoInfoQuiz — conheces o mapa de Portugal?';
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) await navigator.share({ title: 'LusoInfoQuiz', text, url });
      else { await navigator.clipboard.writeText(text + ' ' + url); toast('Copiado!'); }
    } catch {}
  }

  function quit() {
    clearInterval(timerId);
    clearPending();
    state = null;
    renderBest();
    show('start');
  }

  // O menu por capítulos é a página inicial; "#mapa" abre a escolha do mapa (o botão Voltar funciona).
  function route() {
    quit();
    if (location.hash !== '#mapa') { if (window.GameHub) GameHub.refresh(); show('home'); }
  }
  function goHome() {
    if (location.hash === '#mapa') location.hash = '';
    else route();
  }

  // ---------- Ligações ----------
  map.addEventListener('click', e => {
    const id = e.target.dataset && e.target.dataset.id;
    if (id) onTap(id);
  });
  fillDistricts();
  renderLevels();
  selectMode(mode);
  updateSoundBtn();

  document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => selectMode(b.dataset.mode)));
  $('#btn-play').addEventListener('click', startGame);
  $('#btn-again').addEventListener('click', startGame);
  $('#btn-menu').addEventListener('click', goHome);
  window.addEventListener('hashchange', route);
  route();
  $('#btn-quit').addEventListener('click', quit);
  $('#btn-share').addEventListener('click', share);
  $('#btn-sound').addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); updateSoundBtn(); if (soundOn) sfx.ok(); });
})();
