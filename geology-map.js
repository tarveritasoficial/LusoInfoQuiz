// Quiz de interpretação da Carta Geológica de Portugal.
(() => {
'use strict';
if (!window.QuizCore) throw new Error('QuizCore não foi carregado antes de geology-map.js.');
const el=QuizCore.el;
const K=Math.cos(39.56*Math.PI/180), S=Math.min(268/(3.4*K),580/5.22);
const OX=125+(268-3.4*K*S)/2, OY=10+(580-5.22*S)/2;
const project=(lon,lat)=>[OX+(lon+9.55)*K*S,OY+(42.17-lat)*S];
const raw=Array.isArray(window.GEOLOGY)?window.GEOLOGY:[];
const ids=new Set();
const items=raw.map(([id,name,lon,lat,tip,xInset,yInset])=>{
 const inset=Number.isFinite(xInset)&&Number.isFinite(yInset);
 const xy=inset?[xInset,yInset]:(Number.isFinite(lon)&&Number.isFinite(lat)?project(lon,lat):[NaN,NaN]);
 if(!id||!name||ids.has(id)||!Number.isFinite(xy[0])||!Number.isFinite(xy[1]))return null;
 ids.add(id);return{id,name,tip:String(tip||''),x:xy[0],y:xy[1],isInset:inset};
}).filter(Boolean);
if(!items.length)throw new Error('Não existem pontos geológicos válidos.');
const regions=window.LEVELS?.distritos?.regions||[];
const land=regions.filter(r=>r&&typeof r.d==='string'&&!['açores','madeira'].includes(r.id));
const islands=regions.filter(r=>r&&typeof r.d==='string'&&['açores','madeira'].includes(r.id));
const nodes=new Map();
const GEO_URL='https://inspire.lneg.pt/arcgis/rest/services/CartografiaGeologica/CGP1M/MapServer/export?bbox=-9.65%2C36.75%2C-6.05%2C42.25&bboxSR=4326&imageSR=4326&size=285%2C580&format=png32&transparent=false&layers=show%3A2%2C0%2C1&f=image';
function draw(svg){
 nodes.clear();
 const defs=el('defs',{},svg);
 const grad=el('linearGradient',{id:'geo-sea',x1:0,y1:0,x2:0,y2:1},defs);
 el('stop',{offset:'0','stop-color':'#b8dce8'},grad);el('stop',{offset:'1','stop-color':'#d9edf1'},grad);
 el('rect',{x:-400,y:-600,width:1200,height:1800,fill:'url(#geo-sea)'},svg);
 if(window.SPAIN)el('path',{d:window.SPAIN,class:'neighbour',fill:'#e5dcc8'},svg);
 const base=el('g',{},svg);land.forEach(r=>el('path',{d:r.d,class:'land'},base));
 const islandLayer=el('g',{},svg);islands.forEach(r=>el('path',{d:r.d,class:'island-land'},islandLayer));
 // Mapa geológico oficial do LNEG (camada de unidades geológicas, falhas e elementos geomorfológicos).
 const img=el('image',{x:115,y:10,width:285,height:580,href:GEO_URL,preserveAspectRatio:'none',class:'geology-raster'},svg);
 img.addEventListener('error',()=>{img.style.display='none';});
 el('text',{x:60,y:49,class:'island-title','text-anchor':'middle'},svg).textContent='AÇORES';
 el('text',{x:60,y:207,class:'island-title','text-anchor':'middle'},svg).textContent='MADEIRA';
 el('text',{x:65,y:330,class:'map-sea-label','text-anchor':'middle'},svg).textContent='OCEANO ATLÂNTICO';
 const legend=el('g',{class:'geo-map-credit'},svg);
 el('rect',{x:119,y:16,width:133,height:17,rx:4},legend);
 const credit=el('text',{x:125,y:27},legend);credit.textContent='CARTA GEOLÓGICA · LNEG';
 const marks=el('g',{},svg);
 items.slice().sort((a,b)=>a.y-b.y).forEach(p=>{
  const g=el('g',{class:'geology-point'+(p.isInset?' geology-island-point':''),'data-id':p.id,transform:'translate('+p.x.toFixed(1)+','+p.y.toFixed(1)+')'},marks);
  el('circle',{r:p.isInset?8:10,class:'geology-halo'},g);
  el('circle',{r:p.isInset?4.1:5.2,class:'geology-dot'},g);
  const label=el('text',{x:0,y:p.isInset?-12:-16,class:'geology-label','text-anchor':'middle'},g);
  label.textContent=p.name;label.style.display='none';
  nodes.set(p.id,{g,label});
 });
}
QuizCore.start({
 id:'geology',tag:'Geologia',title:'Mapa Geológico de Portugal',unit:'geossítio',units:'locais geológicos',
 hero:'<svg class="hero" viewBox="0 0 112 112"><circle cx="56" cy="56" r="52" fill="#806b58"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><text x="56" y="72" text-anchor="middle" font-size="48">🪨</text></svg>',
 lead:'Explora a Carta Geológica de Portugal e identifica locais marcantes pela sua geologia, das rochas graníticas às paisagens vulcânicas. <strong>O mapa usa cartografia do LNEG.</strong>',
 find:'Encontra este local geológico',tapHint:'Toca no ponto correto da carta geológica. Usa o zoom para aproximar.',exploreTap:'Explora os locais geológicos',exploreHint:'Toca nos marcadores para conhecer a geologia de cada local.',
 revealLabel:'Era este local',allFound:'Exploraste todos os locais geológicos!',perfect:'Excelente! Tens olho para a geologia de Portugal!',review:'Locais para rever: ',allRight:'Identificaste todos os locais!',near:'de um local geológico',
 items,bestKey:'lusoinfoquiz-geology-best',draw,
 hit(pt,tol){if(!pt||!Number.isFinite(pt.x)||!Number.isFinite(pt.y))return null;let hit=null,best=tol+2;for(const p of items){const d=Math.hypot(p.x-pt.x,p.y-pt.y);if(d<best){best=d;hit=p;}}return hit;},
 mark(p,cls){const n=nodes.get(p.id);if(!n)return;n.g.classList.add(cls);QuizCore.showLabel(n.label);n.g.parentNode.append(n.g);},
 isMarked(p){const g=nodes.get(p.id)?.g;return !!g&&(g.classList.contains('done')||g.classList.contains('revealed'));},
 wrong:p=>'Esse local é '+p.name+'.'
});
})();
