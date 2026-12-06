// Registo único dos jogos do LusoInfoQuiz: o menu, as ligações "Mais desafios" e os recordes
// vêm todos daqui. Para juntar um jogo novo basta acrescentar uma entrada a GAMES.
(() => {
'use strict';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// Os jogos de mapa (rios, castelos) guardam {pct, ms} por modo.
const quizBest = key => () => { const b = (read(key) || {}).classic; return b ? b.pct + '% · ' + fmt(b.ms) : ''; };

// Capítulos do menu, pela ordem em que aparecem. Cada jogo indica o seu em `chapter`.
const CHAPTERS = [
  { id: 'territory', icon: '🗺️', title: 'Território e Regiões' },
  { id: 'nature', icon: '🌿', title: 'Geografia Natural' },
  { id: 'geology', icon: '🪨', title: 'Geologia' },
  { id: 'infrastructure', icon: '🏗️', title: 'Infraestruturas Humanas' },
  { id: 'heritage', icon: '🏛️', title: 'História e Património' },
];

const GAMES = [
  { id: 'regions', chapter: 'territory', page: 'index.html#mapa', icon: '🧭', title: 'Mapa de Portugal', sub: 'Distritos, NUTS e concelhos',
    best() { const b = read('vh:best:classic'); return b ? '★'.repeat(b.stars) + ' ' + fmt(b.time) : ''; } },
  { id: 'rivers', chapter: 'nature', page: 'rivers-map.html', icon: '🌊', title: 'Rios de Portugal', sub: 'Localiza 12 rios no mapa', best: quizBest('lusoinfoquiz-rivers-best') },
  { id: 'castles', chapter: 'heritage', page: 'castles-map.html', icon: '🏰', title: 'Castelos de Portugal', sub: 'Localiza 37 castelos no mapa', best: quizBest('lusoinfoquiz-castles-best') },
  { id: 'peaks', chapter: 'nature', page: 'peaks-map.html', icon: '⛰️', title: 'Serras e Picos de Portugal', sub: 'Localiza 35 serras e picos no mapa', best: quizBest('lusoinfoquiz-peaks-best') },
  { id: 'geology', chapter: 'geology', page: 'geology-map.html', icon: '🪨', title: 'Mapa Geológico de Portugal', sub: 'Preenche o mapa com 8 tipos de rocha', best: quizBest('lusoinfoquiz-rocks-best') },
  { id: 'bases-army', chapter: 'infrastructure', page: 'bases-army-map.html', icon: '🪖', title: 'Exército Português', sub: 'Localiza 23 instalações do Exército no mapa', best: quizBest('lusoinfoquiz-bases-army-best') },
  { id: 'bases-navy', chapter: 'infrastructure', page: 'bases-navy-map.html', icon: '⚓', title: 'Marinha Portuguesa', sub: 'Localiza 5 instalações da Marinha no mapa', best: quizBest('lusoinfoquiz-bases-navy-best') },
  { id: 'bases-air', chapter: 'infrastructure', page: 'bases-air-map.html', icon: '🛩️', title: 'Força Aérea Portuguesa', sub: 'Localiza 7 bases e aeródromos no mapa', best: quizBest('lusoinfoquiz-bases-air-best') },
  { id: 'waterfalls', chapter: 'nature', page: 'waterfalls-map.html', icon: '💧', title: 'Cascatas de Portugal', sub: 'Localiza 19 cascatas no mapa', best: quizBest('lusoinfoquiz-waterfalls-best') },
  { id: 'geosites', chapter: 'geology', page: 'geosites-map.html', icon: '🦕', title: 'Geossítios de Portugal', sub: 'Localiza 29 locais de interesse geológico', best: quizBest('lusoinfoquiz-geosites-best') },
  { id: 'barragens', chapter: 'infrastructure', page: 'barragens-map.html', icon: '⚡', title: 'Barragens e Albufeiras', sub: 'Localiza 41 barragens no mapa', best: quizBest('lusoinfoquiz-barragens-best') },
];

function card(g) {
  const a = document.createElement('a'); // Na própria página inicial basta mudar o "#", sem voltar a carregar.
  a.href = g.id === 'regions' && document.getElementById('screen-home') ? '#mapa' : g.page; a.className = 'game-link';
  const best = g.best();
  a.innerHTML = '<span class="game-icon" aria-hidden="true"></span><span class="game-copy"><strong></strong><small></small>' + (best ? '<em class="game-best"></em>' : '') + '</span>';
  a.querySelector('.game-icon').textContent = g.icon; a.querySelector('strong').textContent = g.title; a.querySelector('small').textContent = g.sub;
  if (best) a.querySelector('.game-best').textContent = '🏆 ' + best;
  return a;
}
// Jogos agrupados por capítulo, sem o jogo atual.
function links(currentId) {
  const frag = document.createDocumentFragment();
  CHAPTERS.forEach(ch => {
    const games = GAMES.filter(g => g.chapter === ch.id && g.id !== currentId);
    if (!games.length) return;
    const section = document.createElement('section'); section.className = 'chapter'; section.dataset.chapter = ch.id;
    section.innerHTML = '<h3 class="chapter-title"><span aria-hidden="true"></span><b></b></h3><div class="chapter-games"></div>';
    section.querySelector('span').textContent = ch.icon; section.querySelector('b').textContent = ch.title;
    section.querySelector('.chapter-games').append(...games.map(card));
    frag.append(section);
  });
  return frag;
}
// Preenche todos os <div data-more-games="id-do-jogo-atual">.
function refresh() { document.querySelectorAll('[data-more-games]').forEach(el => el.replaceChildren(links(el.dataset.moreGames))); }

function registerSW() { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); }

window.GameHub = { CHAPTERS, GAMES, links, refresh, registerSW, fmt };
refresh(); registerSW();
})();
