(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg', $ = id => document.getElementById(id);
const rivers = window.RIVERS || [];
const byId = new Map(rivers.map(r => [r.id, r]));
const land = window.LEVELS.distritos.regions.filter(r => !['açores', 'madeira'].includes(r.id));
const svg = $('river-map');
const TAP_RADIUS = 16; // tolerância de toque, em unidades do viewBox (400x600)
const TRIES = { classic: 3, hard: 1 };
const BEST_KEY = 'lusoinfoquiz-rivers-best';

let mode = 'classic', deck = [], idx = 0, errors = 0, correct = 0, tries = 0;
let seen = new Set(), missed = new Set(), start = 0, locked = false, timer = null, toastTimer = null, transitionTimers = [];
const nodes = new Map(); // id -> {line, label}

function el(tag, attrs, parent) { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v); parent.append(n); return n; }
function pathD(r) { return r.lines.map(l => { let s = ''; for (let i = 0; i < l.length; i += 2) s += (i ? 'L' : 'M') + l[i] + ',' + l[i + 1]; return s; }).join(''); }
function fmt(ms) { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

function draw() {
  svg.replaceChildren(); nodes.clear();
  el('rect', { x: 0, y: 0, width: 400, height: 600, fill: '#b9dce9' }, svg);
  if (window.SPAIN) el('path', { d: window.SPAIN, class: 'neighbour' }, svg);
  const base = el('g', {}, svg);
  land.forEach(r => el('path', { d: r.d, class: 'land' }, base));
  el('text', { x: 78, y: 330, class: 'map-sea-label', 'text-anchor': 'middle' }, svg).textContent = 'OCEANO ATLÂNTICO';
  el('text', { x: 345, y: 300, class: 'map-sea-label spain-label', 'text-anchor': 'middle' }, svg).textContent = 'ESPANHA';
  const casings = el('g', {}, svg), lines = el('g', {}, svg), labels = el('g', {}, svg);
  rivers.forEach(r => {
    const d = pathD(r);
    el('path', { d, class: 'river-casing' }, casings);
    const line = el('path', { d, class: 'river-line', 'data-id': r.id }, lines);
    const label = el('text', { x: r.label[0], y: r.label[1] - 7, class: 'river-label' }, labels);
    label.textContent = r.name; label.style.display = 'none';
    nodes.set(r.id, { line, label });
  });
}

// Distância de um ponto ao traçado do rio (segmento a segmento).
function distTo(r, x, y) {
  let best = Infinity;
  for (const l of r.lines) for (let i = 0; i + 3 < l.length; i += 2) {
    const ax = l[i], ay = l[i + 1], dx = l[i + 2] - ax, dy = l[i + 3] - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
}
// Rio mais próximo do toque, para não depender de acertar numa linha fina.
function nearest(evt) {
  const m = svg.getScreenCTM(); if (!m) return null;
  const p = new DOMPoint(evt.clientX, evt.clientY).matrixTransform(m.inverse());
  let hit = null, best = TAP_RADIUS;
  for (const r of rivers) { const d = distTo(r, p.x, p.y); if (d < best) { best = d; hit = r; } }
  return hit;
}

function show(s) { ['start', 'game', 'end'].forEach(x => $('screen-' + x).classList.toggle('active', x === s)); }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function current() { return byId.get(deck[idx]); }
function mark(id, cls) { const n = nodes.get(id); n.line.classList.add(cls); n.label.style.display = ''; }
function setPrompt() {
  tries = 0; locked = false;
  const ex = mode === 'explore';
  $('prompt-label').textContent = ex ? 'Explora o mapa' : 'Encontra o rio';
  $('prompt-name').textContent = ex ? 'Toca num rio' : current().name;
  $('hintline').textContent = ex ? 'Toca nos rios para ver o nome e uma curiosidade.' : 'Toca no traçado do rio no mapa.';
}
function update() {
  const done = mode === 'explore' ? seen.size : idx;
  $('progress-text').textContent = done + '/' + rivers.length;
  $('errors').textContent = errors + ' ✕';
  $('progress-bar').style.width = (done / rivers.length * 100) + '%';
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
  deck = shuffle(rivers.map(r => r.id)); idx = errors = correct = tries = 0;
  seen = new Set(); missed = new Set(); start = Date.now(); locked = false;
  draw(); show('game');
  const ex = mode === 'explore';
  $('errors').style.visibility = ex ? 'hidden' : '';
  $('timer').style.visibility = ex ? 'hidden' : '';
  $('timer').textContent = '0:00';
  if (!ex) timer = setInterval(() => { $('timer').textContent = fmt(Date.now() - start); }, 250);
  setPrompt(); update();
}

function next(delay) { idx++; update(); schedule(idx >= deck.length ? end : setPrompt, delay); }

function tap(r) {
  if (mode === 'explore') {
    seen.add(r.id); mark(r.id, 'done');
    $('prompt-label').textContent = r.name; $('prompt-name').textContent = r.tip;
    $('hintline').textContent = seen.size === rivers.length ? 'Descobriste todos os rios!' : 'Continua a explorar o mapa.';
    update(); return;
  }
  if (locked) return;
  const line = nodes.get(r.id).line, target = current();
  if (line.classList.contains('done') || line.classList.contains('revealed')) { toast(r.name + ' já identificado', true); return; }
  if (r.id === target.id) {
    correct++; locked = true; mark(r.id, 'done'); toast('✓ ' + r.name, true); next(600);
    return;
  }
  errors++; tries++; vibrate(60);
  toast(mode === 'hard' ? '✕ Errado' : '✕ Esse é o ' + r.name + '. Tenta novamente.');
  update();
  if (tries >= TRIES[mode]) {
    locked = true; missed.add(target.id); mark(target.id, 'revealed');
    $('prompt-label').textContent = 'Era este rio'; $('prompt-name').textContent = target.name; $('hintline').textContent = target.tip;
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
  if (mode === 'explore') {
    $('stars').textContent = '★★★'; $('end-title').textContent = 'Exploraste todos os rios!';
    $('time').textContent = fmt(Date.now() - start); $('accuracy').textContent = '—'; $('mistakes').textContent = '—';
    $('missed').textContent = ''; return;
  }
  const ms = Date.now() - start, pct = Math.round(correct / rivers.length * 100), stars = pct === 100 ? 3 : pct >= 75 ? 2 : 1;
  $('stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('end-title').textContent = pct === 100 ? 'Excelente, conheces os rios!' : pct >= 70 ? 'Muito bem!' : 'Continua a praticar!';
  $('time').textContent = fmt(ms); $('accuracy').textContent = pct + '%'; $('mistakes').textContent = errors;
  $('missed').textContent = missed.size ? 'Rios para rever: ' + rivers.filter(r => missed.has(r.id)).map(r => r.name).join(', ') : 'Acertaste todos os rios!';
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
  if (!$('screen-game').classList.contains('active')) return;
  const r = nearest(e);
  if (r) tap(r);
  else if (mode !== 'explore' && !locked) toast('Toca mais perto de um rio.');
});
draw(); showBest();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
