(() => {
'use strict';
const NS='http://www.w3.org/2000/svg', $=id=>document.getElementById(id);
const rivers=[
{id:'minho',name:'Minho',points:[[-8.87,41.88],[-8.84,41.94],[-8.82,42.00],[-8.82,42.07],[-8.86,42.13]],label:[-8.73,42.03],tip:'Forma a fronteira entre Portugal e Espanha e desagua junto a Caminha.'},
{id:'lima',name:'Lima',points:[[-8.86,41.69],[-8.65,41.72],[-8.49,41.76],[-8.30,41.82],[-8.12,41.91],[-7.95,41.96]],label:[-8.59,41.79],tip:'Nasce na Galiza e desagua em Viana do Castelo.'},
{id:'cavado',name:'Cávado',points:[[-8.79,41.54],[-8.66,41.56],[-8.52,41.59],[-8.38,41.65],[-8.18,41.72],[-7.98,41.79],[-7.72,41.83]],label:[-8.48,41.63],tip:'Nasce na Serra do Larouco e desagua em Esposende.'},
{id:'ave',name:'Ave',points:[[-8.75,41.34],[-8.61,41.35],[-8.48,41.39],[-8.33,41.43],[-8.19,41.49],[-8.06,41.55]],label:[-8.48,41.42],tip:'Nasce na Serra da Cabreira e desagua em Vila do Conde.'},
{id:'douro',name:'Douro',points:[[-8.68,41.14],[-8.50,41.10],[-8.31,41.08],[-8.12,41.05],[-7.93,41.03],[-7.72,41.02],[-7.50,41.05],[-7.30,41.08],[-7.10,41.12],[-6.88,41.15],[-6.65,41.19],[-6.55,41.20]],label:[-7.55,41.02],tip:'Atravessa o norte de Portugal e desagua entre o Porto e Vila Nova de Gaia.'},
{id:'vouga',name:'Vouga',points:[[-8.75,40.65],[-8.61,40.66],[-8.48,40.67],[-8.34,40.70],[-8.19,40.76],[-8.02,40.82],[-7.87,40.88]],label:[-8.34,40.72],tip:'Desagua na Ria de Aveiro.'},
{id:'mondego',name:'Mondego',points:[[-8.85,40.15],[-8.69,40.16],[-8.52,40.17],[-8.36,40.20],[-8.20,40.24],[-8.04,40.30],[-7.88,40.36],[-7.72,40.42]],label:[-8.48,40.18],tip:'Nasce na Serra da Estrela e desagua na Figueira da Foz.'},
{id:'lis',name:'Lis',points:[[-8.96,39.75],[-8.85,39.77],[-8.75,39.79],[-8.66,39.83],[-8.59,39.87]],label:[-8.78,39.79],tip:'Desagua no Atlântico junto à Praia da Vieira, no distrito de Leiria.'},
{id:'zezere',name:'Zêzere',points:[[-8.30,39.45],[-8.15,39.52],[-8.02,39.62],[-7.88,39.73],[-7.75,39.88],[-7.63,40.03],[-7.55,40.18],[-7.52,40.30]],label:[-7.88,39.72],tip:'Nasce na Serra da Estrela e é um dos principais afluentes do Tejo.'},
{id:'tejo',name:'Tejo',points:[[-9.14,38.68],[-8.98,38.72],[-8.82,38.77],[-8.66,38.82],[-8.49,38.91],[-8.31,39.04],[-8.13,39.18],[-7.95,39.30],[-7.76,39.42],[-7.56,39.53],[-7.36,39.67],[-7.17,39.82],[-6.98,40.00]],label:[-8.25,39.06],tip:'É o maior rio da Península Ibérica e desagua no estuário de Lisboa.'},
{id:'sado',name:'Sado',points:[[-8.93,38.48],[-8.76,38.46],[-8.59,38.48],[-8.43,38.54],[-8.28,38.62],[-8.13,38.73],[-7.99,38.85],[-7.89,38.98]],label:[-8.47,38.53],tip:'Nasce na Serra da Vigia e desagua no estuário de Setúbal.'},
{id:'guadiana',name:'Guadiana',points:[[-7.41,37.17],[-7.43,37.32],[-7.42,37.49],[-7.40,37.66],[-7.37,37.84],[-7.32,38.02],[-7.25,38.20],[-7.19,38.39],[-7.13,38.58],[-7.08,38.78],[-7.02,38.98],[-6.92,39.17],[-6.90,39.37]],label:[-7.29,38.12],tip:'Percorre o sudeste de Portugal junto à fronteira com Espanha e desagua em Vila Real de Santo António.'}
];
let mode='classic',deck=[],idx=0,errors=0,correct=0,tries=0,seen=new Set(),missed=new Set(),start=0,locked=false,timer=null,transitionTimers=[];
const land=window.LEVELS.distritos.regions.filter(r=>!['açores','madeira'].includes(r.id));
const svg=$('river-map');
const project=([lon,lat])=>{const k=Math.cos(39.56*Math.PI/180),s=Math.min(268/(3.4*k),580/5.22),ox=125+(268-3.4*k*s)/2,oy=10+(580-5.22*s)/2;return [ox+(lon+9.55)*k*s,oy+(42.17-lat)*s];};
function el(tag,attrs,parent){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,v);parent.append(n);return n;}
function path(points){return points.map((p,i)=>{const [x,y]=project(p);return (i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}).join(' ');}
function draw(){
 svg.replaceChildren();
 el('rect',{x:0,y:0,width:400,height:600,fill:'#b9dce9'},svg);
 // Continente em primeiro plano, com os limites distritais discretos.
 const base=el('g',{},svg);
 land.forEach(r=>el('path',{d:r.d,class:'land'},base));
 el('text',{x:35,y:310,class:'map-sea-label','text-anchor':'middle'},svg).textContent='OCEANO ATLÂNTICO';
 el('text',{x:365,y:310,class:'map-sea-label','text-anchor':'middle'},svg).textContent='ESPANHA';
 const riversLayer=el('g',{},svg);
 rivers.forEach(r=>{
   const d=path(r.points);
   el('path',{d,class:'river-casing'},riversLayer);
   el('path',{d,class:'river-hit','data-id':r.id},riversLayer);
   el('path',{d,class:'river-line'},riversLayer);
   const [x,y]=project(r.label);
   const label=el('text',{x,y:y-7,class:'river-label','data-label':r.id},riversLayer);
   label.textContent=r.name;label.style.display='none';
 });
}
function show(s){['start','game','end'].forEach(x=>$('screen-'+x).classList.toggle('active',x===s));}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function current(){return rivers.find(r=>r.id===deck[idx]);}
function setPrompt(){tries=0;locked=false;$('prompt-label').textContent=mode==='explore'?'Explora o mapa':'Encontra o rio';$('prompt-name').textContent=mode==='explore'?'Toca num rio':current().name;$('hintline').textContent=mode==='explore'?'Toca nos rios para ver o nome e uma curiosidade.':'Toca diretamente no traçado do rio no mapa.';}
function update(){const done=mode==='explore'?seen.size:idx;$('progress-text').textContent=done+'/'+rivers.length;$('errors').textContent=errors+' ✕';$('progress-bar').style.width=(done/rivers.length*100)+'%';}
function schedule(fn,ms){const id=setTimeout(()=>{transitionTimers=transitionTimers.filter(x=>x!==id);fn();},ms);transitionTimers.push(id);return id;}
function clearTransitions(){transitionTimers.forEach(clearTimeout);transitionTimers=[];}
function begin(){clearInterval(timer);clearTransitions();deck=shuffle(rivers.map(r=>r.id));idx=errors=correct=tries=0;seen=new Set();missed=new Set();start=Date.now();locked=false;draw();show('game');$('errors').style.visibility=mode==='explore'?'hidden':'';$('timer').style.visibility=mode==='explore'?'hidden':'';$('timer').textContent='0:00';if(mode!=='explore')timer=setInterval(()=>$('timer').textContent=Math.floor((Date.now()-start)/60000)+':'+String(Math.floor((Date.now()-start)/1000)%60).padStart(2,'0'),250);setPrompt();update();}
function toast(msg,good=false){const t=$('toast');t.textContent=msg;t.className='toast show '+(good?'good':'bad');setTimeout(()=>t.classList.remove('show'),1250);}
function tap(id){const r=rivers.find(x=>x.id===id);if(!r)return;
 if(mode==='explore'){seen.add(id);const label=svg.querySelector('[data-label="'+id+'"]');label.style.display='';const hit=svg.querySelector('.river-hit[data-id="'+id+'"]');hit.classList.add('done');$('prompt-label').textContent=r.name;$('prompt-name').textContent=r.tip;$('hintline').textContent='Continua a explorar o mapa.';update();return;}
 if(locked)return;
 const hit=svg.querySelector('.river-hit[data-id="'+id+'"]');
 if(hit.classList.contains('done')||hit.classList.contains('revealed')){toast(r.name+' já identificado',true);return;}
 if(id===current().id){correct++;locked=true;hit.classList.add('done');svg.querySelector('[data-label="'+id+'"]').style.display='';toast('✓ '+r.name,true);idx++;update();if(idx>=deck.length)schedule(end,700);else schedule(setPrompt,500);}
 else{errors++;tries++;toast(mode==='hard'?'✕ Errado':'✕ Não é esse rio. Tenta novamente.');update();if(tries>=(mode==='hard'?1:3)){locked=true;const target=current();missed.add(target.id);const targetHit=svg.querySelector('.river-hit[data-id="'+target.id+'"]');targetHit.classList.add('revealed');svg.querySelector('[data-label="'+target.id+'"]').style.display='';$('prompt-label').textContent='Era este rio';$('prompt-name').textContent=target.name;$('hintline').textContent=target.tip;idx++;update();if(idx>=deck.length)schedule(end,1400);else schedule(setPrompt,1400);}}
}
function end(){clearInterval(timer);clearTransitions();show('end');const pct=Math.round(correct/rivers.length*100),stars=pct===100?3:pct>=75?2:1;$('stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('end-title').textContent=pct===100?'Excelente, conheces os rios!':pct>=70?'Muito bem!':'Continua a praticar!';$('time').textContent=Math.floor((Date.now()-start)/60000)+':'+String(Math.floor((Date.now()-start)/1000)%60).padStart(2,'0');$('accuracy').textContent=pct+'%';$('mistakes').textContent=errors;$('missed').textContent=missed.size?'Rios para rever: '+rivers.filter(r=>missed.has(r.id)).map(r=>r.name).join(', '):'Acertaste todos os rios!';}
$('play').onclick=begin;$('again').onclick=begin;$('quit').onclick=()=>{clearInterval(timer);clearTransitions();show('start');};
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('.mode').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-checked',x===b?'true':'false');});});
svg.addEventListener('click',e=>{const p=e.target.closest('[data-id]');if(p)tap(p.dataset.id);});
draw();
})();