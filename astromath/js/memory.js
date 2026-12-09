/* Times Table Memory Match: pair each multiplication fact with its answer */
(function(){
'use strict';
const {sfx,getBest,setBest,shuffle,rand}=AM;
const $=id=>document.getElementById(id);
const grid=$('grid'),diff=$('diff'),movesEl=$('moves'),timeEl=$('time'),bestEl=$('best'),msg=$('msg'),newBtn=$('newBtn');
const range={easy:[2,5],med:[2,9],hard:[2,12]};
let first=null,lock=false,moves=0,matched=0,secs=0,timer=null,total=0;

function showBest(){const b=getBest('am_mem_'+diff.value);bestEl.textContent=b?b+' moves':'-'}
function buildCards(){
  const [lo,hi]=range[diff.value],used=new Set(),facts=[];
  let guard=0;
  while(facts.length<6&&guard++<500){
    const a=rand(lo,hi),b=rand(2,hi),p=a*b;
    if(!used.has(p)){used.add(p);facts.push({a,b,p})}   // unique answers so every match is unambiguous
  }
  const cards=[];
  facts.forEach((f,i)=>{cards.push({pair:i,text:f.a+' × '+f.b});cards.push({pair:i,text:String(f.p)})});
  return shuffle(cards);
}
function newGame(){
  clearInterval(timer);timer=null;first=null;lock=false;moves=0;matched=0;secs=0;
  movesEl.textContent='0';timeEl.textContent='0s';msg.textContent='Find each multiplication fact and its answer.';
  const cards=buildCards();total=cards.length/2;
  grid.innerHTML='';
  cards.forEach(c=>{
    const b=document.createElement('button');
    b.type='button';b.className='mcard';b.dataset.pair=c.pair;b.dataset.text=c.text;
    b.setAttribute('aria-label','Hidden card');b.textContent='?';
    b.addEventListener('click',()=>flip(b));grid.appendChild(b);
  });
  showBest();
}
function flip(b){
  if(lock||b.classList.contains('up')||b.classList.contains('done'))return;
  if(!timer)timer=setInterval(()=>{secs++;timeEl.textContent=secs+'s'},1000);
  sfx.flip();
  b.classList.add('up');b.textContent=b.dataset.text;b.setAttribute('aria-label',b.dataset.text);
  if(!first){first=b;return}
  moves++;movesEl.textContent=moves;
  const a=first;first=null;
  if(a.dataset.pair===b.dataset.pair){
    a.classList.add('done');b.classList.add('done');matched++;sfx.good();
    if(matched===total)win();
  }else{
    lock=true;sfx.bad();
    setTimeout(()=>{[a,b].forEach(x=>{x.classList.remove('up');x.textContent='?';x.setAttribute('aria-label','Hidden card')});lock=false},850);
  }
}
function win(){
  clearInterval(timer);timer=null;sfx.win();
  const k='am_mem_'+diff.value,best=getBest(k);
  let text='You matched them all in '+moves+' moves and '+secs+' seconds!';
  if(!best||moves<best){setBest(k,moves);text+=' New best!'}
  msg.textContent=text;showBest();
}
newBtn.addEventListener('click',newGame);
diff.addEventListener('change',newGame);
newGame();
})();
