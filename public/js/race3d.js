/* 3D race engine (Three.js). Same game as race.js, drawn as a low-poly 3D scene with a chase camera.
   Page sets <body data-mode="math|capitals|word">. Throwing during setup makes race-loader.js fall back to 2D. */
import * as THREE from './vendor/three.module.min.js';

const {sfx,getBest,setBest,shuffle,rand,pick}=AM;
const $=id=>document.getElementById(id);
const canvas=$('view3d'),mode=document.body.dataset.mode;
const levelSel=$('level'),startBtn=$('startBtn'),qEl=$('question'),opts=$('opts'),typeBox=$('typeBox'),typeIn=$('typeIn'),msg=$('msg'),timeEl=$('time'),bestEl=$('best');
const hud=$('hud'),hudPos=$('hudPos'),hudSpeed=$('hudSpeed'),hudGate=$('hudGate'),countEl=$('count');
const STEPS=10,SPEED=[0.022,0.03,0.04],NAMES=['You','Zippy','Turbo'],COLORS=['#b8f34a','#ff6fa8','#6fd3ff'],LANES=[0,-3.4,3.4];

/* ---------- renderer, scene, lights ---------- */
const renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:'high-performance'}); // throws without WebGL
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x8fd6ff);
scene.fog=new THREE.Fog(0x8fd6ff,90,420);
const camera=new THREE.PerspectiveCamera(58,16/9,.5,700);
scene.add(new THREE.HemisphereLight(0xffffff,0x6a8f5a,1.1));
const sun=new THREE.DirectionalLight(0xfff2d0,2.2);sun.position.set(60,120,40);scene.add(sun);

/* ---------- track ---------- */
const curve=new THREE.CatmullRomCurve3([[0,0,0],[0,0,70],[35,0,140],[75,0,200],[60,0,280],[10,0,330],[-35,0,390],[-20,0,470],[30,0,530],[80,0,600],[100,0,680]].map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'centripetal');
const LEN=curve.getLength(),U0=0.02,RACE_U=0.9,RACE_LEN=LEN*RACE_U;
const uOf=p=>U0+p*RACE_U;
function frame(u){
  u=Math.min(Math.max(u,0),1);
  const pos=curve.getPointAt(u),tan=curve.getTangentAt(u);tan.y=0;tan.normalize();
  const th=Math.atan2(-tan.z,tan.x);
  return{pos:pos,tan:tan,th:th,lat:new THREE.Vector3(Math.sin(th),0,Math.cos(th))};
}
const N=500,F=[];for(let i=0;i<=N;i++)F.push(frame(i/N));
function at(i,off){const f=F[i];return[f.pos.x+f.lat.x*off,f.pos.z+f.lat.z*off]}
function stripMesh(list,mat){
  const pos=[],col=[],nor=[],idx=[];
  list.forEach(s=>{
    const base=pos.length/3,A0=at(s.i,s.a),B0=at(s.i,s.b),A1=at(s.i+1,s.a),B1=at(s.i+1,s.b);
    [A0,B0,A1,B1].forEach(v=>{pos.push(v[0],s.y,v[1]);col.push(s.c.r,s.c.g,s.c.b);nor.push(0,1,0)});
    idx.push(base,base+1,base+2,base+1,base+3,base+2);
  });
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
  return new THREE.Mesh(g,mat);
}
const C=h=>new THREE.Color(h);
const road=[],curbs=[],dashes=[];
for(let i=0;i<N;i++){
  road.push({i:i,a:-6,b:6,y:.02,c:C(Math.floor(i/4)%2?'#403f5c':'#3b3a55')});
  const cc=C(Math.floor(i/3)%2?'#ff4f7b':'#ffffff');
  curbs.push({i:i,a:6,b:7.1,y:.03,c:cc},{i:i,a:-7.1,b:-6,y:.03,c:cc});
  if(i%8<4)[1.7,-1.7].forEach(o=>dashes.push({i:i,a:o-.12,b:o+.12,y:.04,c:C('#ffffff')}));
}
const roadMat=new THREE.MeshLambertMaterial({vertexColors:true});
scene.add(stripMesh(road,roadMat),stripMesh(curbs,roadMat),stripMesh(dashes,roadMat));
const ground=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x6dc36a}));
ground.position.set(50,-.03,340);scene.add(ground);

