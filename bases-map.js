// Quiz geográfico de bases militares de Portugal.
(() => {
'use strict';
if (!window.QuizCore) throw new Error('QuizCore não foi carregado antes de bases-map.js.');
const el = QuizCore.el;
const K=Math.cos(39.56*Math.PI/180), S=Math.min(268/(3.4*K),580/5.22);
const OX=125+(268-3.4*K*S)/2, OY=10+(580-5.22*S)/2;
const project=(lon,lat)=>[OX+(lon+9.55)*K*S,OY+(42.17-lat)*S];
// Cada página define window.BASES_BRANCH ('army', 'navy' ou 'air'); sem ela, mostra os três ramos.
const BRANCHES={
 army:{id:'bases-army',title:'Exército Português',emoji:'🪖',color:'#4f6b3a',key:'lusoinfoquiz-bases-army-best',
  lead:'Localiza regimentos, campos militares e escolas do Exército em Portugal continental e ilhas. <strong>Toca no marcador correto no mapa.</strong>',perfect:'Excelente, conheces as instalações do Exército!',near:'de uma instalação do Exército'},
 navy:{id:'bases-navy',title:'Marinha Portuguesa',emoji:'⚓',color:'#1f5f8b',key:'lusoinfoquiz-bases-navy-best',
  lead:'Localiza as instalações da Marinha Portuguesa. <strong>Toca no marcador correto no mapa.</strong>',perfect:'Excelente, conheces as instalações da Marinha!',near:'de uma instalação da Marinha'},
 air:{id:'bases-air',title:'Força Aérea Portuguesa',emoji:'🛩️',color:'#496f9e',key:'lusoinfoquiz-bases-air-best',
  lead:'Localiza as bases aéreas e aeródromos da Força Aérea em Portugal continental e ilhas. <strong>Toca no marcador correto no mapa.</strong>',perfect:'Excelente, conheces as bases da Força Aérea!',near:'de uma base da Força Aérea'}
};
const branch=BRANCHES[window.BASES_BRANCH]||null;
const allowed=branch&&window.BASES_BRANCHES&&Array.isArray(window.BASES_BRANCHES[window.BASES_BRANCH])?new Set(window.BASES_BRANCHES[window.BASES_BRANCH]):null;
const raw=(Array.isArray(window.BASES)?window.BASES:[]).filter(r=>!allowed||allowed.has(r[0]));
const ids=new Set();
const items=raw.map(([id,name,lon,lat,tip,xInset,yInset])=>{
 const inset=Number.isFinite(xInset)&&Number.isFinite(yInset);
 const xy=inset?[xInset,yInset]:(Number.isFinite(lon)&&Number.isFinite(lat)?project(lon,lat):[NaN,NaN]);
 if(!id||!name||ids.has(id)||!Number.isFinite(xy[0])||!Number.isFinite(xy[1]))return null;
 ids.add(id);return{id,name,tip:String(tip||''),x:xy[0],y:xy[1],isInset:inset};
}).filter(Boolean);
if(!items.length)throw new Error('Não existem pontos válidos para '+(branch?branch.title:'Instalações Militares de Portugal')+'.');
if(items.length!==raw.length)console.warn('[LusoInfoQuiz] Registos inválidos em BASES.');
QuizCore.declutter(items,{r:6});
const regions=window.LEVELS?.distritos?.regions||[];
const land=regions.filter(r=>r&&typeof r.d==='string'&&!['açores','madeira'].includes(r.id));
const islands=regions.filter(r=>r&&typeof r.d==='string'&&['açores','madeira'].includes(r.id));
const nodes=new Map();
function draw(svg){
 nodes.clear();const defs=el('defs',{},svg);
 const grad=el('linearGradient',{id:'bases-sea',x1:0,y1:0,x2:0,y2:1},defs);
 el('stop',{offset:'0','stop-color':'#a9d8e8'},grad);el('stop',{offset:'1','stop-color':'#d9edf1'},grad);
 const shadow=el('filter',{id:'bases-shadow',x:'-5%',y:'-5%',width:'110%',height:'110%'},defs);
 el('feDropShadow',{dx:0,dy:2.2,stdDeviation:2.4,'flood-color':'#1b3b52','flood-opacity':'.35'},shadow);
 el('rect',{x:-400,y:-600,width:1200,height:1800,fill:'url(#bases-sea)'},svg);
 if(window.SPAIN)el('path',{d:window.SPAIN,class:'neighbour',fill:'#e5dcc8'},svg);
 const base=el('g',{filter:'url(#bases-shadow)'},svg);land.forEach(r=>el('path',{d:r.d,class:'land'},base));
 const islandLayer=el('g',{},svg);islands.forEach(r=>el('path',{d:r.d,class:'island-land'},islandLayer));
 el('text',{x:68,y:49,class:'island-title','text-anchor':'middle'},svg).textContent='AÇORES';
 el('text',{x:67,y:207,class:'island-title','text-anchor':'middle'},svg).textContent='MADEIRA';
 el('text',{x:78,y:330,class:'map-sea-label','text-anchor':'middle'},svg).textContent='OCEANO ATLÂNTICO';
 el('text',{x:345,y:300,class:'map-sea-label spain-label','text-anchor':'middle'},svg).textContent='ESPANHA';
 const marks=el('g',{},svg);
 items.slice().sort((a,b)=>a.y-b.y).forEach(p=>{
  const g=el('g',{class:'bases-point'+(p.isInset?' bases-island-point':''),'data-id':p.id,transform:'translate('+p.x.toFixed(1)+','+p.y.toFixed(1)+')'},marks);
  g.style.setProperty('--k',p.k.toFixed(3));
  el('circle',{r:6,class:'bases-halo'},g);
  el('circle',{r:3.1,class:'bases-dot'},g);
  const label=el('text',{x:0,y:-(p.reff+3.5).toFixed(1),class:'bases-label','text-anchor':'middle'},g);
  label.textContent=p.name.replace(/^(Base Aérea n\.º \d+ — |Aeródromo de Manobra n\.º \d+ — |Regimento de [^—]+ — |Escola das Armas — |Centro de Tropas de Operações Especiais — |Escola de Fuzileiros — |Base Naval de Lisboa — )/i,'');label.style.display='none';
  nodes.set(p.id,{g,label});
 });
}
const B=branch||{id:'bases',title:'Instalações Militares de Portugal',emoji:'🛩️',color:'#496f9e',key:'lusoinfoquiz-bases-best',
 lead:'Localiza bases aéreas, campos militares, unidades do Exército e instalações da Marinha em Portugal continental e ilhas. <strong>Toca no marcador correto no mapa.</strong>',perfect:'Excelente, conheces as instalações militares portuguesas!',near:'de uma instalação militar'};
QuizCore.start({
 id:B.id,tag:'Geografia',title:B.title,unit:'instalação',units:'instalações',
 hero:'<svg class="hero" viewBox="0 0 112 112"><circle cx="56" cy="56" r="52" fill="'+B.color+'"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><text x="56" y="72" text-anchor="middle" font-size="48">'+B.emoji+'</text></svg>',
 lead:B.lead,find:'Encontra a instalação',tapHint:'Toca no marcador correspondente. Podes usar o zoom para aproximar.',exploreTap:'Explora as instalações militares',exploreHint:'Toca nos marcadores para conhecer os locais e ler uma curiosidade.',revealLabel:'Era este local',allFound:'Exploraste todos os locais!',perfect:B.perfect,review:'Locais para rever: ',allRight:'Acertaste em todos os locais!',near:B.near,
 items,bestKey:B.key,draw,
 hit(pt,tol){if(!pt||!Number.isFinite(pt.x)||!Number.isFinite(pt.y))return null;let hit=null,best=tol+2;for(const p of items){const d=Math.hypot(p.x-pt.x,p.y-pt.y);if(d<best){best=d;hit=p;}}return hit;},
 mark(p,cls){const n=nodes.get(p.id);if(!n)return;n.g.classList.add(cls);QuizCore.showLabel(n.label);n.g.parentNode.append(n.g);},
 isMarked(p){const g=nodes.get(p.id)?.g;return !!g&&(g.classList.contains('done')||g.classList.contains('revealed'));},
 wrong:p=>'Esse local é '+p.name+'.'
});
})();