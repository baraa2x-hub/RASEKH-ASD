/* My Rasekh loader: Newton's Cradle from ldrs by Griffin Johnston (uiball.com/ldrs), MIT License.
   Pure CSS, so it stays smooth. Inf.html(size) returns the markup. */
(function(){
  var css='.inf{display:flex;align-items:center;justify-content:center;padding:8px}'+
  '.nc{--uib-size:280px;--uib-color:#A78BFA;--uib-speed:1.4s;position:relative;display:flex;align-items:center;justify-content:center;width:calc(var(--uib-size)*.51);height:calc(var(--uib-size)*.51)}'+
  '.nc i{position:relative;display:flex;flex-shrink:0;align-items:center;height:100%;width:25%;transform-origin:center top}'+
  '.nc i::after{content:"";display:block;width:100%;height:25%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#DDD6FE,var(--uib-color) 55%,#7C3AED);box-shadow:0 0 18px rgba(139,92,246,.45)}'+
  '.nc i:first-child{animation:ncs var(--uib-speed) linear infinite}'+
  '.nc i:last-child{animation:ncs2 var(--uib-speed) linear infinite}'+
  '@keyframes ncs{0%{transform:rotate(0);animation-timing-function:ease-out}25%{transform:rotate(70deg);animation-timing-function:ease-in}50%{transform:rotate(0);animation-timing-function:linear}}'+
  '@keyframes ncs2{0%{transform:rotate(0);animation-timing-function:linear}50%{transform:rotate(0);animation-timing-function:ease-out}75%{transform:rotate(-70deg);animation-timing-function:ease-in}}';
  var s=document.createElement('style');s.textContent=css;(document.head||document.documentElement).appendChild(s);
  function html(size,label){size=size||280;var d=-(Date.now()%1400);/* in step with the add-in's loader */
    return '<div class="inf" role="status" aria-label="'+(label||'Loading')+'"><div class="nc" style="--uib-size:'+size+'px">'+[0,0,0,0].map(function(){return '<i style="animation-delay:'+d+'ms"></i>';}).join('')+'</div></div>';}
  window.Inf={html:html};
})();
