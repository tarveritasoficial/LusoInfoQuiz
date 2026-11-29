(() => {
'use strict';
const NS='http://www.w3.org/2000/svg', $=id=>document.getElementById(id);
const rivers=[
{id:'minho',name:'Minho',d:'M181 83 Q202 81 218 88 T252 94',tip:'Forma parte da fronteira entre Portugal e Espanha.'},
{id:'lima',name:'Lima',d:'M187 103 Q198 111 209 117 T231 122',tip:'Desagua em Viana do Castelo.'},
{id:'cavado',name:'Cávado',d:'M204 120 Q213 132 218 142 T224 157',tip:'Desagua em Esposende.'},
{id:'ave',name:'Ave',d:'M198 143 Q203 154 207 164 T211 178',tip:'Desagua em Vila do Conde.'},
{id:'douro',name:'Douro',d:'M377 145 Q344 148 322 153 T286 158 Q254 165 232 169 T195 181 Q177 187 163 194',tip:'Atravessa o norte e desagua entre o Porto e Vila Nova de Gaia.'},
{id:'vouga',name:'Vouga',d:'M290 208 Q270 218 253 225 T229 239 Q210 248 194 253',tip:'Desagua na Ria de Aveiro.'},
{id:'mondego',name:'Mondego',d:'M300 264 Q276 267 259 277 T234 291 Q210 304 184 309 Q169 311 157 319',tip:'Nasce na Serra da Estrela e desagua na Figueira da Foz.'},
{id:'lis',name:'Lis',d:'M170 343 Q163 354 160 365 T153 379',tip:'Desagua no Atlântico junto a Vieira de Leiria.'},
{id:'zezere',name:'Zêzere',d:'M319 306 Q298 319 284 337 T270 360 Q260 374 250 383',tip:'É um dos principais afluentes do Tejo.'},
{id:'tejo',name:'Tejo',d:'M383 378 Q350 379 326 383 T294 389 Q270 393 246 399 T213 408 Q185 416 158 421',tip:'É o maior rio da Península Ibérica e desagua em Lisboa.'},
{id:'sado',name:'Sado',d:'M254 520 Q251 496 247 476 T241 454 Q237 436 231 423',tip:'Desagua no estuário de Setúbal.'},
{id:'guadiana',name:'Guadiana',d:'M365 432 Q358 454 353 475 T343 503 Q333 527 317 548 Q306 560 287 566',tip:'Desagua junto a Vila Real de Santo António e faz fronteira com Espanha.'}
];
let mode='classic',deck=[],idx=0,errors=0,correct=0,tries=0,seen=new Set(),missed=new Set(),start=0,locked=false,timer=null,transitionTimers=[];
const land=window.LEVELS.distritos.regions.filter(r=>!['açores','madeira'].includes(r.id));
const svg=$('river-map');
function el(tag,attrs,parent){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,v);parent.append(n);return n;}
function draw(){
svg.replaceChildren();
const base=el('g',{},svg);
land.forEach(r=>el('path',{d:r.d,class:'land'},base));
const g=el('g',{},svg);
rivers.forEach(r=>{
 const hit=el('path',{d:r.d,class:'river-hit', 'data-id':r.id},g);
 el('path',{d:r.d,class:'river-line'},g);
 const coords=r.d.match(/-?\d+(?:\.\d+)?/g).map(Number);
 const mid=Math.floor(coords.length/4)*2;
 const label=el('text',{x:coords[mid],y:coords[mid+1]-7,class:'river-label','data-label':r.id},g);label.textContent=r.name;label.style.display='none';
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
if(svg.querySelector('.river-hit[data-id="'+id+'"]').classList.contains('done')||svg.querySelector('.river-hit[data-id="'+id+'"]').classList.contains('revealed')){toast(r.name+' já identificado',true);return;}
if(id===current().id){correct++;locked=true;const hit=svg.querySelector('.river-hit[data-id="'+id+'"]');hit.classList.add('done');svg.querySelector('[data-label="'+id+'"]').style.display='';toast('✓ '+r.name,true);idx++;update();if(idx>=deck.length)schedule(end,700);else schedule(setPrompt,500);}
else{errors++;tries++;toast(mode==='hard'?'✕ Errado':'✕ Não é esse rio. Tenta novamente.');update();if(tries>=(mode==='hard'?1:3)){locked=true;const target=current();missed.add(target.id);svg.querySelector('.river-hit[data-id="'+target.id+'"]').classList.add('revealed');svg.querySelector('[data-label="'+target.id+'"]').style.display='';$('prompt-label').textContent='Era este rio';$('prompt-name').textContent=target.name;$('hintline').textContent=target.tip;idx++;update();if(idx>=deck.length)schedule(end,1400);else schedule(setPrompt,1400);}}
}
function end(){clearInterval(timer);clearTransitions();show('end');const pct=Math.round(correct/rivers.length*100),stars=pct===100?3:pct>=75?2:1;$('stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('end-title').textContent=pct===100?'Excelente, conheces os rios!':pct>=70?'Muito bem!':'Continua a praticar!';$('time').textContent=Math.floor((Date.now()-start)/60000)+':'+String(Math.floor((Date.now()-start)/1000)%60).padStart(2,'0');$('accuracy').textContent=pct+'%';$('mistakes').textContent=errors;$('missed').textContent=missed.size?'Rios para rever: '+rivers.filter(r=>missed.has(r.id)).map(r=>r.name).join(', '):'Acertaste todos os rios!';}
$('play').onclick=begin;$('again').onclick=begin;$('quit').onclick=()=>{clearInterval(timer);clearTransitions();show('start');};
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('.mode').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-checked',x===b?'true':'false');});});
svg.addEventListener('click',e=>{const p=e.target.closest('[data-id]');if(p)tap(p.dataset.id);});

draw();
})();