/* ---------- scenery (instanced so it costs only a few draw calls) ---------- */
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
function farFromRoad(x,z,min){for(let i=0;i<=N;i+=2){const p=F[i].pos;if((p.x-x)*(p.x-x)+(p.z-z)*(p.z-z)<min*min)return false}return true}
function scatter(count,minOff,maxOff,minRoad,build){
  const items=[];let guard=0;
  while(items.length<count&&guard++<count*12){
    const f=F[Math.floor(rnd()*N)],off=(rnd()<.5?-1:1)*(minOff+rnd()*(maxOff-minOff));
    const x=f.pos.x+f.lat.x*off,z=f.pos.z+f.lat.z*off;
    if(farFromRoad(x,z,minRoad))items.push({x:x,z:z,ry:rnd()*6.28,s:.7+rnd()*.9,c:build.colors?build.colors[Math.floor(rnd()*build.colors.length)]:null});
  }
  const m=new THREE.InstancedMesh(build.geo,build.mat,items.length),d=new THREE.Object3D();
  items.forEach((it,i)=>{d.position.set(it.x,0,it.z);d.rotation.set(0,it.ry,0);d.scale.setScalar(it.s*(build.scale||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);if(it.c)m.setColorAt(i,new THREE.Color(it.c))});
  m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
  scene.add(m);
}
const flat=(c)=>new THREE.MeshLambertMaterial({color:c,flatShading:true});
scatter(240,10,70,9,{geo:new THREE.CylinderGeometry(.22,.3,1.7,5).translate(0,.85,0),mat:flat('#7a4b2a')});
scatter(240,10,70,9,{geo:new THREE.ConeGeometry(1.4,3.4,6).translate(0,3.2,0),mat:new THREE.MeshLambertMaterial({flatShading:true}),colors:['#2f9e4f','#3fb15f','#27864a','#52c26b']});
scatter(60,9,50,8,{geo:new THREE.DodecahedronGeometry(1,0).translate(0,.5,0),mat:flat('#9a96b8'),scale:1.1});
scatter(18,90,230,60,{geo:new THREE.CylinderGeometry(7,11,13,6).translate(0,6.5,0),mat:new THREE.MeshLambertMaterial({flatShading:true}),colors:['#d9784a','#c9663c','#e08a5a'],scale:1.6});
scatter(26,80,260,50,{geo:new THREE.ConeGeometry(18,26,6).translate(0,13,0),mat:new THREE.MeshLambertMaterial({flatShading:true}),colors:['#5aa86a','#4b9a5e','#6cba78'],scale:1.3});
const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});
for(let i=0;i<14;i++){
  const g=new THREE.Group(),n=3+Math.floor(rnd()*3);
  for(let k=0;k<n;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(6+rnd()*6,0),cloudMat);s.position.set(k*9-n*4,rnd()*3,rnd()*4);s.scale.y=.6;g.add(s)}
  g.position.set(-150+rnd()*400,70+rnd()*40,rnd()*750);scene.add(g);
}

/* ---------- gates and start line ---------- */
function labelTexture(text,bg,fg){
  const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,512,128);x.fillStyle=fg;x.font='bold 84px Trebuchet MS,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,68);
  const t=new THREE.CanvasTexture(c);return t;
}
function checkerTexture(){
  const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
  for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#14123a':'#ffffff';x.fillRect(i*32,j*32,32,32)}
  return new THREE.CanvasTexture(c);
}
const gates=[];
for(let k=1;k<=STEPS;k++){
  const f=frame(uOf(k/STEPS)),g=new THREE.Group(),last=k===STEPS;
  const mat=new THREE.MeshLambertMaterial({color:last?0xffffff:0xff6fa8,flatShading:true});
  [-6.6,6.6].forEach(z=>{const post=new THREE.Mesh(new THREE.CylinderGeometry(.35,.4,7,8),mat);post.position.set(0,3.5,z);g.add(post)});
  const beam=new THREE.Mesh(new THREE.BoxGeometry(.6,1.5,13.8),mat);beam.position.set(0,7,0);g.add(beam);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(9,1.15),new THREE.MeshBasicMaterial({map:last?checkerTexture():labelTexture('GATE '+k,'#ffc83d','#14123a')}));
  sign.position.set(-.32,7,0);sign.rotation.y=-Math.PI/2;g.add(sign);
  g.position.copy(f.pos);g.rotation.y=f.th;scene.add(g);gates.push({k:k,mat:mat,passed:false,last:last});
}
{ // start line: a checkered strip lying across the road
  const f=frame(U0),holder=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(12,2.4),new THREE.MeshBasicMaterial({map:checkerTexture()}));
  m.rotation.x=-Math.PI/2;holder.add(m);holder.rotation.y=f.th-Math.PI/2;holder.position.set(f.pos.x,.05,f.pos.z);scene.add(holder);
}

