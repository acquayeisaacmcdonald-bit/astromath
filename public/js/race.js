/* Race engine for the three race games. Page sets <body data-mode="math|capitals|word">.
   Answer questions correctly to speed your car along the track and beat the computer cars. */
(function(){
'use strict';
const {sfx,getBest,setBest,shuffle,rand,pick}=AM;
const $=id=>document.getElementById(id);
const cv=$('track'),ctx=cv.getContext('2d'),W=cv.width=800,H=cv.height=300;
const mode=document.body.dataset.mode;
const levelSel=$('level'),startBtn=$('startBtn'),qEl=$('question'),opts=$('opts'),typeBox=$('typeBox'),typeIn=$('typeIn'),msg=$('msg'),timeEl=$('time'),bestEl=$('best');
const STEPS=10;                       // correct answers needed to finish
const NAMES=['You','Zippy','Turbo'],COLORS=['#b8f34a','#ff6fa8','#6fd3ff'];
const IMGS=['lime','pink','sky'].map(c=>{const i=new Image();i.src='images/car-'+c+'.webp';return i});   // 3D-rendered car sprites
const SPEED=[0.022,0.03,0.04];        // computer car speed per level (track fractions per second)
let state='idle',prog=[0,0,0],done=[false,false,false],finished=0,t0=0,q=null,last=0,answered=false;

function bestKey(){return 'am_race_'+mode+'_'+levelSel.value}
function showBest(){const b=getBest(bestKey());bestEl.textContent=b?b+'s':'-'}

/* ----- question makers ----- */
function africaPool(){return levelSel.value==='easy'?AM.AFRICA.filter(x=>x[2]===1):AM.AFRICA}
function makeQ(){
  if(mode==='math'){
    const m=AM.mathQ(levelSel.value);
    return{text:m.text+' = ?',opts:AM.choices(m.ans,3).map(String),ans:String(m.ans)};
  }
  if(mode==='capitals'){
    const pool=africaPool(),c=pick(pool);
    const wrong=shuffle(pool.filter(x=>x[1]!==c[1])).slice(0,2).map(x=>x[1]);
    return{text:'Capital of '+c[0]+'?',opts:shuffle([c[1]].concat(wrong)),ans:c[1]};
  }
  const w=pick(AM.WORDS[levelSel.value]);
  return{text:'Type: '+w[0],clue:w[1],ans:w[0]};
}
function nextQ(){
  answered=false;q=makeQ();qEl.textContent=q.text;opts.innerHTML='';
  if(mode==='word'){
    typeBox.hidden=false;typeIn.value='';typeIn.className='';msg.textContent='Clue: '+q.clue;typeIn.focus();
  }else{
    q.opts.forEach((o,i)=>{
      const b=document.createElement('button');b.type='button';b.className='opt';b.textContent=(i+1)+'. '+o;
      b.addEventListener('click',()=>pickAnswer(o));opts.appendChild(b);
    });
  }
}
function pickAnswer(o){
  if(state!=='run'||answered)return;
  answered=true;
  if(o===q.ans)right();else wrong();
  if(state==='run')nextQ();
}
function right(){prog[0]=Math.min(1,prog[0]+1/STEPS);sfx.good();msg.textContent='Correct! Full speed!';if(prog[0]>=1)finish()}
function wrong(){prog[0]=Math.max(0,prog[0]-0.03);sfx.bad();msg.textContent='Oops, you slowed down.'}

/* ----- race flow ----- */
function start(){
  prog=[0,0,0];done=[false,false,false];finished=0;timeEl.textContent='0s';opts.innerHTML='';
  typeBox.hidden=true;showBest();state='count';startBtn.disabled=true;
  qEl.textContent='Get ready...';msg.textContent='';
  let n=3;
  (function tick(){
    drawCount(n>0?String(n):'GO!');sfx.flip();
    if(n===0){state='run';t0=performance.now();startBtn.disabled=false;startBtn.textContent='Restart';nextQ();return}
    n--;setTimeout(tick,700);
  })();
}
function finish(){
  state='done';const secs=Math.round((performance.now()-t0)/1000),place=finished+1;
  const words=['1st','2nd','3rd'];
  let t='You finished '+words[place-1]+' in '+secs+' seconds.';
  if(place===1){
    sfx.win();t='You WIN! Finished 1st in '+secs+' seconds.';
    const b=getBest(bestKey());if(!b||secs<b){setBest(bestKey(),secs);t+=' New best time!'}
  }else sfx.bad();
  msg.textContent=t;qEl.textContent='Press Restart to race again.';opts.innerHTML='';typeBox.hidden=true;startBtn.textContent='Race Again';showBest();
}
function update(dt){
  if(state!=='run')return;
  timeEl.textContent=Math.round((performance.now()-t0)/1000)+'s';
  const base=SPEED[Math.min(levelSel.selectedIndex,2)];
  for(let i=1;i<3;i++){
    if(done[i])continue;
    prog[i]+=base*(i===1?0.92:1.08)*(0.6+0.8*Math.random())*dt;
    if(prog[i]>=1){prog[i]=1;done[i]=true;finished++;msg.textContent=NAMES[i]+' crossed the line! Keep going!'}
  }
}

/* ----- drawing ----- */
const L=60,CAR_W=84,R=W-72-CAR_W;   // front of the car meets the finish line at 100%
function drawTrack(){
  ctx.fillStyle='#1b1747';ctx.fillRect(0,0,W,H);
  for(let i=0;i<3;i++){
    const y=22+i*88;ctx.fillStyle='#2d2a6b';ctx.fillRect(0,y,W,76);
    ctx.fillStyle='#4a4690';for(let x=10;x<W;x+=40)ctx.fillRect(x,y+37,20,3);
  }
  ctx.fillStyle='#fff';ctx.fillRect(L-4,18,3,246);
  for(let r=0;r<12;r++)for(let c=0;c<2;c++){ctx.fillStyle=(r+c)%2?'#fff':'#14123a';ctx.fillRect(W-72+c*10,18+r*20.5,10,20.5)}
}
function drawCar(x,y,color,label,img){
  if(img&&img.complete&&img.naturalWidth){
    ctx.drawImage(img,x,y+10,CAR_W,Math.round(CAR_W*img.naturalHeight/img.naturalWidth));
  }else{
    ctx.fillStyle=color;ctx.fillRect(x,y+12,56,24);ctx.fillRect(x+14,y+2,28,14);
    ctx.fillStyle='#14123a';ctx.beginPath();ctx.arc(x+12,y+38,8,0,7);ctx.arc(x+44,y+38,8,0,7);ctx.fill();
  }
  ctx.fillStyle='#fff';ctx.font='bold 14px Trebuchet MS,Arial';ctx.textAlign='left';ctx.fillText(label,x,y+60);
}
function draw(){
  drawTrack();
  for(let i=0;i<3;i++)drawCar(L+prog[i]*(R-L),30+i*88,COLORS[i],NAMES[i],IMGS[i]);
}
function drawCount(s){draw();ctx.fillStyle='rgba(13,11,46,.6)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#ffc83d';ctx.font='bold 90px Trebuchet MS,Arial';ctx.textAlign='center';ctx.fillText(s,W/2,H/2+30)}
function loop(ts){
  const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
  update(dt);if(state!=='count')draw();requestAnimationFrame(loop);
}

/* ----- input ----- */
typeIn.addEventListener('input',()=>{
  if(state!=='run'||mode!=='word')return;
  const v=typeIn.value.trim().toLowerCase();
  if(v===q.ans){right();if(state==='run')nextQ()}
  else typeIn.className=q.ans.indexOf(v)===0?'':'bad';
});
window.addEventListener('keydown',e=>{
  if(mode==='word'||state!=='run')return;
  const i=['1','2','3'].indexOf(e.key);
  if(i>=0&&q&&q.opts[i]!==undefined)pickAnswer(q.opts[i]);
});
startBtn.addEventListener('click',start);
levelSel.addEventListener('change',()=>{state='idle';prog=[0,0,0];done=[false,false,false];opts.innerHTML='';typeBox.hidden=true;qEl.textContent='Press Start Race to begin.';msg.textContent='';startBtn.textContent='Start Race';startBtn.disabled=false;showBest()});
showBest();requestAnimationFrame(loop);
})();
