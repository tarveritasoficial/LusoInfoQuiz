// Jogo "Castelos de Portugal": só desenha o mapa e deteta o toque; o resto está em quiz-core.js.
(() => {
'use strict';
const el = QuizCore.el;
// Mesma projeção de maps/distritos.js e tools/build_rivers.py (viewBox 400x600).
const K = Math.cos(39.56 * Math.PI / 180), S = Math.min(268 / (3.4 * K), 580 / 5.22);
const OX = 125 + (268 - 3.4 * K * S) / 2, OY = 10 + (580 - 5.22 * S) / 2;
const project = (lon, lat) => [OX + (lon + 9.55) * K * S, OY + (42.17 - lat) * S];
const items = (window.CASTLES || []).map(([id, name, lon, lat, tip]) => { const [x, y] = project(lon, lat); return { id, name, tip, x, y }; });
const land = window.LEVELS.distritos.regions.filter(r => !['açores', 'madeira'].includes(r.id));
// Lado do rótulo para castelos muito próximos (por omissão fica por cima).
const LABEL_SIDE = { lindoso: 'l', belmonte: 'l', sortelha: 'b', sabugal: 'r', ourem: 'l', almourol: 'b', belver: 'r', mouros: 'l', silves: 'l', paderne: 'r', penedono: 'l', 'castelo-rodrigo': 'r', 'sao-jorge': 'r', palmela: 'r' };
const nodes = new Map();
const riverD = r => r.lines.map(l => { let s = ''; for (let i = 0; i < l.length; i += 2) s += (i ? 'L' : 'M') + l[i] + ',' + l[i + 1]; return s; }).join('');
const full = c => c.name.startsWith('Castelo') ? c.name : 'castelo de ' + c.name;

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
  (window.RIVERS || []).forEach(r => el('path', { d: riverD(r), class: 'river-ref' }, svg));
  el('text', { x: 78, y: 330, class: 'map-sea-label', 'text-anchor': 'middle' }, svg).textContent = 'OCEANO ATLÂNTICO';
  el('text', { x: 345, y: 300, class: 'map-sea-label spain-label', 'text-anchor': 'middle' }, svg).textContent = 'ESPANHA';
  const marks = el('g', {}, svg);
  [...items].sort((p, q) => p.y - q.y).forEach(c => {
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
}

QuizCore.start({
  id: 'castles', tag: 'Património', title: 'Castelos de Portugal', unit: 'castelo', units: 'castelos',
  hero: '<svg class="hero" viewBox="0 0 112 112"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd978"/><stop offset="1" stop-color="#e9962c"/></linearGradient></defs><circle cx="56" cy="56" r="52" fill="url(#hg)"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><g fill="#3a1a14"><path d="M24 86V50h6v-5h5v5h4v-5h5v5h6V86z"/><path d="M62 86V50h6v-5h5v5h4v-5h5v5h6V86z"/><path d="M36 86V38h8v-6h6v6h4v-6h6v6h4v-6h6v6h2V86z"/></g><path d="M50 86V70a6 6 0 0 1 12 0V86z" fill="#ffd978"/><path d="M56 32V14" stroke="#3a1a14" stroke-width="2.4"/><path d="M57 14h16l-5 5 5 5H57z" fill="#c8102e"/></svg>',
  lead: 'Encontra os castelos no mapa de Portugal: 15 castelos por jogo, escolhidos entre 37. <strong>Não é escolha múltipla: tens de tocar no castelo certo!</strong>',
  find: 'Encontra o castelo', tapHint: 'Toca no castelo certo no mapa.', exploreTap: 'Toca num castelo',
  exploreHint: 'Toca nos castelos para ver o nome e uma curiosidade.', revealLabel: 'Era este castelo',
  allFound: 'Descobriste todos os castelos!', perfect: 'Excelente, conheces os castelos!', review: 'Castelos para rever: ',
  allRight: 'Acertaste todos os castelos!', near: 'de um castelo',
  items, round: 15, bestKey: 'lusoinfoquiz-castles-best', draw,
  hit(p, tol) { let hit = null, best = tol; for (const c of items) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < best) { best = d; hit = c; } } return hit; },
  mark(c, cls) {
    const n = nodes.get(c.id); n.g.classList.add(cls); QuizCore.showLabel(n.label); n.g.parentNode.append(n.g);
    const ring = el('circle', { r: 5, class: 'ring ' + cls }, n.g); n.g.prepend(ring); setTimeout(() => ring.remove(), 900);
  },
  isMarked: c => { const g = nodes.get(c.id).g; return g.classList.contains('done') || g.classList.contains('revealed'); },
  wrong: c => 'Esse é o ' + full(c) + '.',
});
})();
