/* Africa Capitals Quiz: four choices per question, ten questions per game */
(function(){
'use strict';
const {sfx,getBest,setBest,shuffle,pick}=AM;
const $=id=>document.getElementById(id);
const qEl=$('question'),opts=$('opts'),levelSel=$('level'),modeSel=$('mode'),scoreEl=$('score'),roundEl=$('round'),bestEl=$('best'),msg=$('msg'),newBtn=$('newBtn');
const ALL=AM.AFRICA;   // data lives in js/data.js
const ROUNDS=10;
let round=0,score=0,qs=[],answered=false;

function showBest(){const b=getBest('am_africa_'+levelSel.value+modeSel.value);bestEl.textContent=b||'-'}
function startGame(){
  const pool=levelSel.value==='easy'?ALL.filter(x=>x[2]===1):ALL;
  qs=shuffle(pool).slice(0,ROUNDS);round=0;score=0;scoreEl.textContent='0';showBest();nextQ();
}
function nextQ(){
  if(round>=ROUNDS)return finish();
  answered=false;msg.textContent='';
  const q=qs[round],toCap=modeSel.value==='cap';
  const pool=levelSel.value==='easy'?ALL.filter(x=>x[2]===1):ALL;
  const idx=toCap?1:0,correct=q[idx];
  const wrong=shuffle(pool.filter(x=>x[idx]!==correct)).slice(0,3).map(x=>x[idx]);
  roundEl.textContent=(round+1)+' / '+ROUNDS;
  qEl.textContent=toCap?'What is the capital of '+q[0]+'?':q[1]+' is the capital of which country?';
  opts.innerHTML='';
  shuffle([correct].concat(wrong)).forEach(o=>{
    const b=document.createElement('button');b.type='button';b.className='opt';b.textContent=o;
    b.addEventListener('click',()=>answer(b,o,correct));opts.appendChild(b);
  });
}
function answer(btn,o,correct){
  if(answered)return;answered=true;
  const buttons=[].slice.call(opts.children);
  if(o===correct){btn.classList.add('right');score+=10;scoreEl.textContent=score;sfx.good();msg.textContent='Correct! +10'}
  else{btn.classList.add('wrong');buttons.forEach(b=>{if(b.textContent===correct)b.classList.add('right')});sfx.bad();msg.textContent='The answer is '+correct+'.'}
  round++;setTimeout(nextQ,1300);
}
function finish(){
  sfx.win();const k='am_africa_'+levelSel.value+modeSel.value;
  let t='Quiz complete! You scored '+score+' out of '+(ROUNDS*10)+'.';
  if(score>getBest(k)){setBest(k,score);t+=' New best!'}
  msg.textContent=t;qEl.textContent='Press New Game to play again.';opts.innerHTML='';showBest();
}
newBtn.addEventListener('click',startGame);
levelSel.addEventListener('change',startGame);
modeSel.addEventListener('change',startGame);
startGame();
})();
