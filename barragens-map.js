// Quiz geográfico das principais barragens e albufeiras de Portugal.
(() => {
'use strict';
if (!window.QuizCore) throw new Error('QuizCore não foi carregado antes de barragens-map.js.');
const el=QuizCore.el, K=Math.cos(39.56*Math.PI/180), S=Math.min(268/(3.4*K),580/5.22);
const OX=125+(268-3.4*K*S)/2, OY=10+(580-5.22*S)/2;
const project=(lon,lat)=>[OX+(lon+9.55)*K*S,OY+(42.17-lat)*S];
const raw=Array.isArray(window.BARRAGENS)?window.BARRAGENS:[], ids=new Set();
const items=raw.map(([id,name,lon,lat,river,reservoir,tip])=>{
 const xy=project(lon,lat);
 if(!id||!name||ids.has(id)||!Number.isFinite(xy[0])||!Number.isFinite(xy[1]))return null;
 ids.add(id);return{id,name,river:String(river||'Por confirmar'),reservoir:String(reservoir||name),tip:String(tip||''),x:xy[0],y:xy[1]};
}).filter(Boolean);
if(!items.length)throw new Error('Não existem barragens válidas em maps/barragens.js.');
QuizCore.declutter(items,{r:6});
const regions=window.LEVELS?.distritos?.regions||[];
const land=regions.filter(r=>r&&typeof r.d==='string'&&!['açores','madeira'].includes(r.id));
const rivers=Array.isArray(window.RIVERS)?window.RIVERS:[];
const nodes=new Map();
const riverPath=r=>r.lines.map(line=>{let d='';for(let i=0;i<line.length;i+=2)d+=(i?'L':'M')+line[i]+','+line[i+1];return d;}).join('');
function draw(svg){
 nodes.clear();const defs=el('defs',{},svg),grad=el('linearGradient',{id:'dams-sea',x1:0,y1:0,x2:0,y2:1},defs);
 el('stop',{offset:'0','stop-color':'#a9d8e8'},grad);el('stop',{offset:'1','stop-color':'#d9edf1'},grad);
 const shadow=el('filter',{id:'dams-shadow',x:'-5%',y:'-5%',width:'110%',height:'110%'},defs);
 el('feDropShadow',{dx:0,dy:2.2,stdDeviation:2.4,'flood-color':'#1b3b52','flood-opacity':'.35'},shadow);
 el('rect',{x:-400,y:-600,width:1200,height:1800,fill:'url(#dams-sea)'},svg);
 if(window.SPAIN)el('path',{d:window.SPAIN,class:'neighbour',fill:'#e5dcc8'},svg);
 const base=el('g',{filter:'url(#dams-shadow)'},svg);land.forEach(r=>el('path',{d:r.d,class:'land'},base));
 // Rede hidrográfica: os traçados usam o mesmo sistema de coordenadas do mapa de Portugal.
 const casings=el('g',{},svg),water=el('g',{},svg),riverLabels=el('g',{},svg);
 rivers.forEach(r=>{
  if(!Array.isArray(r.lines))return;
  const d=riverPath(r);
  el('path',{d,class:'river-casing'},casings);
  el('path',{d,class:'river-line dam-river'},water);
  if(Array.isArray(r.label)&&r.label.length===2){
   const label=el('text',{x:r.label[0],y:r.label[1]-7,class:'river-label dam-river-label','text-anchor':'middle'},riverLabels);
   label.textContent=r.name;
  }
 });
 el('text',{x:78,y:330,class:'map-sea-label','text-anchor':'middle'},svg).textContent='OCEANO ATLÂNTICO';
 el('text',{x:345,y:300,class:'map-sea-label spain-label','text-anchor':'middle'},svg).textContent='ESPANHA';
 const marks=el('g',{},svg);
 items.slice().sort((a,b)=>a.y-b.y).forEach(p=>{
  const g=el('g',{class:'geosites-point dam-point','data-id':p.id,transform:'translate('+p.x.toFixed(1)+','+p.y.toFixed(1)+')'},marks);
  g.style.setProperty('--k',p.k.toFixed(3));
  el('circle',{r:6,class:'geosites-halo'},g);el('path',{d:'M-3,-1.8L0,-3.6L3,-1.8V2.4H-3Z',class:'dam-symbol'},g);
  const label=el('text',{x:0,y:-(p.reff+3.5).toFixed(1),class:'geosites-label','text-anchor':'middle'},g);
  label.textContent=p.name;label.style.display='none';nodes.set(p.id,{g,label});
 });
}
QuizCore.start({id:'barragens',tag:'Geografia',title:'Barragens e Albufeiras de Portugal',unit:'barragem',units:'barragens',
 hero:'<svg class="hero" viewBox="0 0 112 112"><circle cx="56" cy="56" r="52" fill="#287c9b"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M18 45L56 25L94 45V82H18Z" fill="#d9e3df"/><path d="M18 56H94V82H18Z" fill="#1686bd"/><path d="M36 45V82M76 45V82" stroke="#45636b" stroke-width="5"/><path d="M24 64q8-5 16 0t16 0t16 0t16 0" fill="none" stroke="#fff" stroke-width="3"/></svg>',
 lead:'Localiza as barragens no mapa e aprende o rio represado e o nome da albufeira criada. <strong>Toca no marcador correto no mapa.</strong>',
 find:'Encontra a barragem',tapHint:'Toca no marcador correspondente. Os rios estão assinalados a azul; usa o zoom para aproximar locais próximos.',
 exploreTap:'Explora as barragens',exploreHint:'Toca nos marcadores para conhecer a barragem e a sua localização.',
 revealLabel:'Era esta barragem',foundLabel:'Barragem identificada',allFound:'Exploraste todas as barragens!',perfect:'Excelente conhecimento dos recursos hídricos de Portugal!',
 review:'Barragens para rever: ',allRight:'Acertaste em todas as barragens!',near:'de uma barragem',
 items,round:15,bestKey:'lusoinfoquiz-barragens-best',draw,
 details:p=>'Rio: '+p.river+' · Albufeira: '+p.reservoir+'. '+p.tip,
 hit(pt,tol){if(!pt||!Number.isFinite(pt.x)||!Number.isFinite(pt.y))return null;let hit=null,best=tol+2;for(const p of items){const d=Math.hypot(p.x-pt.x,p.y-pt.y);if(d<best){best=d;hit=p;}}return hit;},
 mark(p,cls){const n=nodes.get(p.id);if(!n)return;n.g.classList.add(cls);QuizCore.showLabel(n.label);n.g.parentNode.append(n.g);},
 isMarked(p){const g=nodes.get(p.id)?.g;return !!g&&(g.classList.contains('done')||g.classList.contains('revealed'));},
 wrong:p=>'Esse marcador corresponde à barragem de '+p.name+'.'
});
})();
