// Registo único dos jogos do LusoInfoQuiz: o menu, as ligações "Mais desafios" e os recordes
// vêm todos daqui. Para juntar um jogo novo basta acrescentar uma entrada a GAMES.
(() => {
'use strict';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// Os jogos de mapa (rios, castelos) guardam {pct, ms} por modo.
const quizBest = key => () => { const b = (read(key) || {}).classic; return b ? b.pct + '% · ' + fmt(b.ms) : ''; };

const GAMES = [
  { id: 'regions', page: 'index.html', icon: '🧭', title: 'Mapa de Portugal', sub: 'Distritos, NUTS e concelhos',
    best() { const b = read('vh:best:classic'); return b ? '★'.repeat(b.stars) + ' ' + fmt(b.time) : ''; } },
  { id: 'rivers', page: 'rivers-map.html', icon: '🌊', title: 'Rios de Portugal', sub: 'Localiza 12 rios no mapa', best: quizBest('lusoinfoquiz-rivers-best') },
  { id: 'castles', page: 'castles-map.html', icon: '🏰', title: 'Castelos de Portugal', sub: 'Localiza 37 castelos no mapa', best: quizBest('lusoinfoquiz-castles-best') },
  { id: 'peaks', page: 'peaks-map.html', icon: '⛰️', title: 'Serras e Picos de Portugal', sub: 'Localiza 35 serras e picos no mapa', best: quizBest('lusoinfoquiz-peaks-best') },
  { id: 'geology', page: 'geology-map.html', icon: '🪨', title: 'Mapa Geológico de Portugal', sub: 'Preenche o mapa com 8 tipos de rocha', best: quizBest('lusoinfoquiz-rocks-best') },
  { id: 'bases', page: 'bases-map.html', icon: '🛩️', title: 'Instalações Militares de Portugal', sub: 'Localiza 32 instalações dos três ramos no mapa', best: quizBest('lusoinfoquiz-bases-best') },
  { id: 'waterfalls', page: 'waterfalls-map.html', icon: '💧', title: 'Cascatas de Portugal', sub: 'Localiza 19 cascatas no mapa', best: quizBest('lusoinfoquiz-waterfalls-best') },
  { id: 'geosites', page: 'geosites-map.html', icon: '🪨', title: 'Geossítios de Portugal', sub: 'Localiza 29 locais de interesse geológico', best: quizBest('lusoinfoquiz-geosites-best') },
  { id: 'barragens', page: 'barragens-map.html', icon: '🌊', title: 'Barragens e Albufeiras', sub: 'Localiza 41 barragens no mapa', best: quizBest('lusoinfoquiz-barragens-best') },
];

function links(currentId) {
  const frag = document.createDocumentFragment();
  GAMES.filter(g => g.id !== currentId).forEach(g => {
    const a = document.createElement('a'); a.href = g.page; a.className = 'game-link';
    const best = g.best();
    a.innerHTML = '<span class="game-icon" aria-hidden="true"></span><span class="game-copy"><strong></strong><small></small></span>' + (best ? '<em class="game-best"></em>' : '');
    a.querySelector('.game-icon').textContent = g.icon; a.querySelector('strong').textContent = g.title; a.querySelector('small').textContent = g.sub;
    if (best) a.querySelector('.game-best').textContent = '🏆 ' + best;
    frag.append(a);
  });
  return frag;
}
// Preenche todos os <div data-more-games="id-do-jogo-atual">.
function refresh() { document.querySelectorAll('[data-more-games]').forEach(el => el.replaceChildren(links(el.dataset.moreGames))); }

function registerSW() { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); }

window.GameHub = { GAMES, links, refresh, registerSW, fmt };
refresh(); registerSW();
})();
