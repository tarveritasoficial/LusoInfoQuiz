// Motor comum dos quizzes de mapa (rios, castelos, ...): ecrãs, modos, tentativas, recordes,
// zoom/arrastar, partilha e fim de jogo. Cada jogo só define o que desenha e como acerta num item.
// QuizCore.start({ id, title, hero, lead, find, tapHint, exploreTap, exploreHint, revealLabel, allFound, perfect,
//                  review, allRight, unit, units, items, round, bestKey, draw(svg), hit(pt, tol), mark(item, cls),
//                  isMarked(item), wrong(item) })
(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg', $ = id => document.getElementById(id);
const TRIES = { classic: 3, hard: 1 };
const fmt = ms => window.GameHub.fmt(ms);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function el(tag, attrs, parent) { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v); if (parent) parent.append(n); return n; }

function template(c) {
  return `
<section id="screen-start" class="screen active"><div class="start-card">
<nav class="game-nav"><a href="index.html">← Menu</a></nav>
<h1>${c.title}</h1>
<div class="modes" role="radiogroup" aria-label="Modo de jogo">
<button class="mode active" data-mode="classic" role="radio" aria-checked="true"><b>Clássico</b></button>
<button class="mode" data-mode="hard" role="radio" aria-checked="false"><b>Difícil</b></button>
<button class="mode" data-mode="explore" role="radio" aria-checked="false"><b>Explorar</b></button>
</div>
<div class="rounds" id="rounds" role="radiogroup" aria-label="Número de perguntas"></div>
<button id="play" class="btn primary">Jogar</button>
<p class="best" id="best"></p>
<section class="game-library" aria-label="Outros jogos"><h2 class="game-library-title">Outros quizzes</h2><div data-more-games="${c.id}"></div></section>
</div></section>
<section id="screen-game" class="screen">
<header class="hud"><button class="icon-btn" id="quit" aria-label="Sair">←</button><div class="stats"><span id="progress-text">0/0</span><span id="timer" class="game-clock">0:00</span><span id="errors">0 ✕</span></div></header>
<div class="progress"><div id="progress-bar"></div></div>
<div class="prompt" id="prompt"><small id="prompt-label"></small><strong id="prompt-name">—</strong><span class="lives" id="lives" aria-label="Tentativas"></span><p class="hintline" id="hintline"></p></div>
<div class="map-wrap"><svg id="quiz-map" viewBox="0 0 400 600" role="img" aria-label="${c.title}"></svg>
<div class="zoom"><button id="zin" aria-label="Aproximar">+</button><button id="zout" aria-label="Afastar">−</button><button id="zreset" aria-label="Ver tudo">⌂</button></div><div id="toast" class="toast" aria-live="polite"></div></div>
</section>
<section id="screen-end" class="screen"><div class="start-card end"><div class="stars" id="stars"></div><h2 id="end-title">Muito bem!</h2>
<div class="results"><div><b id="time">0:00</b><small>tempo</small></div><div><b id="accuracy">100%</b><small>precisão</small></div><div><b id="mistakes">0</b><small>erros</small></div></div>
<p id="missed" class="missed"></p><button id="again" class="btn primary">Jogar outra vez</button>
<div class="row"><button id="share" class="btn ghost">Partilhar</button><button id="menu" class="btn ghost">Menu</button></div>

</div></section>`;
}

// Afasta marcadores quase sobrepostos (a menos de ~3 km) para se poderem escolher com o zoom máximo.
const MAX_ZOOM = 10, MIN_GAP = 3.2;
function spread(points) {
  for (let pass = 0; pass < 40; pass++) {
    let moved = false;
    for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
      const a = points[i], b = points[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= MIN_GAP - 0.01) continue;
      const ux = d ? dx / d : 1, uy = d ? dy / d : 0, push = (MIN_GAP - d) / 2;
      a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push; moved = true;
    }
    if (!moved) return;
  }
}
const label = item => item.short || item.name;

