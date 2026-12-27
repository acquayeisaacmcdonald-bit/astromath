/* AstroMath: Multiplication Blaster - vanilla JS, no dependencies */
(function(){
'use strict';
const shipImg=new Image();shipImg.src='images/ship.webp';   // 3D-rendered sprite, falls back to a drawn triangle
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=cv.width=800,H=cv.height=600;
const $=id=>document.getElementById(id);
const gradeSel=$('grade'),startBtn=$('startBtn');
let state='menu',score=0,lives=3,level=1,hits=0,ship,rocks=[],lasers=[],bursts=[],q=null,spawnT=0,last=0,keys={};
let best=0;
try{best=+localStorage.getItem('astromath_best')||0}catch(e){}

/* ---------- Web Audio synthesized sounds ---------- */
let ac=null;
function tone(f,d,type,vol,slide){
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.type=type;o.frequency.setValueAtTime(f,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);
  }catch(e){}
}
const sfx={
  laser:()=>tone(900,.15,'square',.08,200),
  boom:()=>tone(160,.35,'sawtooth',.15,30),
  wrong:()=>tone(200,.25,'triangle',.12,120),
  level:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.2,'sine',.14),i*110))
};

/* ---------- Problem generator by grade ---------- */
function makeProblem(){
  const g=gradeSel.value,m=Math.min(level,6);
  let a,b,op;
  if(g==='12'){op='+';a=1+Math.floor(Math.random()*(5+m*3));b=1+Math.floor(Math.random()*(5+m*3))}
  else if(g==='34'){op='×';a=2+Math.floor(Math.random()*(5+m));b=2+Math.floor(Math.random()*(5+m))}
  else{op=Math.random()<.5?'×':'+';a=2+Math.floor(Math.random()*(8+m));b=2+Math.floor(Math.random()*(8+m));if(op==='×'){a=Math.min(a,12);b=Math.min(b,12)}}
  return{text:a+' '+op+' '+b+' = ?',ans:op==='×'?a*b:a+b};
}
function newQuestion(){q=makeProblem();spawnT=0;}

/* ---------- Spawning ---------- */
function spawn(){
  const wrong=()=>{let n;do{n=Math.max(1,q.ans+Math.floor(Math.random()*13)-6)}while(n===q.ans);return n};
  const hasCorrect=rocks.some(r=>r.v===q.ans);
  const v=(!hasCorrect&&Math.random()<.45)?q.ans:wrong();
  rocks.push({x:50+Math.random()*(W-100),y:-30,r:30,v:v,s:35+level*6+Math.random()*15,c:['#ff6fa8','#6fd3ff','#ffc83d','#b8f34a'][Math.floor(Math.random()*4)]});
}
function shoot(tx){
  if(state!=='play')return;
  if(typeof tx==='number')ship.x=Math.max(25,Math.min(W-25,tx));
  lasers.push({x:ship.x,y:ship.y-20});sfx.laser();
}

/* ---------- Game flow ---------- */
function start(){
  score=0;lives=3;level=1;hits=0;rocks=[];lasers=[];bursts=[];
  ship={x:W/2,y:H-50};state='play';newQuestion();
  startBtn.textContent='Restart';cv.focus();
}
function end(){
  state='over';
  if(score>best){best=score;try{localStorage.setItem('astromath_best',best)}catch(e){}}
  startBtn.textContent='Play Again';
}
function explode(x,y,c){for(let i=0;i<16;i++)bursts.push({x,y,dx:(Math.random()-.5)*300,dy:(Math.random()-.5)*300,t:.6,c});}

