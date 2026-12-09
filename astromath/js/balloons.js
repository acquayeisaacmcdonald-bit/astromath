/* Balloon Pop: pop the balloons in the right order (smallest to biggest, or biggest to smallest) */
(function(){
'use strict';
const {sfx,getBest,setBest,shuffle,rand,pick}=AM;
const cv=document.getElementById('game'),ctx=cv.getContext('2d'),W=cv.width=800,H=cv.height=600;
const levelSel=document.getElementById('level'),startBtn=document.getElementById('startBtn');
let state='menu',score=0,lives=3,level=1,balloons=[],target=[],next=0,order='asc',timeLeft=0,last=0,best=0,flash=0,bursts=[],pending=null;
const COLORS=['#ff6fa8','#6fd3ff','#ffc83d','#b8f34a','#c79bff','#ff9a5c'];

function showBest(){best=getBest('am_balloon_'+levelSel.value)}
function makeNumbers(){
  const g=levelSel.value,set=new Set(),vals=[];
  const n=g==='12'?5:6;
  while(vals.length<n){
    let v,label;
    if(g==='12'){v=rand(1,30);label=String(v)}
    else if(g==='34'){v=rand(10,999);label=String(v)}
    else{v=rand(1,999)/100;label=v.toFixed(2)}
    if(!set.has(label)){set.add(label);vals.push({v:+v,label:label})}
  }
  return vals;
}
function newRound(){
  const nums=makeNumbers();order=pick(['asc','desc']);
  target=nums.slice().sort((a,b)=>order==='asc'?a.v-b.v:b.v-a.v);next=0;timeLeft=Math.max(14,30-level*2);
  const cols=shuffle(nums.map((_,i)=>i));
  balloons=nums.map((nm,i)=>({x:70+cols[i]*((W-140)/(nums.length-1)),y:rand(240,H+40),vy:-(28+level*5+rand(0,18)),r:40,v:nm.v,label:nm.label,c:COLORS[i%COLORS.length],ph:Math.random()*6,popped:false}));
}
function start(){score=0;lives=3;level=1;showBest();newRound();state='play';startBtn.textContent='Restart';cv.focus()}
function end(){state='over';if(score>best){best=score;setBest('am_balloon_'+levelSel.value,score)}startBtn.textContent='Play Again';sfx.win()}
function loseLife(){lives--;sfx.bad();flash=.3;if(lives<=0)end()}
function pop(x,y){
  if(state!=='play'||pending)return;
  for(let i=balloons.length-1;i>=0;i--){
    const b=balloons[i];if(b.popped)continue;
    if(Math.hypot(x-(b.drawX!==undefined?b.drawX:b.x),y-b.y)<=b.r+4){
      if(b.v===target[next].v){
        b.popped=true;next++;score+=10;sfx.good();
        for(let k=0;k<14;k++)bursts.push({x:b.x,y:b.y,dx:(Math.random()-.5)*340,dy:(Math.random()-.5)*340,t:.5,c:b.c});
        if(next>=target.length){score+=20;level++;sfx.win();pending=setTimeout(()=>{pending=null;if(state==='play')newRound()},700)}
      }else loseLife();
      return;
    }
  }
}
function update(dt){
  if(state!=='play')return;
  timeLeft-=dt;if(timeLeft<=0){loseLife();if(state==='play')newRound();return}
  balloons.forEach(b=>{if(b.popped)return;b.y+=b.vy*dt;b.ph+=dt*2;if(b.y<-60)b.y=H+60});
  bursts.forEach(p=>{p.x+=p.dx*dt;p.y+=p.dy*dt;p.t-=dt});bursts=bursts.filter(p=>p.t>0);
  if(flash>0)flash-=dt;
}
const stars=Array.from({length:40},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+.5}));
function draw(){
  ctx.fillStyle=flash>0?'#4a1a3a':'#0d0b2e';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';stars.forEach(s=>ctx.fillRect(s.x,s.y,s.s,s.s));
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(state==='menu'||state==='over'){
    ctx.fillStyle='#ffc83d';ctx.font='bold 44px Trebuchet MS,Arial';ctx.fillText(state==='over'?'Game Over!':'Balloon Pop',W/2,190);
    ctx.fillStyle='#fff';ctx.font='24px Trebuchet MS,Arial';
    if(state==='over')ctx.fillText('Score: '+score+'   Best: '+best,W/2,260);
    ctx.fillText('Pop the balloons in the right number order.',W/2,330);
    ctx.fillText('A wrong pop or running out of time costs a life.',W/2,365);
    ctx.fillText('Click or tap a balloon. Press Start.',W/2,415);return;
  }
  ctx.fillStyle='#b8f34a';ctx.font='bold 30px Trebuchet MS,Arial';
  ctx.fillText(order==='asc'?'Pop SMALLEST to BIGGEST':'Pop BIGGEST to SMALLEST',W/2,34);
  ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='20px Trebuchet MS,Arial';ctx.fillText('Score '+score+'  Best '+best,12,72);ctx.fillText('Level '+level,12,98);
  ctx.textAlign='right';ctx.fillText('Lives '+'♥'.repeat(lives),W-12,72);ctx.fillText('Time '+Math.ceil(timeLeft)+'s',W-12,98);ctx.textAlign='center';
  balloons.forEach(b=>{
    if(b.popped)return;const x=b.x+Math.sin(b.ph)*10;
    ctx.strokeStyle='#cfcaf5';ctx.beginPath();ctx.moveTo(x,b.y+b.r);ctx.lineTo(x+Math.sin(b.ph)*6,b.y+b.r+36);ctx.stroke();
    ctx.fillStyle=b.c;ctx.beginPath();ctx.ellipse(x,b.y,b.r*.88,b.r,0,0,7);ctx.fill();
    ctx.fillStyle='#14123a';ctx.font='bold 24px Trebuchet MS,Arial';ctx.fillText(b.label,x,b.y);
    b.drawX=x;
  });
  bursts.forEach(p=>{ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,6,6)});
}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);draw();requestAnimationFrame(loop)}
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*(W/r.width),(e.clientY-r.top)*(H/r.height)]}
cv.addEventListener('pointerdown',e=>{e.preventDefault();const p=pos(e);pop(p[0],p[1])});
startBtn.addEventListener('click',start);
levelSel.addEventListener('change',()=>{if(state==='play')start();else showBest()});
showBest();requestAnimationFrame(loop);
})();