/* ---------- cars ---------- */
function buildCar(color,isPlayer){
  const g=new THREE.Group(),wheels=[];
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,flatShading:true,roughness:.5,metalness:.1},o||{}));
  const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};
  const p=new THREE.Shape();
  [[-2.1,.35],[-2.1,.95],[-1.3,1.05],[-.7,1.75],[.55,1.75],[1.15,1.05],[2.1,.85],[2.1,.35]].forEach((pt,i)=>i?p.lineTo(pt[0],pt[1]):p.moveTo(pt[0],pt[1]));p.closePath();
  const bg=new THREE.ExtrudeGeometry(p,{depth:1.3,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:1});bg.translate(0,0,-.65);
  add(bg,std(color),0,0,0);
  const w=new THREE.Shape();[[-.55,1.12],[-.2,1.62],[.45,1.62],[.9,1.12]].forEach((pt,i)=>i?w.lineTo(pt[0],pt[1]):w.moveTo(pt[0],pt[1]));w.closePath();
  const wm=std('#9fe3ff',{roughness:.1,metalness:.4,flatShading:false}),wgeo=new THREE.ShapeGeometry(w);
  add(wgeo,wm,0,0,.77);const wb=add(wgeo,wm,0,0,-.77);wb.rotation.y=Math.PI;
  add(new THREE.BoxGeometry(4.0,.16,1.5),std('#14123a'),0,.72,0);
  add(new THREE.BoxGeometry(.8,.12,2.0),std('#14123a'),-2.0,1.4,0);
  add(new THREE.BoxGeometry(.12,.5,.12),std('#14123a'),-1.85,1.12,.45);add(new THREE.BoxGeometry(.12,.5,.12),std('#14123a'),-1.85,1.12,-.45);
  const tail=new THREE.MeshBasicMaterial({color:0xff2d55});
  add(new THREE.BoxGeometry(.12,.3,.5),tail,-2.17,.65,.5);add(new THREE.BoxGeometry(.12,.3,.5),tail,-2.17,.65,-.5);
  [-1.3,1.3].forEach(x=>[.72,-.72].forEach(z=>{
    const wg=new THREE.Group();wg.position.set(x,.5,z);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.35,14),std('#14123a'));tire.rotation.x=Math.PI/2;wg.add(tire);
    const hub=new THREE.Mesh(new THREE.BoxGeometry(.5,.12,.4),std('#ffc83d'));hub.position.z=z>0?.2:-.2;wg.add(hub);
    g.add(wg);wheels.push(wg);
  }));
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.28,1.4,6).rotateZ(Math.PI/2).translate(-2.9,.62,0),new THREE.MeshBasicMaterial({color:0xffc83d}));
  flame.visible=false;g.add(flame);
  g.position.y=.05;scene.add(g);
  return{group:g,wheels:wheels,flame:flame};
}
const racers=[0,1,2].map(i=>Object.assign(buildCar(COLORS[i],i===0),{target:0,shown:0,speed:0,done:false}));

/* ---------- game state ---------- */
let state='idle',finished=0,t0=0,q=null,answered=false,last=0,rank=1;
const bestKey=()=>'am_race_'+mode+'_'+levelSel.value;
function showBest(){const b=getBest(bestKey());bestEl.textContent=b?b+'s':'-'}