function update(dt){
  if(state!=='play')return;
  if(keys.ArrowLeft)ship.x-=380*dt;
  if(keys.ArrowRight)ship.x+=380*dt;
  ship.x=Math.max(25,Math.min(W-25,ship.x));
  spawnT-=dt;
  if(spawnT<=0&&rocks.length<6){spawn();spawnT=Math.max(.7,1.8-level*.15)}
  lasers.forEach(l=>l.y-=700*dt);
  rocks.forEach(r=>r.y+=r.s*dt);
  /* collisions: laser vs rock */
  lasers.forEach(l=>rocks.forEach(r=>{
    if(!l.dead&&!r.dead&&Math.hypot(l.x-r.x,l.y-r.y)<r.r+6){
      l.dead=true;r.dead=true;explode(r.x,r.y,r.c);
      if(r.v===q.ans){
        sfx.boom();score+=10*level;hits++;
        if(hits%5===0){level++;sfx.level()}
        q=makeProblem();
      }else{sfx.wrong();score=Math.max(0,score-5)}
    }
  }));
  /* rocks reaching the bottom */
  rocks.forEach(r=>{if(r.y>H-30&&!r.dead){r.dead=true;if(r.v===q.ans){lives--;sfx.wrong();if(lives<=0)end()}}});
  lasers=lasers.filter(l=>!l.dead&&l.y>-20);
  rocks=rocks.filter(r=>!r.dead);
  bursts.forEach(b=>{b.x+=b.dx*dt;b.y+=b.dy*dt;b.t-=dt});
  bursts=bursts.filter(b=>b.t>0);
}

/* ---------- Drawing ---------- */
const stars=Array.from({length:60},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+.5}));
function draw(){
  ctx.fillStyle='#0d0b2e';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff';stars.forEach(s=>ctx.fillRect(s.x,s.y,s.s,s.s));
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(state==='menu'||state==='over'){
    ctx.fillStyle='#ffc83d';ctx.font='bold 44px Trebuchet MS,Arial';
    ctx.fillText(state==='over'?'Game Over!':'AstroMath Blaster',W/2,200);
    ctx.fillStyle='#fff';ctx.font='24px Trebuchet MS,Arial';
    if(state==='over')ctx.fillText('Score: '+score,W/2,270);
    ctx.fillText('Best: '+best,W/2,310);
    ctx.fillText('Pick a grade, then press Start',W/2,370);
    ctx.fillText('Arrows + Space, or click / tap to shoot',W/2,410);
    return;
  }
  /* HUD */
  ctx.fillStyle='#b8f34a';ctx.font='bold 40px Trebuchet MS,Arial';ctx.fillText(q.text,W/2,40);
  ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='20px Trebuchet MS,Arial';
  ctx.fillText('Score '+score+'   Best '+best,12,24);ctx.fillText('Level '+level,12,50);
  ctx.textAlign='right';ctx.fillText('Lives '+'♥'.repeat(lives),W-12,24);
  ctx.textAlign='center';
  rocks.forEach(r=>{
    ctx.fillStyle=r.c;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.fill();
    ctx.fillStyle='#14123a';ctx.font='bold 26px Trebuchet MS,Arial';ctx.fillText(r.v,r.x,r.y+1);
  });
  ctx.fillStyle='#ff6fa8';lasers.forEach(l=>ctx.fillRect(l.x-2,l.y-12,4,18));
  bursts.forEach(b=>{ctx.fillStyle=b.c;ctx.fillRect(b.x,b.y,5,5)});
  /* spaceship */
  if(shipImg.complete&&shipImg.naturalWidth){
    const w=64,h=Math.round(w*shipImg.naturalHeight/shipImg.naturalWidth);
    ctx.drawImage(shipImg,ship.x-w/2,ship.y-h/2-6,w,h);
  }else{
    ctx.fillStyle='#6fd3ff';ctx.beginPath();ctx.moveTo(ship.x,ship.y-24);ctx.lineTo(ship.x+22,ship.y+18);ctx.lineTo(ship.x-22,ship.y+18);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffc83d';ctx.beginPath();ctx.arc(ship.x,ship.y,7,0,7);ctx.fill();
  }
}
function loop(ts){
  const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
  update(dt);draw();requestAnimationFrame(loop);
}

/* ---------- Input ---------- */
function canvasX(e){const r=cv.getBoundingClientRect();return(e.clientX-r.left)*(W/r.width)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();shoot(canvasX(e))});
cv.addEventListener('pointermove',e=>{if(state==='play'&&e.pointerType==='mouse')ship.x=canvasX(e)});
window.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight',' '].includes(e.key)&&state==='play')e.preventDefault();
  keys[e.key]=true;if(e.key===' ')shoot();
});
window.addEventListener('keyup',e=>{keys[e.key]=false});
startBtn.addEventListener('click',start);
gradeSel.addEventListener('change',()=>{if(state==='play')start()});
requestAnimationFrame(loop);
})();
