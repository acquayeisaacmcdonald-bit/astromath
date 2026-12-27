/* Mole Math: tap the mole holding the right answer before the 60 seconds run out */
(function(){
'use strict';
const {sfx,getBest,setBest,shuffle,rand}=AM;
const $=id=>document.getElementById(id);
const board=$('board'),levelSel=$('level'),startBtn=$('startBtn'),qEl=$('question'),scoreEl=$('score'),timeEl=$('time'),bestEl=$('best'),msg=$('msg');
const GAME_SECS=60;
let holes=[],score=0,left=0,q=null,timer=null,expire=null,playing=false;

function showBest(){const b=getBest('am_mole_'+levelSel.value);bestEl.textContent=b||'-'}
for(let i=0;i<9;i++){
  const b=document.createElement('button');b.type='button';b.className='hole';b.setAttribute('aria-label','Empty hole');
  b.addEventListener('click',()=>hit(i));board.appendChild(b);holes.push(b);
}
function clearHoles(){holes.forEach(h=>{h.className='hole';h.textContent='';h.dataset.v='';h.setAttribute('aria-label','Empty hole')})}
function newQuestion(){
  clearTimeout(expire);clearHoles();
  const m=AM.mathQ(levelSel.value);q=m.ans;qEl.textContent='Find '+m.text+' = ?';
  const spots=shuffle([0,1,2,3,4,5,6,7,8]).slice(0,4),vals=AM.choices(m.ans,4);
  spots.forEach((s,i)=>{const h=holes[s];h.className='hole mole';h.textContent=vals[i];h.dataset.v=vals[i];h.setAttribute('aria-label','Mole with '+vals[i])});
  expire=setTimeout(()=>{if(playing){msg.textContent='Too slow! New question.';newQuestion()}},4500);
}
function hit(i){
  if(!playing)return;
  const h=holes[i];if(!h.classList.contains('mole'))return;
  if(+h.dataset.v===q){score+=10;sfx.good();msg.textContent='Correct! +10';scoreEl.textContent=score;newQuestion()}
  else{score=Math.max(0,score-5);sfx.bad();msg.textContent='Not that one. -5';scoreEl.textContent=score;h.className='hole';h.textContent='';h.dataset.v=''}
}
function start(){
  clearInterval(timer);clearTimeout(expire);score=0;left=GAME_SECS;playing=true;
  scoreEl.textContent='0';timeEl.textContent=left+'s';msg.textContent='';startBtn.textContent='Restart';showBest();newQuestion();
  timer=setInterval(()=>{left--;timeEl.textContent=left+'s';if(left<=0)end()},1000);
}
function end(){
  playing=false;clearInterval(timer);clearTimeout(expire);clearHoles();sfx.win();
  const k='am_mole_'+levelSel.value;let t='Time is up! You scored '+score+'.';
  if(score>getBest(k)){setBest(k,score);t+=' New best!'}
  msg.textContent=t;qEl.textContent='Press Play Again to whack more.';startBtn.textContent='Play Again';showBest();
}
startBtn.addEventListener('click',start);
levelSel.addEventListener('change',()=>{if(playing)start();else showBest()});
showBest();
})();
