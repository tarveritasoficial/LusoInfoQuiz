// Jogo "Rios de Portugal": só desenha o mapa e deteta o toque; o resto está em quiz-core.js.
(() => {
'use strict';
const el = QuizCore.el;
const items = (window.RIVERS || []).map(r => ({ ...r }));
const land = window.LEVELS.distritos.regions.filter(r => !['açores', 'madeira'].includes(r.id));
const nodes = new Map();
const pathD = r => r.lines.map(l => { let s = ''; for (let i = 0; i < l.length; i += 2) s += (i ? 'L' : 'M') + l[i] + ',' + l[i + 1]; return s; }).join('');

function draw(svg) {
  nodes.clear();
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
  el('text', { x: 78, y: 330, class: 'map-sea-label', 'text-anchor': 'middle' }, svg).textContent = 'OCEANO ATLÂNTICO';
  el('text', { x: 345, y: 300, class: 'map-sea-label spain-label', 'text-anchor': 'middle' }, svg).textContent = 'ESPANHA';
  const casings = el('g', {}, svg), lines = el('g', {}, svg), labels = el('g', {}, svg);
  items.forEach(r => {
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

QuizCore.start({
  id: 'rivers', tag: 'Geografia', title: 'Rios de Portugal', unit: 'rio', units: 'rios',
  hero: '<svg class="hero" viewBox="0 0 112 112"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3f0"/><stop offset="1" stop-color="#1686bd"/></linearGradient></defs><circle cx="56" cy="56" r="52" fill="url(#hg)"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M22 34c18-10 26 8 40 0s22-6 30 2"/><path d="M18 56c18-10 26 8 40 0s22-6 36 2"/><path d="M22 78c18-10 26 8 40 0s22-6 30 2"/></g></svg>',
  lead: 'Encontra os principais rios no mapa de Portugal. <strong>Não é escolha múltipla: tens de tocar no rio certo!</strong>',
  find: 'Encontra o rio', tapHint: 'Toca no traçado do rio no mapa.', exploreTap: 'Toca num rio',
  exploreHint: 'Toca nos rios para ver o nome e uma curiosidade.', revealLabel: 'Era este rio',
  allFound: 'Descobriste todos os rios!', perfect: 'Excelente, conheces os rios!', review: 'Rios para rever: ',
  allRight: 'Acertaste todos os rios!', near: 'de um rio',
  items, bestKey: 'lusoinfoquiz-rivers-best', draw,
  hit(p, tol) { let hit = null, best = tol * 1.15; for (const r of items) { const d = distTo(r, p.x, p.y); if (d < best) { best = d; hit = r; } } return hit; },
  mark(r, cls) { const n = nodes.get(r.id); n.line.classList.add(cls); QuizCore.showLabel(n.label); },
  isMarked: r => { const l = nodes.get(r.id).line; return l.classList.contains('done') || l.classList.contains('revealed'); },
  wrong: r => 'Esse é o ' + r.name + '.',
});
})();
