// Registo único dos jogos do LusoInfoQuiz: o menu, as ligações "Mais desafios" e os recordes
// vêm todos daqui. Para juntar um jogo novo basta acrescentar uma entrada a GAMES.
(() => {
'use strict';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// Os jogos de mapa guardam {pct, ms} por modo ("classic") ou por modo e duração ("classic:10").
// O cartão mostra o recorde clássico do jogo mais longo.
const quizBest = key => () => {
  const all = read(key) || {}, size = k => +k.split(':')[1] || Infinity;
  const k = Object.keys(all).filter(k => k.split(':')[0] === 'classic').sort((a, b) => size(b) - size(a))[0];
  return k ? all[k].pct + '% · ' + fmt(all[k].ms) + (size(k) < Infinity ? ' (' + size(k) + ')' : '') : '';
};
// Estrelas (0 a 3): o melhor resultado em Clássico ou Difícil.
const quizStars = key => Object.entries(read(key) || {}).reduce((best, [k, r]) =>
  /^(classic|hard)(:|$)/.test(k) && r ? Math.max(best, r.pct === 100 ? 3 : r.pct >= 75 ? 2 : 1) : best, 0);
const regionStars = () => {
  try { return Object.keys(localStorage).filter(k => k.startsWith('vh:best:')).reduce((best, k) => Math.max(best, (read(k) || {}).stars || 0), 0); } catch (e) { return 0; }
};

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
    stars: regionStars,
    best() { const b = read('vh:best:classic'); return b ? '★'.repeat(b.stars) + ' ' + fmt(b.time) : ''; } },
  { id: 'rivers', chapter: 'nature', page: 'rivers-map.html', icon: '🌊', title: 'Rios de Portugal', sub: 'Localiza 12 rios no mapa', best: quizBest('lusoinfoquiz-rivers-best'), stars: () => quizStars('lusoinfoquiz-rivers-best') },
  { id: 'castles', chapter: 'heritage', page: 'castles-map.html', icon: '🏰', title: 'Castelos de Portugal', sub: 'Localiza 37 castelos no mapa', best: quizBest('lusoinfoquiz-castles-best'), stars: () => quizStars('lusoinfoquiz-castles-best') },
  { id: 'peaks', chapter: 'nature', page: 'peaks-map.html', icon: '⛰️', title: 'Serras e Picos de Portugal', sub: 'Localiza 35 serras e picos no mapa', best: quizBest('lusoinfoquiz-peaks-best'), stars: () => quizStars('lusoinfoquiz-peaks-best') },
  { id: 'geology', chapter: 'geology', page: 'geology-map.html', icon: '🪨', title: 'Mapa Geológico de Portugal', sub: 'Preenche o mapa com 8 tipos de rocha', best: quizBest('lusoinfoquiz-rocks-best'), stars: () => quizStars('lusoinfoquiz-rocks-best') },
  { id: 'bases', chapter: 'infrastructure', page: 'bases-map.html', icon: '🛩️', title: 'Instalações Militares de Portugal', sub: 'Localiza 32 instalações dos três ramos no mapa', best: quizBest('lusoinfoquiz-bases-best'), stars: () => quizStars('lusoinfoquiz-bases-best') },
  { id: 'waterfalls', chapter: 'nature', page: 'waterfalls-map.html', icon: '💧', title: 'Cascatas de Portugal', sub: 'Localiza 19 cascatas no mapa', best: quizBest('lusoinfoquiz-waterfalls-best'), stars: () => quizStars('lusoinfoquiz-waterfalls-best') },
  { id: 'geosites', chapter: 'geology', page: 'geosites-map.html', icon: '🦕', title: 'Geossítios de Portugal', sub: 'Localiza 29 locais de interesse geológico', best: quizBest('lusoinfoquiz-geosites-best'), stars: () => quizStars('lusoinfoquiz-geosites-best') },
  { id: 'barragens', chapter: 'infrastructure', page: 'barragens-map.html', icon: '⚡', title: 'Barragens e Albufeiras', sub: 'Localiza 41 barragens no mapa', best: quizBest('lusoinfoquiz-barragens-best'), stars: () => quizStars('lusoinfoquiz-barragens-best') },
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
const starText = games => '★ ' + games.reduce((s, g) => s + g.stars(), 0) + '/' + games.length * 3;
// Jogos agrupados por capítulo, sem o jogo atual.
function links(currentId) {
  const frag = document.createDocumentFragment();
  CHAPTERS.forEach(ch => {
    const games = GAMES.filter(g => g.chapter === ch.id && g.id !== currentId);
    if (!games.length) return;
    const section = document.createElement('section'); section.className = 'chapter'; section.dataset.chapter = ch.id;
    section.innerHTML = '<h3 class="chapter-title"><span aria-hidden="true"></span><b></b></h3><div class="chapter-games"></div>';
    section.querySelector('span').textContent = ch.icon; section.querySelector('b').textContent = ch.title;
    // No menu principal, cada capítulo mostra as estrelas conquistadas.
    if (!currentId) { const n = document.createElement('em'); n.className = 'chapter-stars'; n.textContent = starText(games); section.querySelector('h3').append(n); }
    section.querySelector('.chapter-games').append(...games.map(card));
    frag.append(section);
  });
  return frag;
}
// Preenche todos os <div data-more-games="id-do-jogo-atual">.
function refresh() { const total = document.getElementById('total-stars'); if (total) total.textContent = starText(GAMES) + ' estrelas'; document.querySelectorAll('[data-more-games]').forEach(el => el.replaceChildren(links(el.dataset.moreGames))); }

function registerSW() { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); }

window.GameHub = { CHAPTERS, GAMES, links, refresh, registerSW, fmt };
refresh(); registerSW();
})();
