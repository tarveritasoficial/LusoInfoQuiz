// Quiz dos tipos de rocha: o jogador toca nas manchas do mapa, que se preenchem com a cor da rocha.
(() => {
'use strict';
if (!window.QuizCore) throw new Error('QuizCore não foi carregado antes de geology-map.js.');
const el=QuizCore.el;
const K=Math.cos(39.56*Math.PI/180), S=Math.min(268/(3.4*K),580/5.22);
const OX=125+(268-3.4*K*S)/2, OY=10+(580-5.22*S)/2;
const project=(lon,lat)=>[OX+(lon+9.55)*K*S,OY+(42.17-lat)*S];
const items=(Array.isArray(window.GEOLOGY)?window.GEOLOGY:[]).map(r=>({...r,polys:r.polys||[]}));
if(!items.length)throw new Error('Não existem tipos de rocha válidos.');
const regions=window.LEVELS?.distritos?.regions||[];
const isIsland=r=>['açores','madeira'].includes(r.id);
const land=regions.filter(r=>r&&typeof r.d==='string'&&!isIsland(r));
const islands=regions.filter(r=>r&&typeof r.d==='string'&&isIsland(r));
const toPath=poly=>'M'+poly.map(([lon,lat])=>project(lon,lat).map(v=>v.toFixed(1)).join(',')).join('L')+'Z';
const nodes=new Map();let landPaths=[],islandPaths=[],layers=[],labels;
// Posição da legenda de cada rocha: [longitude, latitude].
const LABEL={xisto:[-7.75,37.65],areia:[-8.55,38.75],calcario:[-8.75,39.85],granito:[-7.45,40.65],basico:[-7.9,38.07],marmore:[-7.5,39.0],sienito:[-8.58,37.5],basalto:[-9.2,38.9]};
function draw(svg){
 nodes.clear();layers=[];
 const defs=el('defs',{},svg);
 const grad=el('linearGradient',{id:'geo-sea',x1:0,y1:0,x2:0,y2:1},defs);
 el('stop',{offset:'0','stop-color':'#b8dce8'},grad);el('stop',{offset:'1','stop-color':'#d9edf1'},grad);
 const clip=el('clipPath',{id:'geo-land'},defs);land.forEach(r=>el('path',{d:r.d},clip));
 el('rect',{x:-400,y:-600,width:1200,height:1800,fill:'url(#geo-sea)'},svg);
 if(window.SPAIN)el('path',{d:window.SPAIN,class:'neighbour',fill:'#e5dcc8'},svg);
 // Contorno exterior: o traço fica por baixo, só se vê a metade de fora.
 land.forEach(r=>el('path',{d:r.d,class:'geo-coast'},svg));
 const baseG=el('g',{class:'geo-rock'},svg);
 landPaths=land.map(r=>el('path',{d:r.d,class:'geo-base'},baseG));
 const clipped=el('g',{'clip-path':'url(#geo-land)'},svg);
 islandPaths=[];
 items.forEach(p=>{
  if(p.base){nodes.set(p.id,{groups:[baseG]});return;}
  const g=el('g',{class:'geo-rock'},clipped);
  const paths=p.polys.map(poly=>el('path',{d:toPath(poly),class:'geo-area'},g));
  layers.push({item:p,paths});nodes.set(p.id,{groups:[g]});
  if(p.islands){const ig=el('g',{class:'geo-rock'},svg);islandPaths=islands.map(r=>el('path',{d:r.d,class:'geo-area geo-island'},ig));nodes.get(p.id).groups.push(ig);}
 });
 el('text',{x:60,y:49,class:'island-title','text-anchor':'middle'},svg).textContent='AÇORES';
 el('text',{x:60,y:207,class:'island-title','text-anchor':'middle'},svg).textContent='MADEIRA';
 el('text',{x:65,y:330,class:'map-sea-label','text-anchor':'middle'},svg).textContent='OCEANO ATLÂNTICO';
 el('text',{x:65,y:588,class:'geo-note','text-anchor':'middle'},svg).textContent='Esquema simplificado';
 labels=el('g',{},svg);
}
const inside=(path,x,y)=>path.isPointInFill(new DOMPoint(x,y));
function rockAt(x,y){
 if(islandPaths.some(n=>inside(n,x,y)))return items.find(p=>p.islands);
 if(!landPaths.some(n=>inside(n,x,y)))return null;
 for(let i=layers.length-1;i>=0;i--)if(layers[i].paths.some(n=>inside(n,x,y)))return layers[i].item;
 return items.find(p=>p.base)||null;
}
// Toque no mar junto à costa ou a uma ilha pequena: procura terra num raio curto.
function hit(pt,tol){
 if(!pt||!Number.isFinite(pt.x)||!Number.isFinite(pt.y))return null;
 const exact=rockAt(pt.x,pt.y);if(exact)return exact;
 for(const f of [.35,.7])for(let a=0;a<8;a++){const r=rockAt(pt.x+Math.cos(a*Math.PI/4)*tol*f,pt.y+Math.sin(a*Math.PI/4)*tol*f);if(r)return r;}
 return null;
}
function mark(p,cls){
 const n=nodes.get(p.id);if(!n)return;
 n.groups.forEach(g=>{g.classList.add(cls);g.querySelectorAll('path').forEach(x=>{x.style.fill=p.color;if(x.classList.contains("geo-base"))x.style.stroke=p.color;});});
 if(n.labelled)return;n.labelled=true;
 const [x,y]=project(...LABEL[p.id]);
 const t=el('text',{x:x.toFixed(1),y:y.toFixed(1),class:'geology-label','text-anchor':'middle'},labels);
 t.textContent=p.name.split(/,| e /)[0];QuizCore.showLabel(t);
}
QuizCore.start({
 id:'geology',tag:'Geologia',title:'Mapa Geológico de Portugal',unit:'rocha',units:'tipos de rocha',
 hero:'<svg class="hero" viewBox="0 0 112 112"><circle cx="56" cy="56" r="52" fill="#806b58"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><text x="56" y="72" text-anchor="middle" font-size="48">🪨</text></svg>',
 lead:'Preenche o mapa de Portugal com os seus tipos de rocha: toca na zona certa e ela ganha cor. <strong>Mapa esquemático e simplificado.</strong>',
 find:'Onde há esta rocha?',tapHint:'Toca numa mancha do mapa. Usa o zoom para as mais pequenas.',exploreTap:'Descobre as rochas',exploreHint:'Toca no mapa para preencher cada mancha.',
 revealLabel:'Era aqui',allFound:'Preencheste o mapa todo!',perfect:'Excelente! Tens olho para a geologia de Portugal!',review:'Rochas para rever: ',allRight:'Identificaste todas as rochas!',near:'de terra',
 items,bestKey:'lusoinfoquiz-rocks-best',draw,hit,mark,
 isMarked(p){const g=nodes.get(p.id)?.groups[0];return !!g&&(g.classList.contains('done')||g.classList.contains('revealed'));},
 wrong:p=>'Aí há '+p.name.toLowerCase()+'.'
});
})();
