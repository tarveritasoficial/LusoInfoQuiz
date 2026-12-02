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
  el('rect', { x: -150, y: -250, width: 700, height: 1100, fill: '#b9dce9' }, svg);
  if (window.SPAIN) el('path', { d: window.SPAIN, class: 'neighbour' }, svg);
  const base = el('g', {}, svg);
  land.forEach(r => el('path', { d: r.d, class: 'land' }, base));
  (window.RIVERS || []).forEach(r => el('path', { d: riverD(r), class: 'river-ref' }, svg));
  el('text', { x: 78, y: 330, class: 'map-sea-label', 'text-anchor': 'middle' }, svg).textContent = 'OCEANO ATLÂNTICO';
  el('text', { x: 345, y: 300, class: 'map-sea-label spain-label', 'text-anchor': 'middle' }, svg).textContent = 'ESPANHA';
  const marks = el('g', {}, svg), labels = el('g', {}, svg);
  castles.forEach(c => {
    const g = el('g', { class: 'castle', 'data-id': c.id, transform: `translate(${c.x.toFixed(1)},${c.y.toFixed(1)})` }, marks);
    el('circle', { r: 4.6, class: 'castle-dot' }, g);
    // Pequena torre com ameias dentro do marcador.
    el('path', { d: 'M-2.2,2V-0.8H-1.4V-2H-0.6V-0.8H0.6V-2H1.4V-0.8H2.2V2Z', class: 'castle-tower' }, g);
    const side = LABEL_SIDE[c.id], lx = c.x + (side === 'l' ? -7 : side === 'r' ? 7 : 0), ly = c.y + (side === 'b' ? 13 : side ? 2.6 : -7.5);
    const label = el('text', { x: lx.toFixed(1), y: ly.toFixed(1), class: 'castle-label', 'text-anchor': side === 'l' ? 'end' : side === 'r' ? 'start' : 'middle' }, labels);
    label.textContent = c.name; label.style.display = 'none';
    nodes.set(c.id, { g, label });
  });
}

function nearest(evt) {
  const m = svg.getScreenCTM(); if (!m) return null;
  const p = new DOMPoint(evt.clientX, evt.clientY).matrixTransform(m.inverse());
  let hit = null, best = TAP_RADIUS;
  for (const c of castles) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < best) { best = d; hit = c; } }
  return hit;
}

function show(s) { ['start', 'game', 'end'].forEach(x => $('screen-' + x).classList.toggle('active', x === s)); }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function current() { return byId.get(deck[idx]); }
function total() { return mode === 'explore' ? castles.length : deck.length; }
function mark(id, cls) { const n = nodes.get(id); n.g.classList.add(cls); n.label.style.display = ''; n.g.parentNode.append(n.g); }
function setPrompt() {
  tries = 0; locked = false;
  const ex = mode === 'explore';
  $('prompt-label').textContent = ex ? 'Explora o mapa' : 'Encontra o castelo';
  $('prompt-name').textContent = ex ? 'Toca num castelo' : current().name;
  $('hintline').textContent = ex ? 'Toca nos castelos para ver o nome e uma curiosidade.' : 'Toca no castelo certo no mapa.';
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
  draw(); show('game');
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
  errors++; tries++; vibrate(60);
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
  const c = nearest(e);
  if (c) tap(c);
  else if (mode !== 'explore' && !locked) toast('Toca mais perto de um castelo.');
});
draw(); showBest();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
