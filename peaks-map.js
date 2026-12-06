// Quiz geográfico das serras e picos de Portugal continental e insular.
(() => {
'use strict';
if (!window.QuizCore) throw new Error('QuizCore não foi carregado antes de peaks-map.js.');
const el = QuizCore.el;
const K = Math.cos(39.56 * Math.PI / 180);
const S = Math.min(268 / (3.4 * K), 580 / 5.22);
const OX = 125 + (268 - 3.4 * K * S) / 2;
const OY = 10 + (580 - 5.22 * S) / 2;
const project = (lon, lat) => [OX + (lon + 9.55) * K * S, OY + (42.17 - lat) * S];
const raw = Array.isArray(window.PEAKS) ? window.PEAKS : [];
const ids = new Set();
const items = raw.filter(row => Array.isArray(row) && row.length >= 5).map(([id,name,lon,lat,tip,xInset,yInset]) => {
  const inset = Number.isFinite(xInset) && Number.isFinite(yInset);
  const coords = inset ? [xInset,yInset] : (Number.isFinite(lon) && Number.isFinite(lat) ? project(lon,lat) : [NaN,NaN]);
  if (!id || !name || ids.has(id) || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return null;
  ids.add(id);
  return {id,name,tip:String(tip || ''),x:coords[0],y:coords[1],isInset:inset};
}).filter(Boolean);
if (!items.length) throw new Error('Não foram encontrados pontos válidos em maps/peaks.js.');
QuizCore.declutter(items,{r:6});
if (items.length !== raw.length) console.warn('[LusoInfoQuiz] Alguns pontos foram ignorados por dados inválidos ou IDs repetidos.', {total:raw.length,validos:items.length});
const regions = window.LEVELS && window.LEVELS.distritos && Array.isArray(window.LEVELS.distritos.regions)
  ? window.LEVELS.distritos.regions : [];
const land = regions.filter(r => r && typeof r.d === 'string' && r.id !== 'açores' && r.id !== 'madeira');
const islands = regions.filter(r => r && typeof r.d === 'string' && (r.id === 'açores' || r.id === 'madeira'));
const nodes = new Map();
const riverD = r => (r.lines || []).map(line => {
  let d = '';
  for (let i=0;i<line.length;i+=2) d += (i ? 'L' : 'M') + line[i] + ',' + line[i+1];
  return d;
}).join('');

function draw(svg) {
  nodes.clear();
  const defs=el('defs',{},svg);
  const grad=el('linearGradient',{id:'peak-sea',x1:0,y1:0,x2:0,y2:1},defs);
  el('stop',{offset:'0','stop-color':'#a9d8e8'},grad);
  el('stop',{offset:'1','stop-color':'#d9edf1'},grad);
  const shadow=el('filter',{id:'peak-land-shadow',x:'-5%',y:'-5%',width:'110%',height:'110%'},defs);
  el('feDropShadow',{dx:0,dy:2.2,stdDeviation:2.4,'flood-color':'#1b3b52','flood-opacity':'.35'},shadow);
  el('rect',{x:-400,y:-600,width:1200,height:1800,fill:'url(#peak-sea)'},svg);
  if (window.SPAIN) el('path',{d:window.SPAIN,class:'neighbour',fill:'#e5dcc8'},svg);
  const base=el('g',{filter:'url(#peak-land-shadow)'},svg);
  land.forEach(r=>el('path',{d:r.d,class:'land'},base));

  // Insets cartográficos: as geometrias dos arquipélagos vêm do mesmo mapa distrital.
  const islandLayer=el('g',{},svg);
  islands.forEach(r=>el('path',{d:r.d,class:'island-land'},islandLayer));
  if (!islands.length) console.warn('[LusoInfoQuiz] Geometrias dos Açores/Madeira não encontradas; os marcadores insulares continuam disponíveis.');
  el('text',{x:68,y:49,class:'island-title','text-anchor':'middle'},svg).textContent='AÇORES';
  el('text',{x:67,y:207,class:'island-title','text-anchor':'middle'},svg).textContent='MADEIRA';
  el('text',{x:78,y:330,class:'map-sea-label','text-anchor':'middle'},svg).textContent='OCEANO ATLÂNTICO';
  el('text',{x:345,y:300,class:'map-sea-label spain-label','text-anchor':'middle'},svg).textContent='ESPANHA';
  (Array.isArray(window.RIVERS) ? window.RIVERS : []).forEach(r=>el('path',{d:riverD(r),class:'river-ref'},svg));

  const marks=el('g',{},svg);
  items.slice().sort((a,b)=>a.y-b.y).forEach(p=>{
    const g=el('g',{class:p.isInset?'peak peak-island':'peak','data-id':p.id,transform:`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`},marks);
    g.style.setProperty('--k',p.k.toFixed(3));
    el('circle',{r:6,class:'peak-halo'},g);
    el('path',{d:'M-4.2,2.4 L0,-4.8 L4.2,2.4 Z',class:'peak-symbol'},g);
    el('circle',{r:1.3,class:'peak-dot'},g);
    const label=el('text',{x:0,y:-(p.reff+3.5).toFixed(1),class:'peak-label','text-anchor':'middle'},g);
    label.textContent=p.name.replace(/^Serra /,'');
    label.style.display='none';
    nodes.set(p.id,{g,label});
  });
}
QuizCore.start({
  id:'peaks',tag:'Geografia',title:'Serras e Picos de Portugal',unit:'pico/serra',units:'serras e picos',
  hero:'<svg class="hero" viewBox="0 0 112 112"><circle cx="56" cy="56" r="52" fill="#6c9d78"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M13 82L39 39l13 21 12-32 35 54z" fill="#e9f0e3"/><path d="M39 39l8 13-8-3-7 12zM64 28l9 23-10-6-8 9z" fill="#8cae91"/><path d="M13 82h86" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  lead:'Encontra as principais serras e picos de Portugal continental, Açores e Madeira. <strong>Toca no local certo — não há escolha múltipla!</strong>',
  find:'Encontra a serra ou o pico',tapHint:'Toca no marcador correspondente. Usa o zoom para aproximar as ilhas.',
  exploreTap:'Toca numa serra ou pico',exploreHint:'Explora os marcadores no continente e nos mapas dos arquipélagos.',
  revealLabel:'Era este o local',allFound:'Exploraste todas as serras e picos!',
  perfect:'Excelente, conheces a montanha portuguesa!',review:'Locais para rever: ',
  allRight:'Acertaste em todos os locais!',near:'de uma serra ou pico',
  items,bestKey:'lusoinfoquiz-peaks-best',draw,
  hit(pt,tol){
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return null;
    let hit=null,best=tol+2;
    for(const q of items){const d=Math.hypot(q.x-pt.x,q.y-pt.y);if(d<best){best=d;hit=q;}}
    return hit;
  },
  mark(p,cls){
    const n=nodes.get(p.id);
    if(!n)return;
    n.g.classList.add(cls);
    QuizCore.showLabel(n.label);
    n.g.parentNode.append(n.g);
  },
  isMarked(p){
    const g=nodes.get(p.id)?.g;
    return !!g && (g.classList.contains('done') || g.classList.contains('revealed'));
  },
  wrong:p=>'Esse marcador é '+p.name+'.'
});
})();