/* Loads the 3D race when the device supports WebGL, otherwise the lighter 2D race. */
(function(){
  function fallback(){
    var t=document.getElementById('track'),v=document.getElementById('view3d'),h=document.getElementById('hud');
    if(v)v.hidden=true;if(h)h.hidden=true;if(t)t.hidden=false;
    var s=document.createElement('script');s.src='js/race.js';document.body.appendChild(s);
  }
  var ok=false;
  try{var c=document.createElement('canvas');ok=!!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){}
  if(!ok){fallback();return}
  import('./race3d.js').catch(function(e){if(window.console)console.warn('3D race unavailable, using 2D',e);fallback()});
})();