function start(c) {
  document.body.dataset.game = c.id;
  $('app').innerHTML = template(c);
  window.GameHub.refresh();
  const svg = $('quiz-map'), byId = new Map(c.items.map(i => [i.id, i]));
  const TAP = 14;
  const isPoints = c.items.every(i => Number.isFinite(i.x) && Number.isFinite(i.y));
  if (isPoints) spread(c.items);
  // Marcadores mais pequenos à medida que se aproxima, para os separar.
  const markerScale = z => 0.85 / Math.pow(z, 0.62), DOT = 0.6; // DOT: tamanho dos círculos
  let autoZoomed = false;
  // Número de perguntas por jogo: 10, um valor intermédio ou todas.
  const all = c.items.length, SIZES = [...new Set([10, c.round || 20, all].filter(n => n <= all))];
  let size = (() => { let n; try { n = +localStorage.getItem('lusoinfoquiz-round'); } catch (e) { /* sem armazenamento */ } n = n || 10; return SIZES.includes(n) ? n : n > 10 ? all : SIZES[0]; })();
  const recordKey = () => size === all ? mode : mode + ':' + size;
  let mode = 'classic', deck = [], idx = 0, errors = 0, correct = 0, tries = 0;
  let seen = new Set(), missed = new Set(), t0 = 0, locked = false, timer = null, toastTimer = null, pending = [], last = null;

  // ---- Zoom e arrastar (para separar itens muito próximos) ----
  const VB = { x: 0, y: 0, w: 400, h: 600 }; let zoom = 1;
  function applyView() {
    svg.setAttribute('viewBox', `${VB.x.toFixed(1)} ${VB.y.toFixed(1)} ${VB.w.toFixed(1)} ${VB.h.toFixed(1)}`);
    svg.style.setProperty('--s', (0.82 / Math.pow(zoom, 0.62)).toFixed(3));
    svg.style.setProperty('--m', (markerScale(zoom) * DOT).toFixed(3));
    svg.style.setProperty('--t', markerScale(zoom).toFixed(3));
  }
  function clampView() {
    if (zoom === 1) { VB.x = 0; VB.y = 0; VB.w = 400; VB.h = 600; return; }
    VB.x = Math.max(-60, Math.min(460 - VB.w, VB.x)); VB.y = Math.max(-40, Math.min(640 - VB.h, VB.y));
  }
  function zoomAt(f, px, py) {
    const nz = Math.max(1, Math.min(MAX_ZOOM, zoom * f)); f = nz / zoom; if (f === 1) return;
    autoZoomed = false;
    VB.x = px - (px - VB.x) / f; VB.y = py - (py - VB.y) / f; VB.w /= f; VB.h /= f; zoom = nz; clampView(); applyView();
  }
  function resetView() { zoom = 1; autoZoomed = false; clampView(); applyView(); }
  // Se o toque calhar entre marcadores sobrepostos, aproxima em vez de contar um erro.
  function zoomIfCrowded(item, pt) {
    if (!isPoints || zoom >= MAX_ZOOM - 0.01) return false;
    const m = markerScale(zoom), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), d0 = dist(item, pt);
    const rivals = c.items.filter(o => o !== item && dist(o, item) < 14 * m && dist(o, pt) - d0 < 7 * m);
    const group = [item, ...rivals];
    if (!rivals.length || group.every(o => c.isMarked(o))) return false;
    zoom = Math.min(MAX_ZOOM, zoom * 2.2); VB.w = 400 / zoom; VB.h = 600 / zoom;
    VB.x = group.reduce((s, o) => s + o.x, 0) / group.length - VB.w / 2;
    VB.y = group.reduce((s, o) => s + o.y, 0) / group.length - VB.h / 2;
    autoZoomed = true; clampView(); applyView(); toast('Locais muito juntos: toca outra vez.', true);
    return true;
  }
  const toSvg = (cx, cy) => { const m = svg.getScreenCTM(); return m ? new DOMPoint(cx, cy).matrixTransform(m.inverse()) : { x: 200, y: 300 }; };
  const pointers = new Map(); let dragged = false, lastDist = 0;
  svg.addEventListener('pointerdown', e => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }); dragged = false; lastDist = 0; });
  svg.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId), m = svg.getScreenCTM(); if (!p || !m) return;
    if (pointers.size === 1) {
      if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 6) dragged = true;
      if (dragged && zoom > 1) { VB.x -= (e.clientX - p.x) / m.a; VB.y -= (e.clientY - p.y) / m.d; clampView(); applyView(); }
    } else if (pointers.size === 2) {
      dragged = true; const o = [...pointers].find(([id]) => id !== e.pointerId)[1];
      const d = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      if (lastDist) { const q = toSvg((e.clientX + o.x) / 2, (e.clientY + o.y) / 2); zoomAt(d / lastDist, q.x, q.y); }
      lastDist = d;
    }
    p.x = e.clientX; p.y = e.clientY;
  });
  const endPtr = e => { pointers.delete(e.pointerId); lastDist = 0; };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => svg.addEventListener(t, endPtr));
  svg.addEventListener('wheel', e => { e.preventDefault(); const q = toSvg(e.clientX, e.clientY); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, q.x, q.y); }, { passive: false });
  const zoomBtn = f => zoomAt(f, VB.x + VB.w / 2, VB.y + VB.h / 2);

  // ---- Estado do jogo ----
  const show = s => ['start', 'game', 'end'].forEach(x => $('screen-' + x).classList.toggle('active', x === s));
  const current = () => byId.get(deck[idx]);
  const total = () => mode === 'explore' ? c.items.length : deck.length;
  const later = (fn, ms) => { const id = setTimeout(() => { pending = pending.filter(x => x !== id); fn(); }, ms); pending.push(id); };
  const stopAll = () => { clearInterval(timer); timer = null; pending.forEach(clearTimeout); pending = []; };
  const vibrate = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* sem vibração */ } };
  function toast(msg, good = false) {
    const t = $('toast'); clearTimeout(toastTimer); t.textContent = msg; t.className = 'toast show ' + (good ? 'good' : 'bad');
    toastTimer = setTimeout(() => t.classList.remove('show'), 1250);
  }
  function hearts() { $('lives').textContent = mode === 'explore' ? '' : '♥'.repeat(Math.max(0, TRIES[mode] - tries)) + '♡'.repeat(Math.min(TRIES[mode], tries)); }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti'; const cols = ['#f2c14e', '#c8102e', '#21965a', '#fdfaf2', '#4aa3df'];
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i');
      p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${(Math.random() * .6).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.4).toFixed(2)}s;transform:rotate(${Math.floor(Math.random() * 360)}deg)`;
      box.append(p);
    }
    document.body.append(box); setTimeout(() => box.remove(), 3800);
  }
  function setPrompt() {
    tries = 0; locked = false; const ex = mode === 'explore';
    if (autoZoomed) resetView();
    $('prompt-label').textContent = ex ? 'Explora o mapa' : c.find;
    setName(ex ? c.exploreTap : label(current()));
    $('hintline').textContent = ex ? 'Toca num local para o identificar.' : current().short ? current().name : 'Toca no mapa.'; hearts();
  }
  // Textos compridos (designações, curiosidades) usam letra mais pequena.
  function setName(text) { const n = $('prompt-name'); n.textContent = text; n.classList.toggle('long', text.length > 48); }
  function update() {
    const done = mode === 'explore' ? seen.size : idx;
    $('progress-text').textContent = done + '/' + total(); $('errors').textContent = errors + ' ✕';
    $('progress-bar').style.width = (done / total() * 100) + '%';
  }
  function begin() {
    stopAll(); deck = shuffle(c.items.map(i => i.id)).slice(0, size);
    idx = errors = correct = tries = 0; seen = new Set(); missed = new Set(); t0 = Date.now(); locked = false;
    resetView(); svg.replaceChildren(); c.draw(svg); applyView(); show('game');
    const ex = mode === 'explore';
    $('errors').style.visibility = ex ? 'hidden' : ''; $('timer').style.visibility = ex ? 'hidden' : ''; $('timer').textContent = '0:00';
    if (!ex) timer = setInterval(() => { $('timer').textContent = fmt(Date.now() - t0); }, 250);
    setPrompt(); update();
  }
  const next = delay => { idx++; update(); later(idx >= deck.length ? end : setPrompt, delay); };

  function tap(item) {
    if (mode === 'explore') {
      seen.add(item.id); c.mark(item, 'done'); $('prompt-label').textContent = label(item); setName(c.details ? c.details(item) : item.tip);
      $('hintline').textContent = seen.size === c.items.length ? c.allFound : item.short ? item.name : 'Continua a explorar o mapa.';
      if (seen.size === c.items.length) { later(end, 1200); }
      update(); return;
    }
    if (locked) return;
    const target = current();
    if (c.isMarked(item)) { toast(label(item) + ' já identificado', true); return; }
    if (item.id === target.id) { correct++; locked = true; c.mark(item, 'done'); if (c.details) { $('prompt-label').textContent = c.foundLabel; setName(item.name); $('hintline').textContent = c.details(item); } toast('✓ ' + label(item), true); next(c.details ? 1800 : 600); return; }
    errors++; tries++; vibrate(60); hearts();
    const pr = $('prompt'); pr.classList.remove('shake'); void pr.offsetWidth; pr.classList.add('shake');
    toast(mode === 'hard' ? '✕ Errado' : '✕ ' + c.wrong(item) + ' Tenta novamente.'); update();
    if (tries >= TRIES[mode]) {
      locked = true; missed.add(target.id); c.mark(target, 'revealed');
      $('prompt-label').textContent = c.revealLabel; setName(label(target)); $('hintline').textContent = c.details ? c.details(target) : target.tip; next(1800);
    }
  }

  // ---- Recordes e fim ----
  const readBest = () => { try { return JSON.parse(localStorage.getItem(c.bestKey)) || {}; } catch (e) { return {}; } };
  const saveBest = b => { try { localStorage.setItem(c.bestKey, JSON.stringify(b)); } catch (e) { /* sem armazenamento */ } };
  // Os recordes antigos dos jogos de 15 perguntas passam para a chave dessa duração.
  function loadBest() {
    const b = readBest();
    if (c.round && !b.sized) { for (const m of ['classic', 'hard']) if (b[m]) { b[m + ':' + c.round] = b[m]; delete b[m]; } b.sized = true; saveBest(b); }
    return b;
  }
  function showBest() { const b = loadBest()[recordKey()]; $('best').textContent = mode === 'explore' ? '' : b ? '🏆 Recorde: ' + b.pct + '% em ' + fmt(b.ms) : 'Ainda sem recorde neste modo.'; }
  function renderRounds() {
    const box = $('rounds'); box.hidden = mode === 'explore' || SIZES.length < 2;
    box.replaceChildren(...SIZES.map(n => {
      const b = document.createElement('button'); b.className = 'chip' + (n === size ? ' active' : '');
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', n === size);
      b.textContent = n === all ? 'Todas (' + n + ')' : n + ' perguntas';
      b.onclick = () => { size = n; try { localStorage.setItem('lusoinfoquiz-round', n); } catch (e) { /* sem armazenamento */ } renderRounds(); showBest(); };
      return b;
    }));
  }
  function end() {
    stopAll(); show('end'); const ex = mode === 'explore';
    const ms = Date.now() - t0, pct = ex ? 100 : Math.round(correct / deck.length * 100), stars = pct === 100 ? 3 : pct >= 75 ? 2 : 1;
    last = { ex, pct, ms };
    $('stars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : 'off'}">★</span>`).join('');
    $('end-title').textContent = ex ? c.allFound : pct === 100 ? c.perfect : pct >= 70 ? 'Muito bem!' : 'Continua a praticar!';
    $('time').textContent = fmt(ms); $('accuracy').textContent = ex ? '—' : pct + '%'; $('mistakes').textContent = ex ? '—' : errors;
    $('share').style.display = ex ? 'none' : '';
    if (ex) { $('missed').textContent = ''; confetti(); return; }
    $('missed').textContent = missed.size ? c.review + c.items.filter(i => missed.has(i.id)).map(label).join(', ') : c.allRight;
    const records = loadBest(), b = records[recordKey()];
    if (!b || pct > b.pct || (pct === b.pct && ms < b.ms)) { records[recordKey()] = { pct, ms }; saveBest(records); $('missed').textContent += ' · 🏆 Novo recorde!'; }
    if (pct >= 75) confetti();
    window.GameHub.refresh();
  }
  async function share() {
    if (!last) return;
    const text = `${c.title} · LusoInfoQuiz: ${last.pct}% em ${fmt(last.ms)}. Consegues bater-me?`, url = location.href.split('?')[0];
    try {
      if (navigator.share) await navigator.share({ title: 'LusoInfoQuiz', text, url });
      else { await navigator.clipboard.writeText(text + ' ' + url); toast('Copiado!', true); }
    } catch (e) { /* partilha cancelada */ }
  }

  $('play').onclick = begin; $('again').onclick = begin; $('share').onclick = share;
  $('menu').onclick = () => { location.href = 'index.html'; };
  $('quit').onclick = () => { stopAll(); showBest(); window.GameHub.refresh(); show('start'); };
  $('zin').onclick = () => zoomBtn(1.6); $('zout').onclick = () => zoomBtn(1 / 1.6); $('zreset').onclick = resetView;
  document.querySelectorAll('.mode').forEach(b => b.onclick = () => {
    mode = b.dataset.mode;
    document.querySelectorAll('.mode').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
    renderRounds(); showBest();
  });
  svg.addEventListener('click', e => {
    if (!$('screen-game').classList.contains('active') || dragged) return;
    const m = svg.getScreenCTM(); if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const item = c.hit(pt, TAP / Math.pow(zoom, isPoints ? 0.62 : 0.8));
    if (item) { if (!locked && !zoomIfCrowded(item, pt)) tap(item); } else if (mode !== 'explore' && !locked) toast('Toca mais perto ' + c.near + '.');
  });
  renderRounds(); showBest();
}

// Mostra uma legenda com uma etiqueta branca por baixo: o texto continua legível sobre qualquer fundo,
// mesmo que o browser inverta as cores (modo escuro forçado).
function showLabel(label) {
  label.style.display = '';
  if (label.previousElementSibling && label.previousElementSibling.classList.contains('label-bg')) return;
  const b = label.getBBox();
  label.before(el('rect', { x: (b.x - 2.5).toFixed(1), y: (b.y - 1.2).toFixed(1), width: (b.width + 5).toFixed(1), height: (b.height + 2.4).toFixed(1), rx: 3, class: 'label-bg' }));
}

window.QuizCore = { start, el, showLabel };
})();