/* question makers (same as the 2D race) */
function africaPool(){return levelSel.value==='easy'?AM.AFRICA.filter(x=>x[2]===1):AM.AFRICA}
function makeQ(){
  if(mode==='math'){const m=AM.mathQ(levelSel.value);return{text:m.text+' = ?',opts:AM.choices(m.ans,3).map(String),ans:String(m.ans)}}
  if(mode==='capitals'){
    const pool=africaPool(),c=pick(pool),wrong=shuffle(pool.filter(x=>x[1]!==c[1])).slice(0,2).map(x=>x[1]);
    return{text:'Capital of '+c[0]+'?',opts:shuffle([c[1]].concat(wrong)),ans:c[1]};
  }
  const w=pick(AM.WORDS[levelSel.value]);return{text:'Type: '+w[0],clue:w[1],ans:w[0]};
}
function nextQ(){
  answered=false;q=makeQ();qEl.textContent=q.text;opts.innerHTML='';
  if(mode==='word'){typeBox.hidden=false;typeIn.value='';typeIn.className='';msg.textContent='Clue: '+q.clue;typeIn.focus()}
  else q.opts.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.className='opt';b.textContent=(i+1)+'. '+o;b.addEventListener('click',()=>pickAnswer(o));opts.appendChild(b)});
}
function pickAnswer(o){if(state!=='run'||answered)return;answered=true;if(o===q.ans)right();else wrong();if(state==='run')nextQ()}
function right(){const p=racers[0];p.target=Math.min(1,p.target+1/STEPS);sfx.good();msg.textContent='Correct! Boost!'}
function wrong(){const p=racers[0];p.target=Math.max(0,p.target-0.03);sfx.bad();msg.textContent='Oops, you slowed down.'}

/* ---------- flow ---------- */
function resetRace(){
  racers.forEach(r=>{r.target=0;r.shown=0;r.speed=0;r.done=false;r.flame.visible=false});
  gates.forEach(g=>{g.passed=false;g.mat.color.set(g.last?0xffffff:0xff6fa8)});
  finished=0;placeCars(0);snapCamera();
}
function start(){
  resetRace();timeEl.textContent='0s';opts.innerHTML='';typeBox.hidden=true;showBest();hud.hidden=false;
  state='count';startBtn.disabled=true;qEl.textContent='Get ready...';msg.textContent='';
  let n=3;
  (function tick(){
    countEl.hidden=false;countEl.textContent=n>0?String(n):'GO!';sfx.flip();
    if(n===0){state='run';t0=performance.now();startBtn.disabled=false;startBtn.textContent='Restart';nextQ();setTimeout(()=>{countEl.hidden=true},600);return}
    n--;setTimeout(tick,700);
  })();
}
function finish(){
  state='done';const secs=Math.round((performance.now()-t0)/1000),place=finished,words=['1st','2nd','3rd'];
  let t='You finished '+words[place-1]+' in '+secs+' seconds.';
  if(place===1){sfx.win();t='You WIN! Finished 1st in '+secs+' seconds.';const b=getBest(bestKey());if(!b||secs<b){setBest(bestKey(),secs);t+=' New best time!'}}
  else sfx.bad();
  msg.textContent=t;qEl.textContent='Press Restart to race again.';opts.innerHTML='';typeBox.hidden=true;startBtn.textContent='Race Again';showBest();
}

