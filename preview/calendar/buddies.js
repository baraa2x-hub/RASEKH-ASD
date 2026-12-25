/* My Rasekh buddies: 10 flat cartoon structural elements. Eyes follow the mouse and blink. */
(function(){
  function C(x,y,r){return 'M'+(x-r)+' '+y+' a'+r+' '+r+' 0 1 0 '+(2*r)+' 0 a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0 ';}
  var K={
    beam:{label:'Beam',body:'M12 32 h76 a8 8 0 0 1 8 8 v24 a8 8 0 0 1 -8 8 h-76 a8 8 0 0 1 -8 -8 v-24 a8 8 0 0 1 8 -8z',bf:'#8B5CF6',top:'',tf:'none',detail:'M14 40 v2 M86 40 v2',dots:C(18,64,3)+C(30,64,3)+C(70,64,3)+C(82,64,3),e:[38,62,46],m:57,ch:[26,74,55]},
    column:{label:'Column',body:'M30 8 h40 a6 6 0 0 1 6 6 v72 a6 6 0 0 1 -6 6 h-40 a6 6 0 0 1 -6 -6 v-72 a6 6 0 0 1 6 -6z',bf:'#A78BFA',top:'',tf:'none',detail:'M34 70 h32 M34 78 h32 M34 86 h32',dots:C(33,16,3)+C(67,16,3)+C(33,62,3)+C(67,62,3),e:[41,59,36],m:47,ch:[34,66,44]},
    stirrup:{label:'Stirrup',body:'M24 16 h52 a10 10 0 0 1 10 10 v52 a10 10 0 0 1 -10 10 h-52 a10 10 0 0 1 -10 -10 v-52 a10 10 0 0 1 10 -10z M30 28 v44 a2 2 0 0 0 2 2 h36 a2 2 0 0 0 2 -2 v-44 a2 2 0 0 0 -2 -2 h-36 a2 2 0 0 0 -2 2z',bf:'#C4B5FD',top:'M70 18 l12 -10 l5 5 l-10 11z',tf:'#A78BFA',detail:'',dots:C(30,28,3.2)+C(70,28,3.2)+C(30,72,3.2)+C(70,72,3.2),e:[42,58,46],m:57,ch:[36,64,54]},
    rebar:{label:'Rebar',body:'M38 6 h24 a4 4 0 0 1 4 4 v80 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-80 a4 4 0 0 1 4 -4z',bf:'#9B87F5',top:'',tf:'none',detail:'M36 14 l28 6 M36 58 l28 6 M36 70 l28 6 M36 82 l28 6',dots:'',e:[44,56,34],m:44,ch:[39,61,41],small:true},
    footing:{label:'Footing',body:'M34 22 h32 v36 h-32z M8 56 h84 a4 4 0 0 1 4 4 v24 a4 4 0 0 1 -4 4 h-84 a4 4 0 0 1 -4 -4 v-24 a4 4 0 0 1 4 -4z',bf:'#7C3AED',top:'',tf:'none',detail:'M40 26 v28 M60 26 v28',dots:C(14,82,2.6)+C(24,82,2.6)+C(76,82,2.6)+C(86,82,2.6),e:[38,62,68],m:78,ch:[26,74,76]},
    slab:{label:'Slab',body:'M6 46 h66 v26 h-66z',bf:'#8B5CF6',top:'M6 46 L28 30 H94 L72 46 Z M72 46 L94 30 V56 L72 72Z',tf:'#C4B5FD',detail:'M20 38 h56 M14 42 h56',dots:'',e:[28,50,57],m:66,ch:[20,58,64]},
    ibeam:{label:'I-beam',body:'M14 12 h72 v14 h-22 v48 h22 v14 h-72 v-14 h22 v-48 h-22z',bf:'#B8A9F7',top:'',tf:'none',detail:'M20 19 h60 M20 81 h60',dots:'',e:[44,56,44],m:56,ch:[39,61,52],small:true},
    mixer:{label:'Mixer',body:'M18 42 Q50 16 82 42 L76 74 Q50 88 24 74 Z',bf:'#8B5CF6',top:'M44 22 h12 l4 -10 h-20z',tf:'#C4B5FD',detail:'M26 52 Q50 40 76 54 M24 64 Q50 54 78 66',dots:C(30,90,4)+C(70,90,4),e:[40,60,52],m:62,ch:[30,70,60]},
    helmet:{label:'Helmet',body:'M14 66 Q14 20 50 20 Q86 20 86 66 Z',bf:'#F5B544',top:'M6 64 h88 a3 3 0 0 1 3 3 v6 a3 3 0 0 1 -3 3 h-88 a3 3 0 0 1 -3 -3 v-6 a3 3 0 0 1 3 -3z M44 20 h12 v44 h-12z',tf:'#8B5CF6',detail:'',dots:'',e:[32,68,46],m:56,ch:[24,76,54]},
    cube:{label:'Test cube',body:'M16 34 L50 52 V90 L16 72Z M50 52 L84 34 V72 L50 90Z',bf:'#9A8FC2',top:'M50 16 L84 34 L50 52 L16 34Z',tf:'#D9D2F7',detail:'M50 52 V90 M40 30 l4 -2 M58 28 l4 2',dots:C(24,80,1.6)+C(78,78,1.6)+C(66,84,1.4),e:[40,60,62],m:73,ch:[30,70,70]}
  };
  var ORDER=['beam','column','stirrup','rebar','footing','slab','ibeam','mixer','helmet','cube'];

  /* Returns SVG markup. Pupils carry data so the tracker can move them. */
  function svg(kind,size,still){
    var k=K[kind]||K.beam, er=k.small?4.6:6, mx=(k.e[0]+k.e[1])/2, pr=er*0.5;
    var s='<svg class="buddy'+(still?'':' live')+'" data-r="'+er+'" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" role="img" aria-label="'+k.label+' buddy">'+
      '<path d="'+k.body+'" fill="'+k.bf+'" fill-rule="evenodd"/>'+
      (k.top?'<path d="'+k.top+'" fill="'+k.tf+'"/>':'')+
      (k.detail?'<path d="'+k.detail+'" fill="none" stroke="rgba(20,14,40,.28)" stroke-width="2.2" stroke-linecap="round"/>':'')+
      (k.dots?'<path d="'+k.dots+'" fill="#F5B544"/>':'')+
      '<path d="'+C(k.ch[0],k.ch[2],3.4)+C(k.ch[1],k.ch[2],3.4)+'" fill="rgba(244,114,182,.55)"/>'+
      '<g class="eyes">'+
      '<ellipse cx="'+k.e[0]+'" cy="'+k.e[2]+'" rx="'+er+'" ry="'+er+'" fill="#fff"/>'+
      '<ellipse cx="'+k.e[1]+'" cy="'+k.e[2]+'" rx="'+er+'" ry="'+er+'" fill="#fff"/>'+
      '<g class="pupils"><ellipse cx="'+k.e[0]+'" cy="'+k.e[2]+'" rx="'+pr+'" ry="'+pr+'" fill="#15121F"/>'+
      '<ellipse cx="'+k.e[1]+'" cy="'+k.e[2]+'" rx="'+pr+'" ry="'+pr+'" fill="#15121F"/></g></g>'+
      '<path d="M'+(mx-5)+' '+k.m+' q5 5 10 0" fill="none" stroke="#15121F" stroke-width="2.6" stroke-linecap="round"/>'+
      '</svg>';
    return s;
  }

  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var last=null, raf=0;
  function track(){
    raf=0; if(!last) return;
    var list=document.querySelectorAll('svg.buddy.live');
    for(var i=0;i<list.length;i++){
      var el=list[i], r=el.getBoundingClientRect(); if(!r.width) continue;
      var dx=last[0]-(r.left+r.width/2), dy=last[1]-(r.top+r.height/2);
      var d=Math.sqrt(dx*dx+dy*dy)||1, k=Math.min(1,d/220), er=+el.getAttribute('data-r')*0.45;
      var p=el.querySelector('.pupils'); if(p) p.setAttribute('transform','translate('+(dx/d*k*er).toFixed(2)+' '+(dy/d*k*er).toFixed(2)+')');
    }
  }
  document.addEventListener('mousemove',function(e){last=[e.clientX,e.clientY]; if(!raf) raf=requestAnimationFrame(track);});
  function blink(){
    if(!reduce){
      var list=document.querySelectorAll('svg.buddy.live .eyes');
      for(var i=0;i<list.length;i++){ (function(g){
        var cy=g.querySelector('ellipse').getAttribute('cy');
        g.setAttribute('transform','translate(0 '+cy+') scale(1 .12) translate(0 '+(-cy)+')');
        setTimeout(function(){g.removeAttribute('transform');},140);
      })(list[i]); }
    }
    setTimeout(blink,2200+Math.random()*3200);
  }
  setTimeout(blink,1800);

  window.Buddy={svg:svg,kinds:ORDER,label:function(k){return (K[k]||K.beam).label;},has:function(k){return !!K[k];},refresh:track};
})();
