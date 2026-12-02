(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg', $ = id => document.getElementById(id);
// Mesma projeção de maps/distritos.js e tools/build_rivers.py (viewBox 400x600).
const K = Math.cos(39.56 * Math.PI / 180), S = Math.min(268 / (3.4 * K), 580 / 5.22);
const OX = 125 + (268 - 3.4 * K * S) / 2, OY = 10 + (580 - 5.22 * S) / 2;
const project = (lon, lat) => [OX + (lon + 9.55) * K * S, OY + (42.17 - lat) * S];

const castles = (window.CASTLES || []).map(([id, name, lon, lat, tip]) => { const [x, y] = project(lon, lat); return { id, name, tip, x, y }; });
const byId = new Map(castles.map(c => [c.id, c]));
const land = window.LEVELS.distritos.regions.filter(r => !['açores', 'madeira'].includes(r.id));
const svg = $('castle-map');
const ROUND = 15;      // castelos por jogo (Clássico e Difícil)
const TAP_RADIUS = 14; // tolerância de toque, em unidades do viewBox
const TRIES = { classic: 3, hard: 1 };
const BEST_KEY = 'lusoinfoquiz-castles-best';
// Lado do rótulo para castelos muito próximos (por omissão fica por cima).
const LABEL_SIDE = { lindoso: 'l', belmonte: 'l', sortelha: 'b', sabugal: 'r', ourem: 'l', almourol: 'b', belver: 'r', mouros: 'l', silves: 'l', paderne: 'r', penedono: 'l', 'castelo-rodrigo': 'r', 'sao-jorge': 'r', palmela: 'r' };

let mode = 'classic', deck = [], idx = 0, errors = 0, correct = 0, tries = 0;
let seen = new Set(), missed = new Set(), start = 0, locked = false, timer = null, toastTimer = null, transitionTimers = [];
const nodes = new Map(); // id -> {g, label}

function el(tag, attrs, parent) { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v); parent.append(n); return n; }
function full(c) { return c.name.startsWith('Castelo') ? c.name : 'castelo de ' + c.name; }
function fmt(ms) { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function riverD(r) { return r.lines.map(l => { let s = ''; for (let i = 0; i < l.length; i += 2) s += (i ? 'L' : 'M') + l[i] + ',' + l[i + 1]; return s; }).join(''); }

function draw() {
  svg.replaceChildren(); nodes.clear();
  const defs = el('defs', {}, svg);
  const grad = el('linearGradient', { id: 'sea', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: '0', 'stop-color': '#9fd0e6' }, grad); el('stop', { offset: '1', 'stop-color': '#d3ebf3' }, grad);
  const shadow = el('filter', { id: 'landshadow', x: '-5%', y: '-5%', width: '110%', height: '110%' }, defs);
  el('feDropShadow', { dx: 0, dy: 2.2, stdDeviation: 2.4, 'flood-color': '#1b3b52', 'flood-opacity': '.38' }, shadow);
  const hatch = el('pattern', { id: 'hatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  el('rect', { width: 6, height: 6, fill: '#e2d8c0' }, hatch); el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#d3c8ac', 'stroke-width': 1.6 }, hatch);
  el('rect', { x: -400, y: -600, width: 1200, height: 1800, fill: 'url(#sea)' }, svg);
  if (window.SPAIN) el('path', { d: window.SPAIN, class: 'neighbour', fill: 'url(#hatch)' }, svg);
  const base = el('g', { filter: 'url(#landshadow)' }, svg);
  land.forEach(r => el('path', { d: r.d, class: 'land' }, base));
  (window.RIVERS || []).forEach(r => el('path', { d: riverD(r), class: 'river-ref' }, svg));
  el('text', { x: 78, y: 330, class: 'map-sea-label', 'text-anchor': 'middle' }, svg).textContent = 'OCEANO ATLÂNTICO';
  el('text', { x: 345, y: 300, class: 'map-sea-label spain-label', 'text-anchor': 'middle' }, svg).textContent = 'ESPANHA';
  const marks = el('g', {}, svg);
  [...castles].sort((p, q) => p.y - q.y).forEach(c => {
    const g = el('g', { class: 'castle', 'data-id': c.id, transform: `translate(${c.x.toFixed(1)},${c.y.toFixed(1)})` }, marks);
    const pin = el('g', { class: 'pin' }, g), body = el('g', { class: 'body' }, pin);
    el('path', { d: 'M0,0C-1.2,-4 -6.5,-6.2 -6.5,-11a6.5,6.5 0 1 1 13,0C6.5,-6.2 1.2,-4 0,0Z', class: 'pin-shape' }, body);
    el('path', { d: 'M-3.5,-7.6V-13.2H-2.4V-14.7H-1.2V-13.2H-0.6V-14.7H0.6V-13.2H1.2V-14.7H2.4V-13.2H3.5V-7.6Z', class: 'pin-castle' }, body);
    el('path', { d: 'M-1,-7.6V-9.7a1,1 0 0 1 2,0V-7.6Z', class: 'pin-gate' }, body);
    const side = LABEL_SIDE[c.id];
    const label = el('text', { x: side === 'l' ? -9 : side === 'r' ? 9 : 0, y: side === 'b' ? 9 : side ? -8.5 : -20, class: 'castle-label', 'text-anchor': side === 'l' ? 'end' : side === 'r' ? 'start' : 'middle' }, pin);
    label.textContent = c.name; label.style.display = 'none';
    nodes.set(c.id, { g, label });
  });
  applyView();
}

// ---- Zoom e arrastar (para separar castelos muito próximos) ----
const VB = { x: 0, y: 0, w: 400, h: 600 }; let zoom = 1;
function applyView() {
  svg.setAttribute('viewBox', `${VB.x.toFixed(1)} ${VB.y.toFixed(1)} ${VB.w.toFixed(1)} ${VB.h.toFixed(1)}`);
  svg.style.setProperty('--s', (0.82 / Math.pow(zoom, 0.62)).toFixed(3));
}
function zoomAt(f, px, py) {
  const nz = Math.max(1, Math.min(6, zoom * f)); f = nz / zoom; if (f === 1) return;
  VB.x = px - (px - VB.x) / f; VB.y = py - (py - VB.y) / f; VB.w /= f; VB.h /= f; zoom = nz; clampView(); applyView();
}
function clampView() {
  VB.x = Math.max(-60, Math.min(460 - VB.w, VB.x)); VB.y = Math.max(-40, Math.min(640 - VB.h, VB.y));
  if (zoom === 1) { VB.x = 0; VB.y = 0; VB.w = 400; VB.h = 600; }
}
function resetView() { zoom = 1; VB.x = 0; VB.y = 0; VB.w = 400; VB.h = 600; applyView(); }
function toSvg(cx, cy) { const m = svg.getScreenCTM(); return m ? new DOMPoint(cx, cy).matrixTransform(m.inverse()) : { x: 200, y: 300 }; }
const pointers = new Map(); let dragged = false, lastDist = 0;
svg.addEventListener('pointerdown', e => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }); dragged = false; lastDist = 0; });
svg.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return;
  const m = svg.getScreenCTM(); if (!m) return;
  if (pointers.size === 1) {
    if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 6) dragged = true;
    if (dragged && zoom > 1) { VB.x -= (e.clientX - p.x) / m.a; VB.y -= (e.clientY - p.y) / m.d; clampView(); applyView(); }
  } else if (pointers.size === 2) {
    dragged = true; const o = [...pointers].find(([id]) => id !== e.pointerId)[1];
    const d = Math.hypot(e.clientX - o.x, e.clientY - o.y);
    if (lastDist) { const c = toSvg((e.clientX + o.x) / 2, (e.clientY + o.y) / 2); zoomAt(d / lastDist, c.x, c.y); }
    lastDist = d;
  }
  p.x = e.clientX; p.y = e.clientY;
});
const endPtr = e => { pointers.delete(e.pointerId); lastDist = 0; };
svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr); svg.addEventListener('pointerleave', endPtr);
svg.addEventListener('wheel', e => { e.preventDefault(); const c = toSvg(e.clientX, e.clientY); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, c.x, c.y); }, { passive: false });
function zoomBtn(f) { zoomAt(f, VB.x + VB.w / 2, VB.y + VB.h / 2); }