/* ---------- per-frame update ---------- */
function placeCars(dt){
  racers.forEach((r,i)=>{
    const f=frame(uOf(r.shown)),off=LANES[i];
    r.group.position.set(f.pos.x+f.lat.x*off,.05,f.pos.z+f.lat.z*off);r.group.rotation.y=f.th;
    const spin=dt>0?r.speed*RACE_LEN*dt/.5:0;r.wheels.forEach(w=>{w.rotation.z-=spin});
    r.flame.visible=i===0&&r.speed*RACE_LEN>24&&state==='run';
  });
}
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();
function camTargets(){
  const p=racers[0],f=frame(uOf(p.shown)),pull=9+Math.min(5,p.speed*RACE_LEN*.12);
  return{pos:new THREE.Vector3(f.pos.x-f.tan.x*pull,4.4,f.pos.z-f.tan.z*pull),look:new THREE.Vector3(f.pos.x+f.tan.x*12,1.4,f.pos.z+f.tan.z*12)};
}
function snapCamera(){const t=camTargets();camPos.copy(t.pos);camLook.copy(t.look);camera.position.copy(camPos);camera.lookAt(camLook)}
function update(dt){
  const p=racers[0];
  if(state==='run'){
    timeEl.textContent=Math.round((performance.now()-t0)/1000)+'s';
    const base=SPEED[Math.min(levelSel.selectedIndex,2)];
    for(let i=1;i<3;i++){
      const r=racers[i];if(r.done)continue;
      const before=r.shown;r.shown=Math.min(1,r.shown+base*(i===1?.92:1.08)*(0.6+0.8*Math.random())*dt);r.speed=(r.shown-before)/Math.max(dt,.001);
      if(r.shown>=1){r.done=true;finished++;r.speed=0;msg.textContent=NAMES[i]+' crossed the line! Keep going!'}
    }
  }
  /* the player's car eases toward its target position, so every right answer feels like a boost */
  if(state==='run'||state==='done'){
    const before=p.shown,d=p.target-p.shown;
    if(d!==0&&!p.done){const step=Math.max(Math.abs(d)*dt*2.2,.03*dt);p.shown+=Math.sign(d)*Math.min(Math.abs(d),step)}
    p.speed=(p.shown-before)/Math.max(dt,.001);
    if(state==='run'&&p.shown>=.9995&&!p.done){p.shown=1;p.done=true;finished++;p.speed=0;finish()}
  }
  gates.forEach(g=>{if(!g.passed&&p.shown>=g.k/STEPS-.002){g.passed=true;if(!g.last)g.mat.color.set(0xb8f34a)}});
  placeCars(dt);
  const kmh=Math.round(Math.max(0,p.speed)*RACE_LEN*3.6);
  rank=1+racers.filter((r,i)=>i>0&&r.shown>p.shown).length;
  hudPos.textContent=['1st','2nd','3rd'][rank-1];hudSpeed.textContent=kmh+' km/h';hudGate.textContent='Gate '+Math.min(STEPS,Math.floor(p.shown*STEPS+.002))+'/'+STEPS;
  const t=camTargets(),k=1-Math.exp(-dt*6);
  camPos.lerp(t.pos,k);camLook.lerp(t.look,k);camera.position.copy(camPos);camera.lookAt(camLook);
  const fovT=58+Math.min(26,Math.max(0,p.speed*RACE_LEN-10))*.5;camera.fov+=(fovT-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();
}
function resize(){
  const w=canvas.clientWidth||canvas.parentElement.clientWidth||640,h=canvas.clientHeight||Math.round(w*9/16);
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
function loop(ts){
  const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
  update(dt);renderer.render(scene,camera);requestAnimationFrame(loop);
}

/* ---------- input ---------- */
typeIn.addEventListener('input',()=>{
  if(state!=='run'||mode!=='word')return;
  const v=typeIn.value.trim().toLowerCase();
  if(v===q.ans){right();if(state==='run')nextQ()}else typeIn.className=q.ans.indexOf(v)===0?'':'bad';
});
window.addEventListener('keydown',e=>{
  if(mode==='word'||state!=='run')return;
  const i=['1','2','3'].indexOf(e.key);if(i>=0&&q&&q.opts[i]!==undefined)pickAnswer(q.opts[i]);
});
startBtn.addEventListener('click',start);
levelSel.addEventListener('change',()=>{state='idle';resetRace();opts.innerHTML='';typeBox.hidden=true;hud.hidden=true;countEl.hidden=true;qEl.textContent='Press Start Race to begin.';msg.textContent='';startBtn.textContent='Start Race';startBtn.disabled=false;showBest()});
window.addEventListener('resize',resize);

/* ---------- go ---------- */
canvas.hidden=false;resize();resetRace();showBest();
window.__race3d={racers:racers,get state(){return state}};   // handy for testing
requestAnimationFrame(loop);
