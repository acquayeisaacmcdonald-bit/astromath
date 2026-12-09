/* Word Scramble: tap or type letters to rebuild the word */
(function(){
'use strict';
const {sfx,getBest,setBest,shuffle}=AM;
const $=id=>document.getElementById(id);
const pool=$('pool'),answer=$('answer'),levelSel=$('level'),clueEl=$('clue'),scoreEl=$('score'),roundEl=$('round'),bestEl=$('best'),msg=$('msg'),
  hintBtn=$('hintBtn'),undoBtn=$('undoBtn'),newBtn=$('newBtn');
const ROUNDS=8;
const WORDS={
  a:[['cat','A pet that purrs'],['sun','It shines in the day'],['fish','It swims in water'],['tree','It has leaves and a trunk'],['book','You read it'],['milk','A white drink'],['frog','It hops and says ribbit'],['star','It twinkles at night'],['moon','It glows in the night sky'],['rain','Water falling from clouds'],['bird','It can fly and sing'],['cake','Eaten on a birthday'],['hand','Has five fingers'],['boat','Floats on water'],['bread','Made from flour']],
  b:[['planet','Earth is one'],['school','Where you learn'],['garden','Flowers and vegetables grow here'],['window','You look through it'],['yellow','The colour of a banana'],['animal','A living creature'],['family','Mum, dad and children'],['number','Used for counting'],['orange','A fruit and a colour'],['pencil','You write with it'],['bridge','Crosses a river'],['market','Where people buy and sell'],['teacher','Helps you learn in class'],['rabbit','A fluffy animal with long ears']],
  c:[['library','A place full of books'],['elephant','The largest land animal'],['triangle','A shape with three sides'],['mountain','A very high hill'],['calendar','Shows days and months'],['notebook','You write notes in it'],['adventure','An exciting journey'],['discovery','Finding something new'],['important','Matters a lot'],['language','English is one'],['continent','Africa is one'],['scientist','Does experiments'],['hospital','Where doctors work'],['computer','You type on it']]
};
let round=0,score=0,cur=null,tiles=[],chosen=[],hinted=false,busy=false,order=[];

function showBest(){const b=getBest('am_words_'+levelSel.value);bestEl.textContent=b||'-'}
function scramble(w){let s;let g=0;do{s=shuffle(w.split('')).join('')}while(s===w&&g++<20);return s}
function startGame(){
  round=0;score=0;scoreEl.textContent='0';busy=false;
  order=shuffle(WORDS[levelSel.value]).slice(0,ROUNDS);
  showBest();nextRound();
}
function nextRound(){
  if(round>=ROUNDS)return finish();
  const [w,clue]=order[round];
  cur=w;hinted=false;busy=false;chosen=[];
  tiles=scramble(w).split('').map((ch,i)=>({ch,id:i,used:false}));
  roundEl.textContent=(round+1)+' / '+ROUNDS;
  clueEl.textContent='Clue: '+clue+' ('+w.length+' letters)';
  msg.textContent='';render();
}
function render(){
  pool.innerHTML='';answer.innerHTML='';
  tiles.forEach(t=>{
    const b=document.createElement('button');b.type='button';b.className='tile';b.textContent=t.ch.toUpperCase();
    b.disabled=t.used;b.setAttribute('aria-label','Letter '+t.ch);
    b.addEventListener('click',()=>choose(t));pool.appendChild(b);
  });
  for(let i=0;i<cur.length;i++){
    const s=document.createElement('button');s.type='button';s.className='tile slot';
    const t=chosen[i];
    if(t){s.textContent=t.ch.toUpperCase();s.addEventListener('click',()=>remove(i))}
    else{s.textContent='';s.disabled=true}
    answer.appendChild(s);
  }
}
function choose(t){
  if(busy||t.used||chosen.length>=cur.length)return;
  t.used=true;chosen.push(t);sfx.flip();render();
  if(chosen.length===cur.length)check();
}
function remove(i){
  if(busy)return;
  const t=chosen[i];t.used=false;chosen.splice(i,1);render();
}
function check(){
  const guess=chosen.map(t=>t.ch).join('');
  if(guess===cur){
    busy=true;const pts=hinted?5:10;score+=pts;scoreEl.textContent=score;
    msg.textContent='Correct! +'+pts;sfx.good();round++;setTimeout(nextRound,1000);
  }else{
    sfx.bad();msg.textContent='Not quite. Tap a letter to take it back and try again.';
  }
}
function hint(){
  if(busy||hinted)return;
  hinted=true;msg.textContent='The word starts with "'+cur[0].toUpperCase()+'". (This round is worth 5 points.)';
}
function finish(){
  busy=true;sfx.win();
  const k='am_words_'+levelSel.value;let t='Game over! You scored '+score+' out of '+(ROUNDS*10)+'.';
  if(score>getBest(k)){setBest(k,score);t+=' New best!'}
  msg.textContent=t;clueEl.textContent='Press New Game to play again.';pool.innerHTML='';answer.innerHTML='';showBest();
}
window.addEventListener('keydown',e=>{
  if(busy||!cur||e.ctrlKey||e.metaKey||e.altKey)return;
  const tag=(document.activeElement||{}).tagName;if(tag==='SELECT')return;
  if(e.key==='Backspace'&&chosen.length){e.preventDefault();remove(chosen.length-1);return}
  if(/^[a-z]$/i.test(e.key)){
    const t=tiles.find(x=>!x.used&&x.ch===e.key.toLowerCase());if(t)choose(t);
  }
});
hintBtn.addEventListener('click',hint);
undoBtn.addEventListener('click',()=>{if(chosen.length)remove(chosen.length-1)});
newBtn.addEventListener('click',startGame);
levelSel.addEventListener('change',startGame);
startGame();
})();
