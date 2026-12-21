/* Shared helpers for every AstroMath game: sound, saved scores, random utilities */
window.AM=(function(){
  let ac=null;
  function tone(f,d,type,vol,slide){
    try{
      ac=ac||new (window.AudioContext||window.webkitAudioContext)();
      const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
      o.type=type||'sine';o.frequency.setValueAtTime(f,t);
      if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
      g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
      o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);
    }catch(e){}
  }
  const sfx={
    flip:()=>tone(440,.07,'triangle',.08),
    good:()=>{tone(660,.12,'sine',.12);setTimeout(()=>tone(880,.15,'sine',.12),100)},
    bad:()=>tone(180,.25,'triangle',.12,110),
    win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.2,'sine',.14),i*110))
  };
  function getBest(k){try{return +localStorage.getItem(k)||0}catch(e){return 0}}
  function setBest(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function rand(a,b){return a+Math.floor(Math.random()*(b-a+1))}
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  return{tone,sfx,getBest,setBest,shuffle,rand,pick};
})();
