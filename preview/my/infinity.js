/* Rasekh InfinityLoader: circle <-> infinity morph, 5 s loop.
   Same shapes and easing as the add-in (StructuraTools/UI/InfinityLoader.cs). */
(function(){
  var P=function(d){return d.match(/-?[0-9.]+/g).map(Number);};
  var A="M 12 8 C 14.21 8 16 9.79 16 12 C 16 14.21 14.21 16 12 16 C 9.79 16 8 14.21 8 12 C 8 9.79 9.79 8 12 8 Z";
  var KA=P(A),KI=P("M 12 12 C 14 8.5 19 8.5 19 12 C 19 15.5 14 15.5 12 12 C 10 8.5 5 8.5 5 12 C 5 15.5 10 15.5 12 12 Z"),KB=P("M 12 16 C 14.21 16 16 14.21 16 12 C 16 9.79 14.21 8 12 8 C 9.79 8 8 9.79 8 12 C 8 14.21 9.79 16 12 16 Z");
  var SEQ=[KA,KI,KB,KI,KA];
  function bz(x){var t=x;for(var i=0;i<8;i++){var cx=3*.42*t*(1-t)*(1-t)+3*.58*t*t*(1-t)+t*t*t-x;var dx=3*.42*(1-t)*(1-t)+6*(.58-.42)*t*(1-t)+3*(1-.58)*t*t;if(Math.abs(dx)<1e-6)break;t-=cx/dx;t=Math.min(1,Math.max(0,t));}return 3*t*t*(1-t)+t*t*t;}
  function d(f){f=f-Math.floor(f);var q=Math.min(3,Math.floor(f*4)),u=bz(f*4-q),a=SEQ[q],b=SEQ[q+1];var n=a.map(function(v,i){return (v+(b[i]-v)*u).toFixed(3);});var s="M "+n[0]+" "+n[1];for(var k=0;k<4;k++)s+=" C "+n.slice(2+k*6,8+k*6).join(" ");return s+" Z";}
  var N=0;
  function html(size,label){var g='ilg'+(++N),f='ilf'+N;size=size||96;
    return '<div class="inf" role="status" aria-label="'+(label||'Loading')+'"><svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" style="overflow:visible" aria-hidden="true"><defs><linearGradient id="'+g+'" gradientUnits="userSpaceOnUse" x1="5" y1="8" x2="19" y2="16"><stop offset="0" stop-color="#C4B5FD"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient><filter id="'+f+'" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".8"/></filter></defs><path class="ilp" d="'+A+'" stroke="url(#'+g+')" stroke-width="9" vector-effect="non-scaling-stroke" opacity=".7" filter="url(#'+f+')" stroke-linecap="round" stroke-linejoin="round"/><path class="ilp" d="'+A+'" stroke="url(#'+g+')" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';}
  var t0=performance.now();
  function tick(now){var ps=document.querySelectorAll('.inf .ilp');if(ps.length){var s=d((now-t0)/5000);for(var i=0;i<ps.length;i++)ps[i].setAttribute('d',s);}requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
  window.Inf={html:html};
})();
