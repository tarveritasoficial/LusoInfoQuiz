// Quiz geográfico das serras e picos de Portugal continental.
(() => {
'use strict';
const el = QuizCore.el;
const K = Math.cos(39.56 * Math.PI / 180), S = Math.min(268 / (3.4 * K), 580 / 5.22);
const OX = 125 + (268 - 3.4 * K * S) / 2, OY = 10 + (580 - 5.22 * S) / 2;
const project = (lon, lat) => [OX + (lon + 9.55) * K * S, OY + (42.17 - lat) * S];
const items = (window.PEAKS || []).map(([id,name,lon,lat,tip]) => { const [x,y]=project(lon,lat); return {id,name,tip,x,y}; });
const land = window.LEVELS.distritos.regions.filter(r => !['açores','madeira'].includes(r.id));
const nodes = new Map();
const riverD = r => r.lines.map(l => { let s=''; for(let i=0;i<l.length;i+=2)s+=(i?'L':'M')+l[i]+','+l[i+1]; return s; }).join('');
function draw(svg) {
 nodes.clear();
 const defs=el('defs',{},svg), grad=el('linearGradient',{id:'sea',x1:0,y1:0,x2:0,y2:1},defs);
 el('stop',{offset:'0','stop-color':'#a9d8e8'},grad); el('stop',{offset:'1','stop-color':'#d9edf1'},grad);
 const shadow=el('filter',{id:'landshadow',x:'-5%',y:'-5%',width:'110%',height:'110%'},defs);
 el('feDropShadow',{dx:0,dy:2.2,stdDeviation:2.4,'flood-color':'#1b3b52','flood-opacity':'.35'},shadow);
 el('rect',{x:-400,y:-600,width:1200,height:1800,fill:'url(#sea)'},svg);
 if(window.SPAIN)el('path',{d:window.SPAIN,class:'neighbour',fill:'#e5dcc8'},svg);
 const base=el('g',{filter:'url(#landshadow)'},svg);
 land.forEach(r=>el('path',{d:r.d,class:'land'},base));
 (window.RIVERS||[]).forEach(r=>el('path',{d:riverD(r),class:'river-ref'},svg));
 el('text',{x:78,y:330,class:'map-sea-label','text-anchor':'middle'},svg).textContent='OCEANO ATLÂNTICO';
 el('text',{x:345,y:300,class:'map-sea-label spain-label','text-anchor':'middle'},svg).textContent='ESPANHA';
 const marks=el('g',{},svg);
 [...items].sort((a,b)=>a.y-b.y).forEach(p=>{
  const g=el('g',{class:'peak','data-id':p.id,transform:`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`},marks);
  el('circle',{r:10,class:'peak-halo'},g);
  el('path',{d:'M-7,4 L0,-8 L7,4 Z',class:'peak-symbol'},g);
  el('circle',{r:2.2,class:'peak-dot'},g);
  const label=el('text',{x:0,y:-15,class:'peak-label','text-anchor':'middle'},g);
  label.textContent=p.name.replace('Serra ',''); label.style.display='none';
  nodes.set(p.id,{g,label});
 });
}
QuizCore.start({
 id:'peaks',tag:'Geografia',title:'Serras e Picos de Portugal',unit:'serra',units:'serras',
 hero:'<svg class="hero" viewBox="0 0 112 112"><circle cx="56" cy="56" r="52" fill="#6c9d78"/><circle cx="56" cy="56" r="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M13 82L39 39l13 21 12-32 35 54z" fill="#e9f0e3"/><path d="M39 39l8 13-8-3-7 12zM64 28l9 23-10-6-8 9z" fill="#8cae91"/><path d="M13 82h86" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
 lead:'Encontra as principais serras e picos no mapa de Portugal continental. <strong>Toca no local certo — não há escolha múltipla!</strong>',
 find:'Encontra a serra',tapHint:'Toca no marcador correspondente no mapa.',exploreTap:'Toca numa serra',
 exploreHint:'Toca nos marcadores para conhecer o nome e uma curiosidade.',revealLabel:'Era esta serra',
 allFound:'Exploraste todas as serras!',perfect:'Excelente, conheces a montanha portuguesa!',review:'Serras para rever: ',
 allRight:'Acertaste todas as serras!',near:'de uma serra',items,bestKey:'lusoinfoquiz-peaks-best',draw,
 hit(p,tol){let hit=null,best=tol+2;for(const q of items){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<best){best=d;hit=q;}}return hit;},
 mark(p,cls){const n=nodes.get(p.id);n.g.classList.add(cls);QuizCore.showLabel(n.label);n.g.parentNode.append(n.g);},
 isMarked:p=>{const g=nodes.get(p.id).g;return g.classList.contains('done')||g.classList.contains('revealed');},
 wrong:p=>'Esse marcador é '+p.name+'.'
});
})();