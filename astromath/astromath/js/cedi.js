/* Cedi Shop: give the customer the right change. All money is stored in pesewas (100p = GH₵1). */
(function(){
'use strict';
const {sfx,getBest,setBest,rand,pick}=AM;
const $=id=>document.getElementById(id);
const itemEl=$('item'),priceEl=$('price'),paidEl=$('paid'),dueEl=$('due'),trayEl=$('tray'),totalEl=$('total'),keys=$('keys'),
  levelSel=$('level'),scoreEl=$('score'),roundEl=$('round'),bestEl=$('best'),msg=$('msg'),giveBtn=$('giveBtn'),clearBtn=$('clearBtn'),newBtn=$('newBtn');
const ROUNDS=8;
const DEN=[[10,'10p'],[20,'20p'],[50,'50p'],[100,'GH₵1'],[200,'GH₵2'],[500,'GH₵5'],[1000,'GH₵10'],[2000,'GH₵20'],[5000,'GH₵50']];
const NOTES=[500,1000,2000,5000,10000];
const ITEMS=['Loaf of bread','Exercise book','Packet of biscuits','Bunch of plantain','Pencil case','Bag of oranges','Ruler and pen set','Kenkey and fish','Tin of milk','School badge'];
let round=0,score=0,due=0,tray=[],attempts=0,busy=false;

function fmt(p){return p%100===0?'GH₵'+(p/100):'GH₵'+(p/100).toFixed(2)}
function sum(a){return a.reduce((x,y)=>x+y,0)}
function showBest(){const b=getBest('am_cedi_'+levelSel.value);bestEl.textContent=b||'-'}
function makePrice(){
  const l=levelSel.value;
  if(l==='easy')return rand(1,18)*100;
  if(l==='med')return rand(2,60)*50;
  return rand(5,450)*10;
}
function startGame(){round=0;score=0;scoreEl.textContent='0';showBest();nextRound()}
function nextRound(){
  if(round>=ROUNDS)return finish();
  const price=makePrice(),paid=NOTES.find(n=>n>price);
  due=paid-price;tray=[];attempts=0;busy=false;
  itemEl.textContent=pick(ITEMS);priceEl.textContent=fmt(price);paidEl.textContent=fmt(paid);dueEl.textContent='?';
  roundEl.textContent=(round+1)+' / '+ROUNDS;msg.textContent='Work out the change, then tap coins and notes to give it.';
  render();
}
function render(){
  trayEl.innerHTML='';
  if(!tray.length){const s=document.createElement('span');s.className='hint';s.textContent='Your change tray is empty.';trayEl.appendChild(s)}
  tray.forEach((v,i)=>{
    const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=fmt(v);
    b.setAttribute('aria-label','Remove '+fmt(v));b.addEventListener('click',()=>{if(!busy){tray.splice(i,1);render()}});trayEl.appendChild(b);
  });
  totalEl.textContent=fmt(sum(tray));
}
function buildKeys(){
  keys.innerHTML='';
  DEN.forEach(([v,label])=>{
    const b=document.createElement('button');b.type='button';b.className='coin'+(v>=500?' note':'');b.textContent=label;
    b.setAttribute('aria-label','Add '+label);
    b.addEventListener('click',()=>{if(busy)return;tray.push(v);tray.sort((a,b)=>b-a);sfx.flip();render()});
    keys.appendChild(b);
  });
}
function give(){
  if(busy)return;
  const t=sum(tray);
  if(t===due){
    busy=true;const pts=attempts===0?10:5;score+=pts;scoreEl.textContent=score;
    dueEl.textContent=fmt(due);msg.textContent='Correct! The change is '+fmt(due)+'. +'+pts;sfx.good();round++;setTimeout(nextRound,1400);
  }else{
    attempts++;sfx.bad();
    msg.textContent=t>due?'That is too much change. Remove something and try again.':'That is not enough change yet. Add more and try again.';
  }
}
function finish(){
  busy=true;sfx.win();
  const k='am_cedi_'+levelSel.value;let t='Shop closed! You scored '+score+' out of '+(ROUNDS*10)+'.';
  if(score>getBest(k)){setBest(k,score);t+=' New best!'}
  msg.textContent=t;itemEl.textContent='Press New Game to serve more customers.';priceEl.textContent='-';paidEl.textContent='-';dueEl.textContent='-';tray=[];render();showBest();
}
giveBtn.addEventListener('click',give);
clearBtn.addEventListener('click',()=>{if(!busy){tray=[];render()}});
newBtn.addEventListener('click',startGame);
levelSel.addEventListener('change',startGame);
buildKeys();startGame();
})();