function nearest(evt) {
  const m = svg.getScreenCTM(); if (!m) return null;
  const p = new DOMPoint(evt.clientX, evt.clientY).matrixTransform(m.inverse());
  let hit = null, best = TAP_RADIUS / Math.pow(zoom, 0.8);
  for (const c of castles) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < best) { best = d; hit = c; } }
  return hit;
}

function show(s) { ['start', 'game', 'end'].forEach(x => $('screen-' + x).classList.toggle('active', x === s)); }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function current() { return byId.get(deck[idx]); }
function total() { return mode === 'explore' ? castles.length : deck.length; }
function mark(id, cls) {
  const n = nodes.get(id); n.g.classList.add(cls); n.label.style.display = ''; n.g.parentNode.append(n.g);
  const ring = el('circle', { r: 5, class: 'ring ' + cls }, n.g); n.g.prepend(ring); setTimeout(() => ring.remove(), 900);
}
function hearts() {
  $('lives').textContent = mode === 'explore' ? '' : '♥'.repeat(Math.max(0, TRIES[mode] - tries)) + '♡'.repeat(Math.min(TRIES[mode], tries));
}
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#f2c14e', '#c8102e', '#21965a', '#fdfaf2', '#4aa3df'];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement('i');
    c.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${(Math.random() * .6).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.4).toFixed(2)}s;transform:rotate(${Math.floor(Math.random() * 360)}deg)`;
    box.append(c);
  }
  document.body.append(box); setTimeout(() => box.remove(), 3800);
}
function setPrompt() {
  tries = 0; locked = false;
  const ex = mode === 'explore';
  $('prompt-label').textContent = ex ? 'Explora o mapa' : 'Encontra o castelo';
  $('prompt-name').textContent = ex ? 'Toca num castelo' : current().name;
  $('hintline').textContent = ex ? 'Toca nos castelos para ver o nome e uma curiosidade.' : 'Toca no castelo certo no mapa.';
  hearts();
}
function update() {
  const done = mode === 'explore' ? seen.size : idx;
  $('progress-text').textContent = done + '/' + total();
  $('errors').textContent = errors + ' ✕';
  $('progress-bar').style.width = (done / total() * 100) + '%';
}
function schedule(fn, ms) { const id = setTimeout(() => { transitionTimers = transitionTimers.filter(x => x !== id); fn(); }, ms); transitionTimers.push(id); }
function stopAll() { clearInterval(timer); timer = null; transitionTimers.forEach(clearTimeout); transitionTimers = []; }
function toast(msg, good = false) {
  const t = $('toast'); clearTimeout(toastTimer);
  t.textContent = msg; t.className = 'toast show ' + (good ? 'good' : 'bad');
  toastTimer = setTimeout(() => t.classList.remove('show'), 1250);
}
function vibrate(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* sem vibração */ } }

function begin() {
  stopAll();
  deck = shuffle(castles.map(c => c.id)).slice(0, ROUND); idx = errors = correct = tries = 0;
  seen = new Set(); missed = new Set(); start = Date.now(); locked = false;
  resetView(); draw(); show('game');
  const ex = mode === 'explore';
  $('errors').style.visibility = ex ? 'hidden' : '';
  $('timer').style.visibility = ex ? 'hidden' : '';
  $('timer').textContent = '0:00';
  if (!ex) timer = setInterval(() => { $('timer').textContent = fmt(Date.now() - start); }, 250);
  setPrompt(); update();
}

function next(delay) { idx++; update(); schedule(idx >= deck.length ? end : setPrompt, delay); }

function tap(c) {
  if (mode === 'explore') {
    seen.add(c.id); mark(c.id, 'done');
    $('prompt-label').textContent = c.name; $('prompt-name').textContent = c.tip;
    $('hintline').textContent = seen.size === castles.length ? 'Descobriste todos os castelos!' : 'Continua a explorar o mapa.';
    update(); return;
  }
  if (locked) return;
  const g = nodes.get(c.id).g, target = current();
  if (g.classList.contains('done') || g.classList.contains('revealed')) { toast(c.name + ' já identificado', true); return; }
  if (c.id === target.id) {
    correct++; locked = true; mark(c.id, 'done'); toast('✓ ' + c.name, true); next(600);
    return;
  }
  errors++; tries++; vibrate(60); hearts();
  const pr = $('prompt'); pr.classList.remove('shake'); void pr.offsetWidth; pr.classList.add('shake');
  toast(mode === 'hard' ? '✕ Errado' : '✕ Esse é o ' + full(c) + '. Tenta novamente.');
  update();
  if (tries >= TRIES[mode]) {
    locked = true; missed.add(target.id); mark(target.id, 'revealed');
    $('prompt-label').textContent = 'Era este castelo'; $('prompt-name').textContent = target.name; $('hintline').textContent = target.tip;
    next(1800);
  }
}

function loadBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) { return {}; } }
function saveBest(b) { try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) { /* armazenamento indisponível */ } }
function showBest() {
  const b = loadBest()[mode];
  $('best').textContent = mode === 'explore' ? '' : b ? 'Recorde: ' + b.pct + '% em ' + fmt(b.ms) : '';
}

function end() {
  stopAll(); show('end');
  const ms = Date.now() - start, pct = Math.round(correct / deck.length * 100), stars = pct === 100 ? 3 : pct >= 75 ? 2 : 1;
  $('stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('end-title').textContent = pct === 100 ? 'Excelente, conheces os castelos!' : pct >= 70 ? 'Muito bem!' : 'Continua a praticar!';
  $('time').textContent = fmt(ms); $('accuracy').textContent = pct + '%'; $('mistakes').textContent = errors;
  $('missed').textContent = missed.size ? 'Castelos para rever: ' + castles.filter(c => missed.has(c.id)).map(c => c.name).join(', ') : 'Acertaste todos os castelos!';
  if (pct >= 75) confetti();
  const all = loadBest(), b = all[mode];
  if (!b || pct > b.pct || (pct === b.pct && ms < b.ms)) { all[mode] = { pct, ms }; saveBest(all); $('missed').textContent += ' · Novo recorde!'; }
}

$('play').onclick = begin; $('again').onclick = begin;
$('quit').onclick = () => { stopAll(); showBest(); show('start'); };
document.querySelectorAll('.mode').forEach(b => b.onclick = () => {
  mode = b.dataset.mode;
  document.querySelectorAll('.mode').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
  showBest();
});
svg.addEventListener('click', e => {
  if (!$('screen-game').classList.contains('active') || dragged) return;
  const c = nearest(e);
  if (c) tap(c);
  else if (mode !== 'explore' && !locked) toast('Toca mais perto de um castelo.');
});
$('zin').onclick = () => zoomBtn(1.6); $('zout').onclick = () => zoomBtn(1 / 1.6); $('zreset').onclick = resetView;
draw(); showBest();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
