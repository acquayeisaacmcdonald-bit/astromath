/* Number Catcher: move the basket and catch only the numbers that follow the rule */
(function(){
'use strict';
const {sfx,getBest,setBest,rand,pick}=AM;
const cv=document.getElementById('game'),ctx=cv.getContext('2d'),W=cv.width=800,H=cv.height=600;
const levelSel=document.getElementById('level'),startBtn=document.getElementById('startBtn');
let state='menu',score=0,lives=3,level=1,caught=0,items=[],rule=null,good=[],bad=[],spawnT=0,last=0,keys={},best=0,basket={x:W/2,w:120,y:H-40};

function rulesFor(g){
  if(g==='12')return[
    {text:'EVEN numbers',test:n=>n%2===0,min:1,max:20},
    {text:'ODD numbers',test:n=>n%2===1,min:1,max:20},
    {text:'numbers BIGGER than 10',test:n=>n>10,min:1,max:20},
    {text:'numbers SMALLER than 8',test:n=>n<8,min:1,max:20}];
  if(g==='34')return[3,4,5,6,7].map(k=>({text:'multiples of '+k,test:n=>n%k===0,min:2,max:60}));
  const isPrime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
  return[
    {text:'PRIME numbers',test:isPrime,min:2,max:60},
    {text:'SQUARE numbers',test:n=>Number.isInteger(Math.sqrt(n)),min:2,max:100},
    {text:'multiples of 7',test:n=>n%7===0,min:2,max:100},
    {text:'multiples of 8',test:n=>n%8===0,min:2,max:100},
    {text:'multiples of 9',test:n=>n%9===0,min:2,max:100}];
}
function setRule(){
  const list=rulesFor(levelSel.value).filter(r=>!rule||r.text!==rule.text);
  rule=pick(list);good=[];bad=[];
  for(let n=rule.min;n<=rule.max;n++)(rule.test(n)?good:bad).push(n);
}
function showBest(){best=getBest('am_catch_'+levelSel.value)}
function start(){
  score=0;lives=3;level=1;caught=0;items=[];rule=null;spawnT=0;basket.x=W/2;showBest();setRule();state='play';startBtn.textContent='Restart';cv.focus();
}
function end(){
  state='over';if(score>best){best=score;setBest('am_catch_'+levelSel.value,score)}startBtn.textContent='Play Again';sfx.win();
}
function spawn(){
  const v=Math.random()<.5?pick(good):pick(bad);
  items.push({x:rand(40,W-40),y:-30,r:26,v:v,s:70+level*14+rand(0,30),c:pick(['#ff6fa8','#6fd3ff','#ffc83d','#b8f34a'])});
}
function update(dt){
  if(state!=='play')return;
  if(keys.ArrowLeft)basket.x-=480*dt;if(keys.ArrowRight)basket.x+=480*dt;
  basket.x=Math.max(basket.w/2,Math.min(W-basket.w/2,basket.x));
  spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.5,1.2-level*.08)}
  items.forEach(it=>{
    it.y+=it.s*dt;
    if(!it.dead&&it.y+it.r>=basket.y-10&&it.y<basket.y+20&&Math.abs(it.x-basket.x)<basket.w/2+it.r*.5){
      it.dead=true;
      if(rule.test(it.v)){score+=10;caught++;sfx.good();if(caught%5===0){level++;setRule();sfx.win()}}
      else{lives--;sfx.bad();if(lives<=0)end()}
    }
  });
  items=items.filter(it=>!it.dead&&it.y<H+40);
}
const stars=Array.from({length:60},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+.5}));
function draw(){
  ctx.fillStyle='#0d0b2e';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';stars.forEach(s=>ctx.fillRect(s.x,s.y,s.s,s.s));
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(state==='menu'||state==='over'){
    ctx.fillStyle='#ffc83d';ctx.font='bold 44px Trebuchet MS,Arial';ctx.fillText(state==='over'?'Game Over!':'Number Catcher',W/2,190);
    ctx.fillStyle='#fff';ctx.font='24px Trebuchet MS,Arial';
    if(state==='over')ctx.fillText('Score: '+score+'   Best: '+best,W/2,260);
    ctx.fillText('Catch only the numbers that follow the rule.',W/2,330);
    ctx.fillText('Wrong catches cost a life.',W/2,365);
    ctx.fillText('Arrows, mouse or touch to move. Press Start.',W/2,415);return;
  }
  ctx.fillStyle='#b8f34a';ctx.font='bold 32px Trebuchet MS,Arial';ctx.fillText('Catch '+rule.text,W/2,36);
  ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='20px Trebuchet MS,Arial';ctx.fillText('Score '+score+'  Best '+best,12,72);ctx.fillText('Level '+level,12,98);
  ctx.textAlign='right';ctx.fillText('Lives '+'♥'.repeat(lives),W-12,72);ctx.textAlign='center';
  items.forEach(it=>{ctx.fillStyle=it.c;ctx.beginPath();ctx.arc(it.x,it.y,it.r,0,7);ctx.fill();ctx.fillStyle='#14123a';ctx.font='bold 24px Trebuchet MS,Arial';ctx.fillText(it.v,it.x,it.y+1)});
  ctx.fillStyle='#6fd3ff';ctx.beginPath();ctx.moveTo(basket.x-basket.w/2,basket.y-10);ctx.lineTo(basket.x+basket.w/2,basket.y-10);ctx.lineTo(basket.x+basket.w/2-14,basket.y+22);ctx.lineTo(basket.x-basket.w/2+14,basket.y+22);ctx.closePath();ctx.fill();
  ctx.fillStyle='#14123a';ctx.fillRect(basket.x-basket.w/2,basket.y-12,basket.w,6);
}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);draw();requestAnimationFrame(loop)}
function canvasX(e){const r=cv.getBoundingClientRect();return(e.clientX-r.left)*(W/r.width)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')basket.x=canvasX(e)});
cv.addEventListener('pointermove',e=>{if(state==='play')basket.x=canvasX(e)});
window.addEventListener('keydown',e=>{if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&state==='play')e.preventDefault();keys[e.key]=true});
window.addEventListener('keyup',e=>{keys[e.key]=false});
startBtn.addEventListener('click',start);
levelSel.addEventListener('change',()=>{if(state==='play')start();else showBest()});
showBest();requestAnimationFrame(loop);
})();
