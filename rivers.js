(() => {
  'use strict';
  const questions = [
    {c:'Grandes rios',q:'Qual é o maior rio da Península Ibérica?',a:['Rio Douro','Rio Tejo','Rio Guadiana','Rio Mondego'],ok:1,why:'O Tejo tem cerca de 1 100 km de comprimento e atravessa Espanha e Portugal antes de chegar ao Atlântico, em Lisboa.'},
    {c:'Nascente e foz',q:'Onde nasce o rio Mondego?',a:['Serra da Estrela','Serra do Gerês','Serra de Monchique','Serra da Lapa'],ok:0,why:'O Mondego nasce na Serra da Estrela e desagua no Atlântico junto à Figueira da Foz.'},
    {c:'Nascente e foz',q:'Em que cidade desagua o rio Douro?',a:['Lisboa','Aveiro','Porto','Setúbal'],ok:2,why:'O Douro chega ao Oceano Atlântico na zona do Porto e de Vila Nova de Gaia.'},
    {c:'Grandes rios',q:'Qual destes rios tem a maior bacia hidrográfica em território português?',a:['Sado','Tejo','Vouga','Mira'],ok:1,why:'A bacia do Tejo é a maior em Portugal, abrangendo uma vasta área do território continental.'},
    {c:'Nascente e foz',q:'Qual é o principal rio inteiramente português?',a:['Douro','Tejo','Mondego','Guadiana'],ok:2,why:'O Mondego é o maior rio cuja bacia hidrográfica se encontra integralmente em território nacional.'},
    {c:'Sul de Portugal',q:'Em que cidade se situa a foz do rio Sado?',a:['Faro','Setúbal','Sines','Tavira'],ok:1,why:'O Sado atravessa o Alentejo e desagua no estuário de Setúbal.'},
    {c:'Afluentes',q:'Qual destes rios é um afluente importante do Tejo?',a:['Zêzere','Sabor','Tâmega','Cávado'],ok:0,why:'O Zêzere é um dos principais afluentes do Tejo em Portugal, juntando-se-lhe perto de Constância.'},
    {c:'Norte de Portugal',q:'O rio Minho faz parte de que fronteira natural?',a:['Portugal e França','Portugal e Espanha','Portugal e Marrocos','Nenhuma fronteira'],ok:1,why:'O rio Minho forma parte da fronteira entre o norte de Portugal e a Galiza, em Espanha.'},
    {c:'Nascente e foz',q:'Onde desagua o rio Vouga?',a:['Barra de Aveiro','Figueira da Foz','Vila Real de Santo António','Porto'],ok:0,why:'O Vouga desagua na Ria de Aveiro, junto à barra que liga a laguna ao Atlântico.'},
    {c:'Sul de Portugal',q:'Qual destes rios desagua perto de Vila Real de Santo António?',a:['Rio Mira','Rio Guadiana','Rio Sado','Rio Lis'],ok:1,why:'O Guadiana chega ao Atlântico junto a Vila Real de Santo António, na fronteira com Espanha.'},
    {c:'Norte de Portugal',q:'Qual destes rios desagua na costa entre Viana do Castelo e Esposende?',a:['Rio Cávado','Rio Sado','Rio Sorraia','Rio Arade'],ok:0,why:'O Cávado atravessa o Minho e desagua no Atlântico em Esposende.'},
    {c:'Afluentes',q:'Qual destes rios é afluente do Douro?',a:['Rio Sabor','Rio Sorraia','Rio Mira','Rio Arade'],ok:0,why:'O Sabor é um dos afluentes do Douro, no nordeste de Portugal.'},
    {c:'Nascente e foz',q:'Em que serra nasce o rio Vouga?',a:['Serra da Lapa','Serra da Estrela','Serra de Sintra','Serra de São Mamede'],ok:0,why:'O Vouga nasce na Serra da Lapa, no distrito de Viseu.'},
    {c:'Sul de Portugal',q:'Qual é o rio mais importante do Algarve ocidental?',a:['Rio Lima','Rio Arade','Rio Côa','Rio Ave'],ok:1,why:'O Arade é um dos principais rios algarvios e desagua no estuário de Portimão.'},
    {c:'Curiosidades',q:'Qual destes rios corre inteiramente em Portugal?',a:['Tejo','Douro','Guadiana','Sado'],ok:3,why:'O Sado nasce e desagua em Portugal. O Mondego, o Vouga e o Mira também são exemplos de rios inteiramente nacionais.'}
  ];
  const $ = id => document.getElementById(id);
  let deck = [], index = 0, score = 0, locked = false;
  function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function start(){deck=shuffle(questions);index=0;score=0;locked=false;$('quiz').classList.remove('hidden');$('result').classList.remove('show');render();}
  function render(){
    const item=deck[index];locked=false;
    $('counter').textContent='Pergunta '+(index+1)+' de '+deck.length;
    $('points').textContent=score+' pontos';
    $('progress').style.width=(index/deck.length*100)+'%';
    $('category').textContent=item.c;$('question').textContent=item.q;
    $('feedback').className='feedback';$('feedback').textContent='';
    $('next').classList.remove('show');$('next').textContent=index===deck.length-1?'Ver resultado':'Próxima pergunta →';
    $('answers').replaceChildren(...item.a.map((answer,i)=>{
      const b=document.createElement('button');b.type='button';b.className='answer';b.textContent=String.fromCharCode(65+i)+'. '+answer;b.addEventListener('click',()=>choose(i));return b;
    }));
  }
  function choose(choice){
    if(locked)return;locked=true;const item=deck[index];const buttons=[...$('answers').children];
    buttons.forEach((b,i)=>{b.disabled=true;if(i===item.ok)b.classList.add('correct');else if(i===choice)b.classList.add('wrong');});
    const correct=choice===item.ok;if(correct)score++;
    $('points').textContent=score+' pontos';
    $('feedback').className='feedback show';
    $('feedback').innerHTML='<strong>'+(correct?'✓ Resposta certa!':'✕ Não é essa a resposta.')+'</strong>'+item.why;
    $('next').classList.add('show');
  }
  function next(){if(!locked)return;index++;if(index<deck.length)render();else finish();}
  function finish(){
    $('quiz').classList.add('hidden');$('result').classList.add('show');$('progress').style.width='100%';
    $('score').textContent=score+'/'+deck.length;
    const pct=score/deck.length;
    $('resultTitle').textContent=pct===1?'🏆 Excelente!':pct>=.8?'🌟 Muito bem!':pct>=.5?'👏 Bom trabalho!':'🌊 Continua a explorar!';
    $('summary').textContent=pct===1?'Conheces mesmo bem os rios de Portugal!': 'Acertaste em '+score+' de '+deck.length+' perguntas ('+Math.round(pct*100)+'%). Volta a jogar para melhorares o teu resultado.';
  }
  $('next').addEventListener('click',next);$('again').addEventListener('click',start);start();
})();