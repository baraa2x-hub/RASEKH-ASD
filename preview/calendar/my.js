/* My Rasekh: account page for Rasekh Pro users.
   Talks to the Rasekh Apps Script server. Plain JS, no build step.
   URL: ?pc=<ticket from the add-in>  &v=<installed version>  #home|calendar|notifications|whatsnew|plan|cards|profile
   ?first=new|wait  this PC is not activated yet: the page asks "free month or Pro" and the add-in does the activation
   (messages "activate", docs/my-rasekh-api.md). &g=<masked Gmail> &k=trial go with first=wait (a code is on its way).
   ?demo=1 shows sample data without the server. */
(function(){
'use strict';
var API='https://script.google.com/macros/s/AKfycbxT48Q2pCvqdwzqHpzPIahhcU1mj_1kdkil74G32Vmr1r8j5E7aOOgkM_xurkUK_2nD/exec';
var KEY='myrasekh.session';
var ASSET='https://rasekh.local/';
var TONES=['#5f3f32','#1b311c','#2e0144','#044142','#814f1c'];
var VIEWS=['home','calendar','notifications','whatsnew','plan','cards','profile'];
var qs=new URLSearchParams(location.search);
var DEMO=qs.get('demo')==='1';
var PC=qs.get('pc')||'';
var INSTALLED=(qs.get('v')||'').replace(/[^0-9.]/g,'');
var FIRST=qs.get('first')||'',WAITG=(qs.get('g')||'').slice(0,80),WAITK=qs.get('k')==='trial'?'trial':'pro';
var WV=window.chrome&&window.chrome.webview;
if(WV) document.documentElement.classList.add('inapp');
if(PC||FIRST) history.replaceState(null,'',location.pathname+(DEMO?'?demo=1':'')+(INSTALLED?(DEMO?'&':'?')+'v='+INSTALLED:'')+location.hash);

var app=document.getElementById('app');
var S={session:null,data:null,view:'home',versions:null,allVersions:false,rate:null,cards:null,upd:null};
function store(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}
function load(k){try{return localStorage.getItem(k);}catch(e){return null;}}

/* ---------- helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function safeUrl(u){u=String(u||'').trim();return /^https:\/\//i.test(u)?u:'';}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function pd(s){if(!s)return null;var d=new Date(/^\d{4}-\d\d-\d\d$/.test(s)?s+'T00:00:00':s);return isNaN(d)?null:d;}
function fdate(s){var d=pd(s);return d?(('0'+d.getDate()).slice(-2)+' '+MON[d.getMonth()]+' '+d.getFullYear()):'';}
function ago(s){var d=pd(s);if(!d)return '';var m=(Date.now()-d)/6e4;if(m<1440&&/T00:00:00$/.test(s))return 'Today'; /* a calendar note has a day, no hour */if(m<60)return Math.max(1,Math.round(m))+' min ago';var h=m/60;if(h<24)return Math.round(h)+(Math.round(h)===1?' hour ago':' hours ago');var dd=Math.floor(h/24);if(dd===1)return 'Yesterday';if(dd<7)return dd+' days ago';if(dd<14)return 'Last week';return fdate(s);}
function first(n){return String(n||'').trim().split(/\s+/)[0]||'there';}
function toast(msg,err){var t=document.createElement('div');t.className='toast'+(err?' err':'');t.setAttribute('role','status');t.textContent=msg;document.body.appendChild(t);setTimeout(function(){t.remove();},err?5200:3000);}
var ICON={
 calendar:'M5 5h14a1.5 1.5 0 0 1 1.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V6.5A1.5 1.5 0 0 1 5 5z M3.5 10h17 M8 3v4 M16 3v4 M8 14h.01 M12 14h.01 M16 14h.01 M8 17h.01 M12 17h.01',
 home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 notifications:'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0',
 whatsnew:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
 plan:'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z M9 8h6 M9 12h6',
 cards:'M7 3h11a2 2 0 0 1 2 2v12 M4 7h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z',
 profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
 msg:'M4 5h16v11H8l-4 4z', x:'M6 6l12 12M18 6 6 18'
};
var LABEL={home:'Home',calendar:'Calendar',notifications:'Notifications',whatsnew:"What's New",plan:'My plan',cards:'My cards',profile:'Profile'};
function ico(d,sw){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(sw||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';}
var TINTS=[['rgba(139,92,246,.18)','#C4B5FD'],['rgba(245,181,68,.16)','#F5C46E'],['rgba(52,211,153,.14)','#6EE7B7'],['rgba(244,114,182,.14)','#F9A8D4']];

/* ---------- server ---------- */
function api(action,body){
  if(DEMO) return Demo.call(action,body||{});
  var b=Object.assign({action:action},body||{});
  return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(b),redirect:'follow'})
    .then(function(r){return r.json();})
    .catch(function(){return {ok:false,error:'No connection to the Rasekh server. Check your internet and try again.',offline:true};});
}
function post(msg){try{if(WV)WV.postMessage(msg);}catch(e){}}
/* the add-in adds due calendar reminders itself, so this is the number without them */
function news(){var d=S.data;return (d.newsUnread==null?d.unread:d.newsUnread)||0;}
function badge(){var d=S.data;if(!d)return;post({type:'badge',unread:news(),avatar:d.user.avatar||'beam',name:d.user.name||''});}

/* ---------- boot ---------- */
function boot(){
  S.session=load(KEY);
  var h=location.hash.replace('#','');if(h==='updates')h='whatsnew';if(VIEWS.indexOf(h)>=0)S.view=h;
  if(FIRST&&(WV||DEMO)){if(FIRST==='wait'&&WAITG){SI.kind=WAITK;SI.masked=WAITG;signIn('','code');}else start();return;}
  if(!S.session){signIn();return;}
  app.innerHTML='<div class="center">'+(window.Inf?Inf.html(280):'<div class="spin" role="status" aria-label="Loading"></div>')+'</div>';
  var p=PC?api('meAttach',{session:S.session,pc:PC}):Promise.resolve({ok:true});
  p.then(function(r){
    if(!r.ok&&!r.offline){
      if(r.code==='signin'||/different Gmail/i.test(r.error||'')){api('meLogout',{session:S.session});store(KEY,null);S.session=null;signIn(r.code==='signin'?'':r.error);return null;}
      toast(r.error,true);
    }
    return refresh(true);
  });
}
function refresh(first){
  return api('meData',{session:S.session}).then(function(r){
    if(!r||!r.ok){
      if(r&&r.offline){offline(r.error);return;}
      if(r&&r.code&&r.code!=='signin'){offline(r.error);return;}
      store(KEY,null);S.session=null;signIn(r&&r.code==='signin'?'':(r&&r.error));return;
    }
    S.data=r; calSync(); badge();
    if(first&&r.plan.id==='trial1m'&&r.plan.status==='expired'&&S.view==='home'){SI.name=r.user.name;SI.email=r.user.gmail;signIn('','plans',true);return;}
    if(first&&!r.user.avatar){pickFirst();return;}
    render();
  });
}
function offline(msg){
  app.innerHTML='<div class="center"><div id="plug" class="plug" role="img" aria-label="A wall socket, and a plug lying on the floor at the end of its cord"></div><h1 class="disp" style="font-size:26px">You\'re offline</h1><p style="color:var(--ink3);max-width:380px">My Rasekh needs the internet. Plug back in and try again.</p><button class="btn" data-act="retry">Try again</button></div>';
  var go=function(){try{window.HairlinePlug(document.getElementById('plug'),{play:!matchMedia('(prefers-reduced-motion: reduce)').matches});}catch(e){}};
  if(window.HairlinePlug)go();else{var sc=document.createElement('script');sc.src='vendor/hairline-plug.js';sc.onload=go;document.head.appendChild(sc);}
}

/* ---------- sign in ---------- */
var SI={step:'email',kind:'',name:'',email:'',code:'',left:0,timer:0,masked:''};
/* a PC that is not activated yet: first question = free month or Pro */
function start(){SI.kind='';SI.masked='';signIn('','choose');}
function signIn(msg,step,ended){
  SI.step=step||'email';SI.code='';SI.ended=!!ended;SI.used=false;
  app.innerHTML='<main class="si"><canvas id="smoke" aria-hidden="true"></canvas><div class="veil" aria-hidden="true"></div>'+
    '<section class="si-card" aria-labelledby="sih"><div class="si-head"><span class="brand"><img src="../../rasekh-favicon.svg" alt="">My Rasekh</span></div>'+
    '<div id="sib"></div><ol class="steps" id="sist" aria-label="Sign-in steps"></ol></section></main>';
  smoke(document.getElementById('smoke'));
  siRender(msg);
}
function siSteps(){
  var fresh=SI.step==='choose'||SI.kind,order=(fresh?['choose']:[]).concat(['email','code','in','pick']),idx=order.indexOf(SI.step),el=document.getElementById('sist');
  el.hidden=idx<0;
  el.innerHTML=(fresh?['Start']:[]).concat(['Gmail','Code',"You're in",'Buddy']).map(function(l,i){
    return '<li class="'+(i===idx?'on':(i<idx?'done':''))+'"'+(i===idx?' aria-current="step"':'')+'><span>'+(i<idx?'✓':(i+1))+'</span>'+l+'</li>';}).join('');
}
function siRender(msg){
  var b=document.getElementById('sib');if(!b)return;siSteps();
  if(SI.step==='choose'){
    b.innerHTML='<div class="si-body"><h1 id="sih">Welcome to Rasekh</h1><p class="sub" style="margin-bottom:20px">How do you want to start?</p>'+
      '<button class="chs" data-act="siKind" data-k="trial"><span class="ci">'+ico('M20 12v9H4v-9 M2 7h20v5H2z M12 21V7 M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7z M12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z')+'</span><span><b>Free trial · 1 month</b><small>Every Pro tool for 30 days. No payment, it stops by itself.</small></span><span class="arr" aria-hidden="true">→</span></button>'+
      '<button class="chs" data-act="siKind" data-k="pro"><span class="ci">'+ico('M7 12a4 4 0 1 0 0 .01 M11 12h10 M18 12v3.5 M21 12v2.5')+'</span><span><b>I bought Pro</b><small>Activate the plan you paid for on this PC.</small></span><span class="arr" aria-hidden="true">→</span></button>'+
      '<p class="note">Want to buy Pro? <button class="lnk" data-act="siPlans">See the plans</button></p></div>';
  } else if(SI.step==='email'&&SI.kind){
    var tr=SI.kind==='trial';
    b.innerHTML='<form class="si-body" id="fmail" novalidate><button type="button" class="lnk" data-act="siStart" style="margin:-6px 0 8px">← Back</button><h1 id="sih">'+(tr?'Start your free month':'Activate your Pro')+'</h1>'+
      '<p class="sub">'+(tr?'We email you a code right away. Your 30 days start when you type it.':'Use the Gmail you paid with. We email you a code to activate this PC.')+'</p>'+
      '<div class="fl" style="margin-bottom:26px"><input id="nm" autocomplete="name" maxlength="60" placeholder=" " value="'+esc(SI.name)+'"><label for="nm">Your name</label></div>'+
      '<div class="fl"><input id="gm" type="email" inputmode="email" autocomplete="email" placeholder=" " value="'+esc(SI.email)+'" required><label for="gm">Gmail address</label></div>'+
      '<p class="err" id="merr" role="alert">'+esc(msg||'')+'</p>'+
      (SI.used?'<button class="btn wide" type="button" style="margin-top:8px" data-act="siPlans">Get Pro <span class="arr" aria-hidden="true">→</span></button><button class="ghost" type="submit" id="msend" style="width:100%;margin-top:10px">Try another Gmail</button>'
       :'<button class="btn wide" type="submit" id="msend" style="margin-top:8px">'+'Send my code '+'<span class="arr" aria-hidden="true">→</span></button>')+
      '<p class="note">'+(tr?'One free month for each Gmail and each PC.':'<button type="button" class="lnk" data-act="siKey">I have a license key</button>')+'</p></form>';
    document.getElementById('fmail').addEventListener('submit',sendCode);
  } else if(SI.step==='plans'){
    var en=SI.ended;
    b.innerHTML='<div class="si-body">'+(en?'<div class="lockd" aria-hidden="true">'+ico('M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3')+'</div>':'<button type="button" class="lnk" data-act="siStart" style="margin:-6px 0 8px">← Back</button>')+
      '<h1 id="sih"'+(en?' style="text-align:center;font-size:27px"':'')+'>'+(en?'Your free month has ended':'Get Rasekh Pro')+'</h1><p class="sub" style="margin-bottom:18px'+(en?';text-align:center':'')+'">'+(en?'Your drawings and settings are safe. Pick a plan and go on from where you stopped.':'Pick a plan and pay with InstaPay.')+'</p>'+
      '<div style="display:grid;gap:10px">'+PLANS.map(function(x){return '<button class="plan" data-act="pickPlan" data-plan="'+x.id+'" aria-pressed="'+(pick===x.id)+'"><span>'+x.label+'</span><span><b>$'+x.usd+'</b><small class="egp" data-plan="'+x.id+'"></small></span></button>';}).join('')+'</div>'+
      '<button class="btn wide" style="margin-top:16px" data-act="order">Get Pro <span class="arr" aria-hidden="true">→</span></button>'+
      '<p class="note">'+(en?'This PC opens by itself once your payment is checked. <button class="lnk" data-act="siKind" data-k="pro">I have a code</button> · <button class="lnk" data-act="siHome">Open My Rasekh</button>':'After we check the payment we email you. Then choose "I bought Pro" here.')+'</p></div>';
    loadRate();
  } else if(SI.step==='email'){
    b.innerHTML='<form class="si-body" id="fmail" novalidate><h1 id="sih">Welcome back</h1>'+
      '<p class="sub">Sign in with the Gmail you used to activate Rasekh. We email you a code, no password needed.</p>'+
      '<div class="fl"><input id="gm" type="email" inputmode="email" autocomplete="email" placeholder=" " value="'+esc(SI.email)+'" required><label for="gm">Gmail address</label></div>'+
      '<p class="err" id="merr" role="alert">'+esc(msg||'')+'</p>'+
      '<button class="btn wide" type="submit" id="msend">Send my code <span class="arr" aria-hidden="true">→</span></button>'+
      '<div class="or"><span></span>NOT PRO YET?<span></span></div>'+
      '<div class="row"><a class="ghost" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="../../#pricing" target="_blank" rel="noopener">Get Pro</a></div>'+
      (PC?'':'<p class="note">Open My Rasekh from your name in the ASD ribbon to collect cards.</p>')+
      '</form>';
    var f=document.getElementById('fmail');f.addEventListener('submit',sendCode);
    setTimeout(function(){var g=document.getElementById('gm');if(g&&!SI.email)g.focus();},50);
  } else if(SI.step==='code'){
    b.innerHTML='<div class="si-body">'+envelope()+
      '<h1 id="sih" style="margin-top:6px;text-align:center;font-size:28px">Check your Gmail</h1>'+
      '<p style="margin-top:4px;text-align:center;font-size:13px;color:var(--ink3)">'+(SI.kind==='pro'?'Your code will be sent to':'We sent your code to')+'</p>'+
      '<p style="margin:2px 0 18px;text-align:center;font-weight:600;overflow-wrap:anywhere">'+esc(SI.masked||SI.email)+(SI.kind==='pro'?'<br><span class="wpill">Arrives once your plan is approved</span>':'')+'</p>'+
      '<label for="cd" style="display:block;font-size:12px;color:var(--ink3);margin-bottom:8px">'+(SI.kind?'Your code':'Sign-in code')+'</label>'+
      '<input id="cd" class="code" value="'+esc(SI.code)+'" placeholder="STR-XXXX-XXXX" autocomplete="one-time-code" spellcheck="false" autocapitalize="characters" maxlength="13">'+
      '<p class="err" id="cerr" role="alert" style="text-align:center;color:var(--mute)">Not there? Check Spam and press "Not spam".</p>'+
      '<button class="btn wide" style="margin-top:4px;height:48px" id="cgo">'+(SI.kind==='trial'?'Start my 30 days':SI.kind?'Activate':'Sign in')+' <span class="arr" aria-hidden="true">→</span></button>'+
      '<div class="links"><button type="button" data-act="siBack">Change Gmail</button><button type="button" class="rs" id="rs" data-act="resend"></button></div></div>';
    var cd=document.getElementById('cd');
    cd.addEventListener('input',function(){var v=fmtCode(cd.value);cd.value=v;SI.code=v;cd.classList.remove('bad');cd.classList.toggle('ok',v.length===13);if(v.length===13)verify();});
    cd.addEventListener('keydown',function(e){if(e.key==='Enter')verify();});
    document.getElementById('cgo').addEventListener('click',verify);
    resendTick();setTimeout(function(){cd.focus();},60);
  } else if(SI.step==='in'){
    var d=S.data,pl=d&&d.plan;
    b.innerHTML='<div class="si-body" style="min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">'+
      '<div class="check" aria-hidden="true"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>'+
      '<h1 id="sih" style="margin:24px 0 6px">You\'re in</h1><p style="color:var(--ink3)">'+(SI.kind==='trial'?'Welcome, '+esc(first(d&&d.user.name))+'. Every Pro tool is open'+(pl?' until '+esc(fdate(pl.expiry)):'')+'.':(SI.kind?'Welcome, ':'Welcome back, ')+esc(first(d&&d.user.name))+'.'+(pl?' '+planLine(pl):''))+'</p>'+
      '<button class="btn" style="margin-top:26px;height:48px" data-act="siNext">'+(d&&d.user.avatar?'Open My Rasekh':'Pick your buddy')+' <span class="arr" aria-hidden="true">→</span></button></div>';
  } else if(SI.step==='pick'){
    b.innerHTML='<div class="si-body"><h1 id="sih" style="font-size:26px">Pick your buddy</h1>'+
      '<p style="margin:6px 0 14px;font-size:13px;color:var(--ink3)">It shows on your page and next to your name in the ASD ribbon. You can change it later.</p>'+
      '<div class="bgrid" role="group" aria-label="Buddies">'+Buddy.kinds.map(function(k){return '<button class="bpick" data-act="siBuddy" data-k="'+k+'" aria-pressed="'+(SI.buddy===k)+'" aria-label="'+Buddy.label(k)+'">'+Buddy.svg(k,56)+'</button>';}).join('')+'</div>'+
      '<button class="btn wide" data-act="siDone"'+(SI.buddy?'':' disabled')+'>Open My Rasekh <span class="arr" aria-hidden="true">→</span></button></div>';
  }
}
function planLine(p){if(p.forever)return 'Your Pro plan never expires.';if(p.status==='expired')return 'Your plan has ended. Renew it from My plan.';return 'Your plan has '+p.daysLeft+' days left.';}
function envelope(){
  return '<div class="env" aria-hidden="true"><div style="position:absolute;left:8px;top:28px;width:72px;height:48px;border-radius:8px;background:#2A2340;border:1px solid rgba(255,255,255,.12)"></div>'+
  '<div style="position:absolute;left:19px;top:24px;width:50px;height:50px;border-radius:6px;background:#F4F1FF;display:flex;flex-direction:column;align-items:center;gap:5px;padding-top:8px;transform:translateY(-10px);animation:paper .7s cubic-bezier(.22,1,.36,1)"><span style="width:20px;height:20px;border-radius:10px;background:linear-gradient(135deg,#34D399,#8B5CF6)"></span><span style="width:24px;height:2px;background:#C4B5FD"></span><span style="width:16px;height:2px;background:#DDD6FE"></span></div>'+
  '<svg viewBox="0 0 74 50" width="74" height="50" style="position:absolute;left:7px;top:27px"><path d="M1 2 37 26 73 2v39a8 8 0 0 1-8 8H9a8 8 0 0 1-8-8Z" fill="#332A4F"/><path d="m1 2 36 24L73 2M1 40l24-17m48 17L49 23" fill="none" stroke="rgba(255,255,255,.15)"/></svg>'+
  '<div style="position:absolute;left:8px;top:28px;width:72px;height:32px;transform-origin:top;background:rgba(139,92,246,.45);clip-path:polygon(0 0,100% 0,50% 100%);transform:rotateX(180deg);animation:flap .6s cubic-bezier(.22,1,.36,1)"></div></div>';
}
function fmtCode(v){var r=v.toUpperCase().replace(/[^A-Z0-9]/g,'');if(r.indexOf('STR')===0)r=r.slice(3);r=r.slice(0,8);if(!r.length)return '';var o='STR-'+r.slice(0,4);if(r.length>4)o+='-'+r.slice(4);return o;}
var GMAIL=/^[^\s@]+@(gmail|googlemail)\.com$/;
function sendCode(e){
  if(e)e.preventDefault();
  var g=document.getElementById('gm'),em=(g?g.value:SI.email).trim().toLowerCase(),err=document.getElementById('merr');
  if(SI.kind){var nm=document.getElementById('nm');SI.name=nm?nm.value.trim():SI.name;if(!SI.name){err.textContent='Type your name.';nm.focus();return;}
  }
  if(!GMAIL.test(em)){if(err)err.textContent='Type the Gmail address you used with Rasekh (name@gmail.com).';if(g)g.focus();return;}
  SI.email=em;var bt=document.getElementById('msend');if(bt){bt.disabled=true;bt.firstChild.textContent='Sending… ';}
  (SI.kind?activate({do:'request',kind:SI.kind==='trial'?'trial':'',name:SI.name,gmail:em}):api('meStart',{gmail:em,pc:PC||undefined})).then(function(r){
    if(!r.ok&&r.code==='used'){SI.used=true;siRender(r.error);return;}
    if(!r.ok){if(bt){bt.disabled=false;bt.firstChild.textContent='Send my code ';}if(err)err.textContent=r.error;return;}
    SI.masked=r.masked||em;SI.step='code';SI.code='';startResend();siRender();
  });
}
function startResend(){clearInterval(SI.timer);SI.left=30;SI.timer=setInterval(function(){SI.left--;if(SI.left<=0){SI.left=0;clearInterval(SI.timer);}resendTick();},1000);}
function resendTick(){var b=document.getElementById('rs');if(!b)return;b.disabled=SI.left>0;b.textContent=SI.left>0?'Resend in '+SI.left+'s':'Resend code';}
/* activation runs in the add-in: it knows this PC, checks the key and saves it. One question at a time, answered by its number. */
var ACT={n:0,wait:{}};
function activate(o){
  if(DEMO)return Demo.call('activate',o);
  return new Promise(function(res){
    var id=String(++ACT.n),t=setTimeout(function(){done({ok:false,error:'Rasekh did not answer. Check your internet and try again.'});},90000);
    function done(r){clearTimeout(t);delete ACT.wait[id];res(r);}
    ACT.wait[id]=done;post(Object.assign({type:'activate',id:id},o));
  });
}
function resend(){
  var m=document.getElementById('cerr');
  (SI.kind?activate({do:'resend'}):api('meStart',{gmail:SI.email,pc:PC||undefined})).then(function(r){
    if(!r.ok){m.style.color='var(--red)';m.textContent=r.error;return;}
    m.style.color='var(--mute)';m.textContent=SI.kind==='pro'&&!r.resent?'Asked again. The code comes once your plan is approved.':'New code sent. Check Spam too.';startResend();resendTick();});
}
var verifying=false;
function verify(){
  var cd=document.getElementById('cd'),m=document.getElementById('cerr');if(!cd||verifying)return;
  if(SI.code.length!==13){cd.classList.remove('bad');void cd.offsetWidth;cd.classList.add('bad');m.style.color='var(--red)';m.textContent='Type the full code: STR-XXXX-XXXX';return;}
  verifying=true;m.style.color='var(--mute)';m.textContent='Checking…';
  (SI.kind?activate({do:'redeem',code:SI.code}):api('meVerify',{gmail:SI.email,code:SI.code,pc:PC||undefined})).then(function(r){
    verifying=false;
    if(!r.ok){cd.classList.remove('ok','bad');void cd.offsetWidth;cd.classList.add('bad');m.style.color='var(--red)';m.textContent=r.error;cd.select();return;}
    clearInterval(SI.timer);FIRST='';
    if(!r.session){SI.kind='';signIn('Rasekh is activated on this PC. Sign in once to open your page.');return;}
    S.session=r.session;store(KEY,r.session);
    api('meData',{session:S.session}).then(function(d){if(d.ok){S.data=d;badge();}SI.step='in';siRender();});
  });
}
function pickFirst(){signIn();SI.step='pick';SI.buddy=null;siRender();}

/* WebGL smoke (port of the owner's shader), sign-in screen only */
function smoke(cv){
  if(!cv)return;var gl=cv.getContext('webgl');if(!gl)return;
  var VS='attribute vec4 a;void main(){gl_Position=a;}';
  var FS='precision mediump float;uniform vec2 R;uniform float T;uniform vec2 M;void main(){vec2 c=(2.0*gl_FragCoord.xy-R)/min(R.x,R.y);float t=T*0.5;vec2 m=2.0*(M/R)-1.0;vec2 d=c;for(float i=1.0;i<8.0;i++){d.x+=0.5/i*cos(i*2.0*d.y+t+m.x*3.1415);d.y+=0.5/i*cos(i*2.0*d.x+t+m.y*3.1415);}float w=abs(sin(d.x+d.y+t));float g=smoothstep(0.9,0.2,w);gl_FragColor=vec4(vec3(0.486,0.227,0.929)*g,1.0);}';
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;}
  var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  var uR=gl.getUniformLocation(p,'R'),uT=gl.getUniformLocation(p,'T'),uM=gl.getUniformLocation(p,'M');
  var t0=Date.now(),mouse=null,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,dpr=Math.min(window.devicePixelRatio||1,1.5);
  cv.parentNode.addEventListener('mousemove',function(e){var r=cv.getBoundingClientRect();mouse=[(e.clientX-r.left)*dpr,(r.height-(e.clientY-r.top))*dpr];});
  (function frame(){
    if(!document.body.contains(cv))return;
    var w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    gl.viewport(0,0,w,h);gl.uniform2f(uR,w,h);gl.uniform1f(uT,reduce?4:(Date.now()-t0)/1000);var m=mouse||[w/2,h/2];gl.uniform2f(uM,m[0],m[1]);gl.drawArrays(gl.TRIANGLES,0,6);
    if(!reduce)requestAnimationFrame(frame);
  })();
}

/* ---------- app shell ---------- */
function render(){
  var d=S.data;if(!d)return;
  var v=S.view;
  var html='<div class="app"><div class="dockbar"><nav class="dock" id="dock" aria-label="My Rasekh menu">'+
    VIEWS.map(function(id){return '<div class="dk'+(id===v?' on':'')+'" data-id="'+id+'"><button data-act="go" data-v="'+id+'" aria-label="'+LABEL[id]+'"'+(id===v?' aria-current="page"':'')+'>'+ico(ICON[id])+
      (id==='notifications'&&d.unread>0?'<span class="badge" aria-label="'+d.unread+' unread">'+d.unread+'</span>':'')+(id==='calendar'&&Calendar.todayHas()?'<span class="gdot cdot" aria-label="Something today"></span>':'')+(id==='whatsnew'&&updHas()?'<span class="gdot" aria-label="Update ready"></span>':'')+'</button><span class="tip" role="tooltip">'+LABEL[id]+'</span><span class="dot"></span></div>';}).join('')+
    '</nav><button class="dockx" data-act="close" aria-label="Close My Rasekh">'+ico(ICON.x,2)+'</button></div><div class="dockpad"></div><div class="wrap">';
  html+=(v==='home'?homeView():'<div class="narrow view'+(v==='whatsnew'||v==='calendar'?' wide':'')+'">'+(v==='notifications'?notifView():v==='whatsnew'?newView():v==='plan'?planView():v==='cards'?cardsView():v==='calendar'?Calendar.view():profileView())+'</div>');
  html+='</div></div>';
  app.innerHTML=html;
  dockMagnify();
  if(v==='plan')startPrint();
  if(v==='home')mountFeedback();
  if(v==='notifications')loadPics();
  if(v==='whatsnew'||v==='home')loadVersions();
  if(v==='cards')loadCards();
  if(v==='calendar')Calendar.mount();
  startCountdown();
  Buddy.refresh();
}
/* the number on the bell, without drawing the page again */
function dockBadge(){
  var b=document.querySelector('.dk[data-id="notifications"] button');if(!b)return;var o=b.querySelector('.badge'),n=S.data.unread;if(o)o.remove();
  if(n>0){o=document.createElement('span');o.className='badge';o.setAttribute('aria-label',n+' unread');o.textContent=n;b.appendChild(o);}
}
function go(v){wnClose();zoomClose();if(VIEWS.indexOf(v)<0)v='home';S.view=v;history.replaceState(null,'','#'+v);render();window.scrollTo(0,0);}
window.addEventListener('hashchange',function(){var h=location.hash.replace('#','');if(S.data&&VIEWS.indexOf(h)>=0&&h!==S.view){S.view=h;render();}});

/* magnifying dock (mouse x -> size), labels on the nearest item */
function dockMagnify(){
  var nav=document.getElementById('dock');if(!nav||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var items=[].slice.call(nav.querySelectorAll('.dk'));
  nav.addEventListener('mousemove',function(e){
    var best=-1,bd=1e9;
    items.forEach(function(it,i){var b=it.querySelector('button'),r=it.getBoundingClientRect(),c=r.left+r.width/2,dd=Math.abs(e.clientX-c),s=1+0.55*Math.max(0,1-dd/120),base=innerWidth<=640?40:44;b.style.width=b.style.height=Math.round(base*s)+'px';if(dd<bd){bd=dd;best=i;}});
    items.forEach(function(it,i){it.classList.toggle('tipon',i===best&&bd<30);});
  });
  nav.addEventListener('mouseleave',function(){items.forEach(function(it){var b=it.querySelector('button');b.style.width=b.style.height='';it.classList.remove('tipon');});});
}

/* ---------- home ---------- */
function homeView(){
  var d=S.data,u=d.user,p=d.plan||{},c=d.cards,h=new Date().getHours();
  var greet=h<5?'Good evening,':h<12?'Good morning,':h<18?'Good afternoon,':'Good evening,';
  var notes=(d.notifications||[]).slice(0,6);
  var bub=d.unread>0?'<button class="bubble" data-act="go" data-v="notifications">'+d.unread+' new for you!</button>':'';
  return '<div class="home view">'+offerCard(true)+
  '<section class="hero"><div class="who"><div class="bob">'+Buddy.svg(u.avatar||'beam',220)+'</div>'+bub+'</div>'+
  '<div class="hello"><p class="g">'+greet+'</p><h1>'+esc(first(u.name))+'</h1>'+
  '<p class="mail">'+esc(u.gmail)+' · <button class="lnk" data-act="go" data-v="profile">Change buddy</button></p>'+
  '<div class="stats">'+
   '<button class="stat tile" data-act="go" data-v="plan"><b>'+(p.forever?'∞':(p.status==='expired'?'0':esc(p.daysLeft)))+'</b><span>'+(p.forever?'forever':p.id==='trial1m'?'free days left':'days left')+'</span></button>'+
   '<button class="stat tile" data-act="go" data-v="cards"><b>'+(c?esc(c.have)+'/'+esc(c.total):'–')+'</b><span>'+(c&&c.until&&!c.ended&&c.have<c.total?'cards · until '+esc(fdate(c.until).slice(0,6)):'cards')+'</span></button>'+
   '<button class="stat tile" data-act="go" data-v="whatsnew"><b id="verstat">'+esc(INSTALLED||'…')+'</b><span>'+(INSTALLED?'installed':'latest')+'</span></button>'+
  '</div></div></section>'+
  (p.id==='trial1m'&&p.status==='active'?'<p class="'+(p.daysLeft<=7?'warn':'tband')+'">'+(p.daysLeft<=7?'Your free month ends in '+esc(p.daysLeft)+' days. ':'You are on the free trial until '+esc(fdate(p.expiry))+'. ')+'<button class="lnk" data-act="go" data-v="plan">Get Pro</button> any time: the free days you have left are added to your plan.</p>':'')+
  (p.status==='expired'&&p.id==='trial1m'?'<p class="warn">Your free month has ended. <button class="lnk" data-act="go" data-v="plan">Get Pro</button> to open the Pro tools again.</p>':p.status==='expired'?'<p class="warn">Your plan has ended. <button class="lnk" data-act="go" data-v="plan">Renew it</button> to get Pro tools and updates back.</p>':p.status==='blocked'?'<p class="warn">Access is paused. Contact ENG/ AL-BARAA MOHUMMED.</p>':'')+
  Calendar.strip()+
  '<section class="sec"><div class="shead"><h2>Notifications</h2><button class="lnk" data-act="go" data-v="notifications">See all <span aria-hidden="true">→</span></button></div>'+
  (notes.length?'<div class="nrow">'+notes.map(function(n,i){var t=TINTS[i%4];return '<button class="ncard tile'+(n.read?'':' unread')+'" data-act="openNote" data-id="'+esc(n.id)+'"><span class="bar" style="background:'+t[1]+'"></span><h3>'+esc(n.title)+'</h3><small>'+esc(ago(n.date))+(n.read?'':' · new')+'</small></button>';}).join('')+'</div>'
   :'<p class="empty">No notifications yet. News from Rasekh shows up here.</p>')+'</section>'+
  ((d.comingSoon||[]).length?'<section class="soon" aria-label="Coming soon"><span class="k">COMING SOON</span>'+d.comingSoon.map(function(s){return '<div><p>'+esc(s.title)+'</p><small>'+esc(s.text)+'</small></div>';}).join('')+'</section>':'')+
  '<div class="duo"><section class="wn tile" id="wncard"><p class="k">What\'s New</p><h3>Loading…</h3></section>'+
  '<section class="fbwrap tile" id="fbmount"></section></div>'+
  '</div>';
}

/* ---------- feedback slider ---------- */
var FBS=[
 {id:'bad',bg:'#FC7359',ink:'#790B02',track:'#FC5B3E',ew:34,eh:34,er:'50%',rot:180,word:'BAD',note:'#8A1405',left:'-2px',text:'Bad'},
 {id:'ok',bg:'#DFA342',ink:'#482103',track:'#B07615',ew:52,eh:12,er:'20px',rot:180,word:'NOT BAD',note:'#5A2E04',left:'calc(50% - 20px)',text:'Not bad'},
 {id:'good',bg:'#9FBE59',ink:'#0B2B03',track:'#698B1B',ew:54,eh:54,er:'50%',rot:0,word:'GOOD',note:'#24400A',left:'calc(100% - 38px)',text:'Good'}
];
var FB={i:2,sent:false,comment:''};
function mountFeedback(){
  var m=document.getElementById('fbmount');if(!m)return;
  var c=FBS[FB.i],smile='<path d="M10 30 Q50 70 90 30" stroke-width="12" stroke-linecap="round" fill="none"';
  m.innerHTML='<div class="fb" style="background:'+c.bg+'"><h3 style="color:'+c.ink+'">How is Rasekh working for you?</h3>'+
   '<div class="face" aria-hidden="true"><div class="eyes"><span style="width:'+c.ew+'px;height:'+c.eh+'px;border-radius:'+c.er+';background:'+c.ink+'"></span><span style="width:'+c.ew+'px;height:'+c.eh+'px;border-radius:'+c.er+';background:'+c.ink+'"></span></div>'+
   '<svg viewBox="0 0 100 60" width="44" height="28" style="transform:rotate('+c.rot+'deg);margin-top:6px">'+smile+' stroke="'+c.ink+'"/></svg></div>'+
   '<p class="word" style="color:'+c.note+'" aria-live="polite">'+c.word+'</p>'+
   '<div class="track" role="radiogroup" aria-label="Your rating"><i style="background:'+c.track+'"></i>'+
   FBS.map(function(s,i){return '<button role="radio" aria-checked="'+(i===FB.i)+'" aria-label="'+s.text+'" data-act="fbPick" data-i="'+i+'" style="background:'+c.track+'"></button>';}).join('')+
   '<span class="knob" style="left:'+c.left+';background:'+c.ink+'"><svg viewBox="0 0 100 60" width="24" height="15" style="transform:rotate('+c.rot+'deg)">'+smile+' stroke="'+c.bg+'"/></svg></span></div>'+
   '<div class="labels">'+FBS.map(function(s,i){return '<span style="color:'+c.ink+';opacity:'+(i===FB.i?1:.8)+'">'+s.text+'</span>';}).join('')+'</div>'+
   (FB.sent?'<p class="thanks" style="color:'+c.ink+'" role="status">Thanks! Your rating and note go straight to the Rasekh team.</p>'
   :'<label for="fbc" style="color:'+c.ink+'">Tell me more (optional)</label><textarea id="fbc" rows="2" maxlength="1000" placeholder="Something not working? An idea?">'+esc(FB.comment)+'</textarea>'+
    '<button class="send" data-act="fbSend" style="background:'+c.ink+';color:'+c.bg+'">Send</button>')+
   '</div>';
  var ta=document.getElementById('fbc');if(ta)ta.addEventListener('input',function(){FB.comment=ta.value;});
}
function fbSend(btn){
  btn.disabled=true;btn.textContent='Sending…';
  api('meFeedback',{session:S.session,rating:FBS[FB.i].id,comment:FB.comment.trim(),version:INSTALLED}).then(function(r){
    if(!r.ok){btn.disabled=false;btn.textContent='Send';toast(r.error,true);return;}
    FB.sent=true;FB.comment='';mountFeedback();
  });
}

/* ---------- notifications ---------- */
/* A notification opens and closes with a press. New ones start open, read ones closed; what the user pressed wins until the window closes. */
var OPEN={};
function isOpen(n){return OPEN[n.id]===undefined?!n.read:OPEN[n.id];}
function picBtn(src){return '<button class="npic" data-act="zoomPic" aria-label="Show the picture big"><img src="'+src+'" alt="" referrerpolicy="no-referrer"></button>';}
function notifView(){
  var list=S.data.notifications||[];
  return '<section class="sec"><button class="lnk" data-act="go" data-v="home" style="align-self:flex-start">← Home</button><div class="sech"><h2>Notifications</h2>'+
   (S.data.unread>0?'<button class="outline" data-act="readAll">Mark all as read</button>':'')+'</div>'+
   (list.length?list.map(function(n,i){var t=TINTS[i%4],l=safeUrl(n.link),im=safeUrl(n.image)||(/^img:[0-9a-f]{24}$/.test(n.image||'')?n.image:'');
     var more=!!(n.text||im||l),op=more&&isOpen(n);
     return '<article class="nitem'+(n.read?'':' unread')+(op?' open':'')+'" id="n-'+esc(n.id)+'" data-act="readOne" data-id="'+esc(n.id)+'"><span class="ic" style="background:'+t[0]+';color:'+t[1]+'">'+'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICON.msg+'"/></svg></span>'+
      '<div class="tx"><time datetime="'+esc(n.date)+'">'+esc(ago(n.date))+'</time><h3>'+esc(n.title)+'</h3><div class="nb"><div><p>'+esc(n.text)+'</p>'+
      (im?(im.indexOf('img:')?picBtn(esc(im)):PICS[im]?picBtn(PICS[im]):'<span data-pic="'+esc(im)+'"></span>'):'')+
      (l?'<a href="'+esc(l)+'" target="_blank" rel="noopener">Open link <span aria-hidden="true">→</span></a>':'')+'</div></div></div>'+
      (n.read?'':'<span class="udot" aria-label="Unread"></span>')+
      (more?'<button class="nchev" aria-expanded="'+op+'" aria-label="Show or hide: '+esc(n.title)+'"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>':'')+'</article>';}).join('')
   :'<p class="empty">No notifications yet. News from Rasekh shows up here.</p>')+'</section>';
}
/* a picture the owner uploaded: kept on the server, asked for once when the list is open */
var PICS={};
function loadPics(){[].forEach.call(document.querySelectorAll('[data-pic]'),function(x){var k=x.getAttribute('data-pic');
  api('meImage',{session:S.session,id:k.slice(4)}).then(function(r){if(!r.ok||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(r.image||''))return;PICS[k]=r.image;if(!document.body.contains(x))return;x.outerHTML=picBtn(r.image);});});}
/* One notification was seen: the dot and the number on the bell go without drawing the page again. */
function seen(t){
  markRead([t.getAttribute('data-id')]);t.classList.remove('unread');var dot=t.querySelector('.udot');if(dot)dot.remove();dockBadge();
}
/* The picture, big. Press it (or turn the wheel) to go closer, drag to move, press again to go back. Esc, X or outside closes. */
function zoomPic(src,from){
  zoomClose();
  var m=document.createElement('div');m.id='zoom';m.className='zoom';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Picture');
  m.innerHTML='<img alt="" draggable="false"><button class="wclose" data-act="zoomClose" aria-label="Close">'+ico(ICON.x,2)+'</button>';
  var i=m.firstChild,k=1,x=0,y=0,drag=null,moved=false;
  function size(){if(!i.naturalWidth)return;var s=Math.min((innerWidth-48)/i.naturalWidth,(innerHeight-48)/i.naturalHeight,2.5);i.style.width=Math.round(i.naturalWidth*s)+'px';}
  function put(){var mx=Math.max(0,(i.offsetWidth*k-innerWidth)/2+24),my=Math.max(0,(i.offsetHeight*k-innerHeight)/2+24);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));
    if(k===1)x=y=0;i.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';m.classList.toggle('in',k>1);}
  function to(n,cx,cy){n=Math.max(1,Math.min(6,n));var dx=cx-innerWidth/2,dy=cy-innerHeight/2;x=dx-(dx-x)*n/k;y=dy-(dy-y)*n/k;k=n;put();}
  i.onload=size;i.referrerPolicy='no-referrer';i.src=src;size();
  m.addEventListener('wheel',function(e){e.preventDefault();to(k*(e.deltaY<0?1.2:1/1.2),e.clientX,e.clientY);},{passive:false});
  i.addEventListener('pointerdown',function(e){drag=[e.clientX-x,e.clientY-y,e.clientX,e.clientY];moved=false;try{i.setPointerCapture(e.pointerId);}catch(_){}m.classList.add('drag');});
  i.addEventListener('pointermove',function(e){if(!drag)return;if(Math.abs(e.clientX-drag[2])+Math.abs(e.clientY-drag[3])>4)moved=true;if(moved&&k>1){x=e.clientX-drag[0];y=e.clientY-drag[1];put();}});
  i.addEventListener('pointerup',function(){drag=null;m.classList.remove('drag');});
  i.addEventListener('pointercancel',function(){drag=null;m.classList.remove('drag');});
  m.addEventListener('click',function(e){if(e.target===m)zoomClose();else if(e.target===i&&!moved)to(k>1?1:2.5,e.clientX,e.clientY);});
  m._r=function(){size();put();};window.addEventListener('resize',m._r);m._from=from;
  document.body.appendChild(m);document.documentElement.style.overflow='hidden';m.querySelector('.wclose').focus({preventScroll:true});
}
function zoomClose(){var m=document.getElementById('zoom');if(!m)return;window.removeEventListener('resize',m._r);m.remove();document.documentElement.style.overflow='';if(m._from&&document.body.contains(m._from))m._from.focus({preventScroll:true});}
function markRead(ids){
  var d=S.data,ch=false;(d.notifications||[]).forEach(function(n){if(!n.read&&(ids===true||ids.indexOf(n.id)>=0)){n.read=true;ch=true;}});
  if(!ch)return;
  d.newsUnread=d.notifications.filter(function(n){return !n.read&&String(n.id).indexOf('cal-');}).length;
  var b=calBox(),mine=d.notifications.filter(function(n){return n.read&&!String(n.id).indexOf('cal-')&&!b.read[n.id];}),news=ids===true||ids.some(function(x){return String(x).indexOf('cal-');});
  if(mine.length){mine.forEach(function(n){b.read[n.id]=1;});calKeep();calSync();}
  calCount();badge();
  if(news)api('meRead',ids===true?{session:S.session,all:true}:{session:S.session,ids:ids.filter(function(x){return String(x).indexOf('cal-');})}).then(function(r){if(r&&r.ok&&typeof r.unread==='number'&&r.unread!==d.newsUnread){d.newsUnread=r.unread;calCount();badge();}});
}

/* ---------- what's new ---------- */
/* One list for the add-in's own window and this page: changelog.json (tools + versions) and one SVG per version.
   Inside ASD the add-in sends its own list, so a build that isn't on the site yet still shows. */
var TAG={new:'NEW',imp:'IMPROVED',fix:'FIXED'};
function wnSet(j){if(!j||!j.versions||!j.versions.length)return;S.wn=j;S.versions=j.versions.map(function(v){return {ver:v.version,title:v.title,items:v.items.map(function(i){return i.text;})};});}
function wnTool(k){return (S.wn.tools||{})[k]||{name:'Rasekh',color:'#A7A3BD'};}
function wnArt(v){
  var a=v.hero.art;
  if(a&&(!S.wnArts||S.wnArts.indexOf(a)>=0))return '<img src="'+(S.wnArts?ASSET+'whatsnew/art/':'art/')+encodeURIComponent(a)+'.svg" alt="">';
  /* no drawing: the tool's ribbon icon, like the add-in's window */
  var d=(S.wnIcons||{})[wnTool(v.hero.tool).icon];if(!d)return '';
  var id='wt'+v.version.replace(/\./g,'_');
  return '<svg viewBox="0 0 150 110" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+esc(d.tile)+'"/><stop offset="1" stop-color="'+esc(d.tile2||d.tile)+'"/></linearGradient></defs><rect x="33" y="13" width="84" height="84" rx="15" fill="url(#'+id+')"/><g transform="translate(49 29) scale(2.17)" fill="none" stroke="'+esc(d.ink)+'" stroke-width="'+esc(d.stroke)+'"'+(d.round?' stroke-linecap="round" stroke-linejoin="round"':'')+'><path d="'+esc(d.path)+'"/>'+(d.fill?'<path d="'+esc(d.fill)+'" fill="'+esc(d.ink)+'" stroke="none"/>':'')+'</g></svg>';
}
function wnCount(v){var n={new:0,imp:0,fix:0};v.items.forEach(function(i){n[i.type]++;});return ['new','imp','fix'].filter(function(k){return n[k];}).map(function(k){return '<span class="wt t-'+k+'">'+n[k]+' '+TAG[k]+'</span>';}).join('');}
function wnVer(v){return '<span class="wv">Version '+esc(v.version)+' · '+esc(v.date)+'</span>'+(INSTALLED&&v.version===INSTALLED?'<span class="tag inst">Installed</span>':'');}
function wnBanner(v,i){return '<button class="wb'+(i?'':' wtop')+'" data-act="wnOpen" data-i="'+i+'" aria-haspopup="dialog"><span class="wx"><span class="wl">'+wnVer(v)+'</span><b>'+esc(v.hero.title)+'</b><span class="wd">'+esc(v.hero.text)+'</span><span class="wc">'+wnCount(v)+'</span></span><span class="wa">'+wnArt(v)+'</span></button>';}
function wnCard(i){
  var v=S.wn.versions[i],n=S.wn.versions.length;
  return '<div class="wm" role="dialog" aria-modal="true" aria-labelledby="wmt"><div class="wh"><div><div class="wl">'+wnVer(v)+'</div><h2 id="wmt">'+esc(v.hero.title)+'</h2><p>'+esc(v.hero.text)+'</p></div><span class="wa">'+wnArt(v)+'</span></div>'+
   '<button class="wclose" data-act="wnClose" aria-label="Close">'+ico(ICON.x,2)+'</button>'+
   '<div class="wi" tabindex="0" aria-label="Changes in this version">'+v.items.map(function(it){var t=wnTool(it.tool);return '<div class="wr"><span class="wt t-'+it.type+'">'+TAG[it.type]+'</span><div><div class="wo"><i style="background:'+esc(t.color)+'"></i>'+esc(t.name)+'</div><p>'+esc(it.text)+'</p></div></div>';}).join('')+'</div>'+
   '<div class="wf"><button class="outline" data-act="wnOpen" data-i="'+(i-1)+'"'+(i?'':' disabled')+'>'+(i?'Newer · '+esc(S.wn.versions[i-1].version):'Newest version')+'</button><button class="outline" data-act="wnOpen" data-i="'+(i+1)+'"'+(i<n-1?'':' disabled')+'>'+(i<n-1?'Older · '+esc(S.wn.versions[i+1].version):'First version')+'</button></div></div>';
}
function wnOpen(i){
  if(!S.wn||!S.wn.versions[i])return;
  var m=document.getElementById('wnm');
  if(!m){S.wnFrom=i;m=document.createElement('div');m.id='wnm';m.className='wnm';m.addEventListener('mousedown',function(e){if(e.target===m)wnClose();});document.body.appendChild(m);document.documentElement.style.overflow='hidden';}
  S.wnAt=i;m.innerHTML=wnCard(i);m.querySelector('.wclose').focus({preventScroll:true});
}
function wnClose(){var m=document.getElementById('wnm');if(!m)return;m.remove();document.documentElement.style.overflow='';var b=document.querySelector('.wb[data-i="'+S.wnAt+'"]')||document.querySelector('.wb[data-i="'+S.wnFrom+'"]');if(b)b.focus();}
function wnShow(){
  if(!S.wn)return;var v=S.wn.versions;
  var vs=document.getElementById('verstat');if(vs&&!INSTALLED)vs.textContent=v[0].version;
  var w=document.getElementById('wncard');
  if(w)w.innerHTML='<p class="k">What\'s New</p><div class="wmini">'+wnArt(v[0])+'</div><h3>'+esc(v[0].version)+' · '+esc(v[0].hero.title)+'</h3><button class="btn" style="align-self:flex-start;margin-top:8px;height:40px;font-size:13px" data-act="go" data-v="whatsnew">All versions <span class="arr" aria-hidden="true">→</span></button>';
  var t=document.getElementById('tl'),ab=document.getElementById('allv');
  if(ab){ab.hidden=S.allVersions||v.length<=9;ab.textContent='See all '+v.length+' versions';}
  if(t)t.innerHTML=(S.allVersions?v:v.slice(0,9)).map(wnBanner).join('');
}
function loadVersions(){
  if(S.wn){wnShow();return;}
  var site=function(){if(!S.wn)fetch('changelog.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(j){if(!S.wn){wnSet(j);wnShow();}}).catch(function(){var t=document.getElementById('tl');if(t)t.innerHTML='<p class="empty">The list could not load. Check your internet and open What\'s New again.</p>';});};
  if(WV){post({type:'whatsnew',do:'get'});setTimeout(site,1500);}else site();
}
function newView(){return '<section class="sec"><button class="lnk" data-act="go" data-v="home" style="align-self:flex-start">← Home</button><h2>What\'s New</h2><div id="updbox">'+updHtml()+'</div><div id="tl" class="wg">'+(window.Inf?Inf.html(90):'<div class="spin" role="status" aria-label="Loading"></div>')+'</div><button class="outline" id="allv" data-act="allVersions" style="align-self:center;height:42px;padding:0 20px" hidden>See all versions</button></section>';}
var OKI='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function updRow(ic,title,sub,btn){return '<div class="urow">'+ic+'<div><b>'+title+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div>'+(btn?'<button class="uagain" data-act="updCheck">'+btn+'</button>':'')+'</div>';}
/* ---------- updates (the add-in does the work, the page shows it) ---------- */
function updHas(){var u=S.upd;return !!(u&&(u.state==='available'||u.state==='downloading'||u.state==='ready'));}
function updAsk(cmd){post({type:'update',cmd:cmd,do:cmd});}
function pct(p){if(p==null||p<0)return -1;return p<=1?Math.round(p*100):Math.round(p);}
var DLI='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4';
function mb(n){return (n/1048576).toFixed(1);}
function dlMeta(u){var p=pct(u.progress),v='v'+esc(u.latest||'');
  if(u.bytes>0&&p>0)return v+' · '+p+'% · '+mb(u.bytes)+' of '+mb(u.bytes/(p/100))+' MB';
  if(u.bytes>0)return v+' · '+mb(u.bytes)+' MB';
  return v+(p>=0?' · '+p+'%':'');}
function updHtml(){
  if(!WV) return updRow('','Updates','Rasekh Pro updates inside ASD. Click your name in the ribbon to check.','');
  var u=S.upd||{state:'idle'};
  var notes=(u.notes||[]).slice(0,4).map(function(n){return '<li>'+esc(n)+'</li>';}).join('');
  switch(u.state){
    case 'checking': return updRow('<div class="uring" role="status" aria-label="Checking"></div>','Checking for updates…','','');
    case 'available': return '<div class="ubox"><h3>New update · v'+esc(u.latest)+'</h3>'+(notes?'<ul>'+notes+'</ul>':'')+
      '<!-- uiverse.io: themrsami/horrible-fish-20 --><button class="ec" data-act="updDownload"><span class="ec-in"><span class="ec-tile"><i class="glow"></i><i class="face"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+DLI+'"/></svg></i></span><span class="ec-t"><b>Update now</b><small>v'+esc(u.latest)+' · installs when you close ASD</small></span><span class="ec-d"><i></i><i></i><i></i></span></span></button></div>';
    case 'downloading': return '<div class="ubox" id="udl"><!-- uiverse.io: alexruix/big-octopus-60 --><div class="dl" role="status" aria-label="Downloading"><span class="dl-t">Downloading</span><span class="dl-l"></span></div><p class="meta" id="udlmeta">'+dlMeta(u)+'</p><p>Keep working. The file is checked before it\'s used.</p></div>';
    case 'ready': return '<div class="ubox"><div class="ucheck" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3>Ready to install</h3><p>v'+esc(u.latest)+' installs by itself when you close ASD. Your shortcuts, views and license stay.</p></div>';
    case 'error': return '<div class="ubox"><div class="ucheck err" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 7v6M12 17h.01"/></svg></div><h3>Something went wrong</h3><p>'+esc(u.error||u.message||'Please try again in a minute.')+'</p><button class="uagain" data-act="updCheck">Check again</button></div>';
    case 'uptodate': return updRow('<div class="ucheck">'+OKI+'</div>','You\'re up to date',u.installed?'Rasekh '+esc(u.installed):'','Check again');
    default: return updRow('',u.installed?'You have Rasekh '+esc(u.installed):'Updates','','Check for updates');
  }
}
function updShow(){var b=document.getElementById('updbox'),m=document.getElementById('udlmeta');if(m&&S.upd&&S.upd.state==='downloading')m.innerHTML=dlMeta(S.upd);else if(b)b.innerHTML=updHtml();var w=document.querySelector('.dk[data-id="whatsnew"] button');if(w){var g=w.querySelector('.gdot');if(updHas()&&!g){w.insertAdjacentHTML('beforeend','<span class="gdot" aria-label="Update ready"></span>');}else if(!updHas()&&g)g.remove();}
  var vs=document.getElementById('verstat');if(vs&&S.upd&&S.upd.installed){vs.textContent=S.upd.installed;var l=vs.nextElementSibling;if(l)l.textContent=updHas()?'update ready':'installed';}}

/* ---------- plan ---------- */
var PLANS=[{id:'pro1m',label:'1 month',usd:5},{id:'pro3m',label:'3 months',usd:10},{id:'pro1y',label:'1 year',usd:48}];
var pick='pro3m';
/* The offer, while it runs: on Home and in My plan. */
function offerCard(home){
  var o=S.data.offer;
  if(!o||!o.title||(o.endsAt&&pd(o.endsAt)<=new Date()))return '';
  return '<div class="offer'+(home?' hot':'')+'"><div class="t"><p class="k">OFFER FOR YOU</p><h3>'+esc(o.title)+'</h3><p>'+esc(o.text||'')+'</p></div>'+
   (o.endsAt?'<div class="cd" id="cd" data-end="'+esc(o.endsAt)+'" aria-label="Offer ends in"></div>':'')+
   '<button class="gold" data-act="order" data-plan="'+esc(o.plan||'pro1y')+'">Get the offer <span aria-hidden="true">→</span></button></div>';
}
function planView(){
  var d=S.data,p=d.plan||{},u=d.user;
  var pct=p.forever?100:(p.totalDays?Math.max(0,Math.min(100,Math.round(100*p.daysLeft/p.totalDays))):0);
  var h='<section class="sec" style="gap:16px"><button class="lnk" data-act="go" data-v="home" style="align-self:flex-start">← Home</button><h2>My plan</h2>';
  h+=offerCard(false);
  h+='<div class="prow"><div class="printer"><div class="phead"><span><i class="led" id="led"></i>RASEKH PRINTER</span><button data-act="reprint">Print again</button></div><div class="slot"></div>'+
   '<div class="paperw"><div class="roll" id="roll"><div class="rcpt"><p class="h">RASEKH · '+(p.id==='trial1m'?'FREE TRIAL':'PRO')+'</p><p class="s">receipt for '+esc(u.name)+'</p>'+
   '<dl>'+(p.receiptNo?'<dt>NO.</dt><dd>'+esc(p.receiptNo)+'</dd>':'')+'<dt>PLAN</dt><dd>'+esc(p.name||'Pro')+'</dd><dt>GMAIL</dt><dd class="gm">'+esc(u.gmail)+'</dd><dt>START</dt><dd>'+esc(fdate(p.start)||'–')+'</dd>'+
   '<dt>EXPIRES</dt><dd>'+(p.forever?'Never':esc(fdate(p.expiry)||'–'))+'</dd><dt>DAYS LEFT</dt><dd class="dl">'+(p.forever?'∞':esc(p.daysLeft==null?'–':p.daysLeft)+(p.totalDays?' / '+esc(p.totalDays):''))+'</dd></dl>'+
   '<div class="pb"><i style="width:'+pct+'%"></i></div>'+barcode(p.barcode||'')+'<p class="bc">'+esc(cleanBar(p.barcode||''))+'</p>'+
   (p.status==='active'||p.status==='forever'||p.forever?'<div style="text-align:center"><span class="stampx">APPROVED</span></div>':'')+
   '</div><div class="zig"></div></div></div></div>'+
   '<div class="box renew"><h3>'+(p.forever?'Your plan never expires':p.id==='trial1m'?'Get Pro':'Renew your plan')+'</h3><p>'+(p.id==='trial1m'?'Pick a plan and pay with InstaPay. This PC becomes Pro by itself, and the free days you have left are added.':'Pick a plan. You pay with InstaPay, then the new code comes to your Gmail.')+'</p>'+
   PLANS.map(function(x){return '<button class="plan" data-act="pickPlan" data-plan="'+x.id+'" aria-pressed="'+(pick===x.id)+'"><span>'+x.label+'</span><span><b>$'+x.usd+'</b><small class="egp" data-plan="'+x.id+'"></small></span></button>';}).join('')+
   '<!-- From Uiverse.io by Admin12121 - https://uiverse.io/Admin12121/plastic-goose-38 | MIT License, Copyright (c) Admin12121 (Admin12121) -->'+
   '<button class="ip-pay" data-act="order" aria-label="Pay with InstaPay"><span class="ip-left"><span class="ip-card"><span class="ip-card-line"></span><span class="ip-buttons"></span></span><span class="ip-post"><span class="ip-post-line"></span><span class="ip-screen"><span class="ip-dollar">EGP</span></span><span class="ip-numbers"></span><span class="ip-numbers2"></span></span></span>'+
   '<span class="ip-right"><span class="ip-new">Pay with InstaPay</span><svg viewBox="0 0 24 24" class="ip-arrow" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7 M8 7h9v9"/></svg></span></button>'+
   '</div></div>';
  h+='<div class="prow"><div class="box" style="flex:2 1 340px"><h3>Included in your plan</h3><div class="chips">'+(p.tools||[]).concat(p.id==='trial1m'?['Auto-updates']:['Auto-updates','Reward cards']).map(function(t){return '<span>'+esc(t)+'</span>';}).join('')+'</div></div>'+
   '<div class="box" style="flex:1 1 260px;gap:10px"><h3>Plan history</h3>'+((d.history||[]).length?d.history.map(function(x){var col=x.status==='active'?'var(--green)':'var(--mute)';return '<div class="hist"><span><b>'+esc(x.name)+'</b><small>'+esc(fdate(x.start))+(x.end?' – '+esc(fdate(x.end)):'')+'</small></span><span style="color:'+col+';font-weight:600">'+esc(cap(x.status))+'</span></div>';}).join(''):'<p>Your plans show here.</p>')+'</div></div>';
  h+='</section>';
  loadRate();
  return h;
}
function cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);}
function startPrint(){
  var r=document.getElementById('roll'),l=document.getElementById('led');if(!r)return;
  r.classList.remove('go');void r.offsetWidth;r.classList.add('go');if(l)l.classList.remove('done');
  clearTimeout(startPrint.t);startPrint.t=setTimeout(function(){var l2=document.getElementById('led');if(l2)l2.classList.add('done');},2800);
}
var cdTimer=0;
function startCountdown(){
  clearInterval(cdTimer);var el=document.getElementById('cd');if(!el)return;var end=pd(el.getAttribute('data-end'));if(!end)return;
  function z(n){return (n<10?'0':'')+n;}
  function tick(){var e=document.getElementById('cd');if(!e){clearInterval(cdTimer);return;}var ms=Math.max(0,end-Date.now()),d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;
    e.innerHTML=[[z(d),'DAYS'],[z(h),'HRS'],[z(m),'MIN']].map(function(t){return '<div><b>'+t[0]+'</b><span>'+t[1]+'</span></div>';}).join('');}
  tick();cdTimer=setInterval(tick,30000);
}
function loadRate(){
  var fill=function(){if(!S.rate||!S.rate.prices)return;[].forEach.call(document.querySelectorAll('.egp'),function(e){var v=S.rate.prices[e.getAttribute('data-plan')];if(v)e.textContent='≈ '+v.toLocaleString('en-US')+' EGP';});};
  if(S.rate){setTimeout(fill,0);return;}
  api('rate').then(function(r){if(r.ok){S.rate=r;fill();}});
}

/* Code128-B barcode as SVG */
var C128=['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'];
function cleanBar(s){return String(s).toUpperCase().replace(/[^\x20-\x7E]/g,'').slice(0,40);}
function barcode(s){
  s=cleanBar(s);if(!s)return '';
  var codes=[104],sum=104;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i)-32;codes.push(c);sum+=c*(i+1);}codes.push(sum%103);codes.push(106);
  var x=10,bars='';codes.forEach(function(c){var p=C128[c];for(var j=0;j<p.length;j++){var w=+p[j];if(j%2===0)bars+='<rect x="'+x+'" y="0" width="'+w+'" height="50"/>';x+=w;}});
  return '<svg viewBox="0 0 '+(x+10)+' 50" preserveAspectRatio="none" aria-label="Plan barcode" role="img"><g fill="#1A1530">'+bars+'</g></svg>';
}

/* ---------- InstaPay order (same server actions as the website popup) ---------- */
var ORD=null;
function orderOpen(plan){
  ORD={plan:plan||pick,step:'confirm'};orderRender();
}
function orderRender(msg){
  var m=document.getElementById('modal');if(!m){m=document.createElement('div');m.id='modal';m.className='modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','mh');document.body.appendChild(m);}
  var pl=PLANS.filter(function(x){return x.id===ORD.plan;})[0]||PLANS[1],u=buyer(),h='<div class="mcard"><button class="lnk x" data-act="orderClose" aria-label="Close">'+'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="'+ICON.x+'"/></svg></button>';
  if(ORD.step==='confirm'){
    h+='<h3 id="mh">Rasekh Pro · '+esc(pl.label)+'</h3>'+(S.data?'<p style="color:var(--ink3);font-size:13px">For '+esc(u.name)+' · '+esc(u.gmail)+'</p>':
       '<label for="onm" style="display:block;font-size:12px;color:var(--mute);margin-top:12px">Your name</label><input id="onm" class="inp" autocomplete="name" maxlength="60" value="'+esc(u.name)+'"><label for="ogm" style="display:block;font-size:12px;color:var(--mute)">Your Gmail</label><input id="ogm" class="inp" type="email" autocomplete="email" value="'+esc(u.gmail)+'">')+
     '<p class="amt">$'+pl.usd+(S.rate&&S.rate.prices&&S.rate.prices[pl.id]?'<small>≈ '+S.rate.prices[pl.id].toLocaleString('en-US')+' EGP today</small>':'')+'</p>'+
     '<p style="color:var(--red);font-size:12px;min-height:16px" role="alert">'+esc(msg||'')+'</p>'+
     '<button class="btn" data-act="orderMake">Continue to InstaPay <span class="arr" aria-hidden="true">→</span></button>';
  } else if(ORD.step==='pay'){
    var r=ORD.r;
    h+='<h3 id="mh">Pay with InstaPay</h3><p class="amt">'+esc(Number(r.amountEgp).toLocaleString('en-US'))+'<small>EGP</small></p>'+
     '<p style="font-size:12px;color:var(--mute)">Your order code</p><div class="copy"><span>'+esc(r.order)+'</span><button data-act="copy" data-t="'+esc(r.order)+'">Copy</button></div>'+
     '<ol><li>Press the button below to open InstaPay.</li><li>Type the amount: '+esc(r.amountEgp)+' EGP.</li><li>Press "Add Reason for Transfer" and write '+esc(r.order)+'.</li><li>Send, then copy the Reference number from the bottom of the receipt.</li></ol>'+
     '<button class="ip-pay" data-act="payLink" aria-label="Pay with InstaPay"><span class="ip-left"><span class="ip-card"><span class="ip-card-line"></span><span class="ip-buttons"></span></span><span class="ip-post"><span class="ip-post-line"></span><span class="ip-screen"><span class="ip-dollar">EGP</span></span><span class="ip-numbers"></span><span class="ip-numbers2"></span></span></span><span class="ip-right"><span class="ip-new">Pay with InstaPay</span><svg viewBox="0 0 24 24" class="ip-arrow" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7 M8 7h9v9"/></svg></span></button>'+
     '<label for="ref" style="font-size:12px;color:var(--mute)">Reference number from the receipt</label><input id="ref" class="inp" inputmode="numeric" autocomplete="off" placeholder="e.g. 571810721771">'+
     '<p style="color:var(--red);font-size:12px;min-height:16px" role="alert">'+esc(msg||'')+'</p>'+
     '<button class="btn" data-act="orderPaid">I paid, send it</button>';
  } else {
    h+='<div style="text-align:center;padding:10px 0"><div class="check" style="margin:0 auto" aria-hidden="true"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>'+
     '<h3 id="mh" style="margin-top:18px">Thanks, we got it</h3><p style="color:var(--ink3);font-size:13px;margin-top:6px">We check the payment, '+(S.data&&S.data.plan.id==='trial1m'?'then this PC becomes Pro by itself. We email '+esc(u.gmail)+' too.':S.data?'then your new code comes to '+esc(u.gmail)+'. Check Spam too.':'then we email '+esc(u.gmail)+'. After that choose "I bought Pro" here.')+'</p>'+
     '<button class="btn" style="margin-top:18px" data-act="orderClose">Done</button></div>';
  }
  m.innerHTML=h+'</div>';
  var f=m.querySelector('.btn,.inp');if(f)f.focus();
}
function orderMake(b){
  if(!S.data){SI.name=document.getElementById('onm').value.trim();SI.email=document.getElementById('ogm').value.trim().toLowerCase();
    if(!SI.name){orderRender('Type your name.');return;}if(!GMAIL.test(SI.email)){orderRender('Type your Gmail address (name@gmail.com).');return;}}
  b.disabled=true;var u=buyer();
  api('order',{name:u.name,gmail:u.gmail,plan:ORD.plan}).then(function(r){b.disabled=false;if(!r.ok){orderRender(r.error);return;}ORD.r=r;ORD.step='pay';orderRender();});
}
function buyer(){return S.data?S.data.user:{name:SI.name,gmail:SI.email};}
function orderPaid(b){
  var v=(document.getElementById('ref').value||'').replace(/\s+/g,'');
  if(!/^\d{6,20}$/.test(v)){orderRender('Type the Reference number from the receipt (6 to 20 digits).');document.getElementById('ref').value=v;return;}
  b.disabled=true;
  api('orderPaid',{order:ORD.r.order,gmail:buyer().gmail,reference:v}).then(function(r){b.disabled=false;if(!r.ok){orderRender(r.error);return;}ORD.step='done';orderRender();});
}
function orderClose(){var m=document.getElementById('modal');if(m)m.remove();ORD=null;}

/* ---------- cards ---------- */
function cardsView(){
  var c=S.data.cards;
  if(!c)return '<section class="sec"><button class="lnk" data-act="go" data-v="home" style="align-self:flex-start">← Home</button><h2>My cards</h2><p class="empty">Reward cards come with a paid Pro plan. They show up here.</p></section>';
  var pct=c.total?Math.round(100*c.have/c.total):0,left=Math.max(0,c.total-c.have);
  return '<section class="sec" style="gap:14px"><button class="lnk" data-act="go" data-v="home" style="align-self:flex-start">← Home</button><h2>My cards</h2>'+
   '<p style="font-size:13px;color:var(--ink3)">Collection '+esc(c.collection||'01')+(c.name?' · '+esc(c.name):'')+' · '+esc(c.have)+' of '+esc(c.total)+' found.</p>'+
   (S.data.user.pc?'':'<p class="warn">Open My Rasekh from your name in the ASD ribbon to collect new cards. Here you can look at your album.</p>')+
   untilHtml(c)+
   '<div class="album" id="album">'+albumHtml()+'</div>'+
   '<div class="reward"><p class="k">REWARD</p><h3>Collect '+esc(c.total)+' cards,<br>get <span class="shine">'+esc(c.reward||'1 month')+'</span> free.</h3>'+
   '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+esc(c.total)+'" aria-valuenow="'+esc(c.have)+'"><i style="width:'+pct+'%"></i></div>'+
   '<span class="disp" style="font-weight:600;font-size:15px">'+esc(c.have)+' / '+esc(c.total)+(left?' · <span style="color:var(--gold2)">'+left+' more to go</span>':' · <span style="color:var(--gold2)">complete!</span>')+'</span></div>'+
   claimHtml(c)+'</div>'+
   '<div class="next02">Collection 02 is coming soon. Collect its 5 cards and get <strong>3 months free</strong>.</div></section>';
}
/* the last day of a collection (server: until, ended, canFinish); nothing when it has no end */
function untilHtml(c){
  if(!c.until||c.claim==='approved'||c.claim==='waiting')return '';
  var full=c.have>=c.total,left=Math.round((Date.parse(c.until)-Date.parse(new Date().toISOString().slice(0,10)))/864e5),day=fdate(c.until);
  if(full)return c.claim==='none'?'<div class="cend ok"><b>Complete in time</b><span>Your free '+esc(c.reward||'month')+' is safe. Claim it below.</span></div>':'';
  if(c.ended)return '<div class="cend off"><b>This collection has ended</b><span>It closed on '+esc(day)+'. The cards you found stay in your album.</span></div>';
  return '<div class="cend'+(left<=7?' hot':'')+'"><b>'+(left?esc(left)+(left===1?' day':' days')+' left':'Last day today')+'</b><span>'+
    (c.canFinish===false?'Open until '+esc(day)+'. There is not enough time left to find every card.':'Collect every card by '+esc(day)+' to get your free '+esc(c.reward||'month')+'.')+'</span></div>';
}
function claimHtml(c){
  if(c.claim==='approved')return '<p style="font-size:13px;color:var(--green)">Your free month is approved. Enjoy!</p>';
  if(c.claim==='waiting')return '<p style="font-size:13px;color:var(--ink3)">Your claim is waiting for approval. You get an email when it is done.</p>';
  if(c.claim==='rejected')return '<p style="font-size:13px;color:var(--red)">Your claim was not approved. Contact Rasekh if this is a mistake.</p>';
  if((S.cards?S.cards.canClaim:c.have>=c.total)&&S.data.user.pc)return '<button class="gold" style="align-self:flex-start" data-act="claim">Claim my free '+esc(c.reward||'month')+'</button>';
  if(c.ended)return '<p style="font-size:13px;color:var(--ink3)">This reward closed with the collection. The next collection starts soon.</p>';
  var n=c.next;return '<p style="font-size:13px;color:var(--ink3)">'+(n&&n.ready?'A new card is waiting for you above.':'A new card can show up every 2 days. Keep working and watch for it.')+'</p>';
}
function cardImg(k){k=String(k||'');return /^c\d\d\/\d\d$/.test(k)?'cards/'+k+'.jpg':'';}
function cardImg(k){k=String(k||'');return /^c\d\d\/\d\d$/.test(k)?ASSET+'cards/'+k+'.jpg':'';}
function cardOf(i){var det=S.cards&&S.cards.cards?S.cards.cards[i]:null;return det&&det.owned?det:null;}
function cardHtml(i,c,cls,withBack){
  var total=S.data.cards.total||5,leg=c&&c.rarity==='Legendary',img=c?cardImg(c.image):'';
  var front='<div class="rface rfront"><div class="art">'+(img?'<img src="'+esc(img)+'" alt="'+esc(c.name||'')+'">':'')+'</div>'+(c&&c.rarity?'<span class="rar">'+esc(c.rarity)+'</span>':'')+'<div class="foot"><b>'+esc(c&&c.name||'')+'</b><span>'+(i+1)+'/'+total+'</span></div></div>';
  var col=S.data.cards;
  var back='<div class="rface rback"><div class="pat"></div><div class="em"><img src="../../rasekh-favicon.svg" alt=""><div>COLLECTION '+esc(col.collection||'01')+'</div><small>'+esc(col.name||'')+'</small></div><div class="hint">Click to reveal</div></div>';
  return '<div class="rcard'+(cls?' '+cls:'')+(leg?' leg':'')+'" style="--tone:'+(TONES[i%5])+'">'+(withBack?'<div class="rflip" id="rflip">'+front+back+'</div>':front)+'<div class="rfoil"></div><div class="rglare"></div></div>';
}
var lastNew=-1;
function albumHtml(){
  var c=S.data.cards,det=S.cards,out='',nextIdx=det&&det.nextId?det.nextId-1:c.have;
  for(var i=0;i<c.total;i++){
    var own=cardOf(i),got=det?!!own:i<c.have;
    if(got){out+='<button class="rcard'+(i===lastNew?' new':'')+((own&&own.rarity==='Legendary')?' leg':'')+'" style="--tone:'+TONES[i%5]+'" data-act="bigCard" data-i="'+i+'" aria-label="Card '+(i+1)+(own&&own.name?': '+esc(own.name):'')+'">'+cardHtml(i,own||{name:'Card '+(i+1)}).replace(/^<div class="rcard[^>]*>/,'').replace(/<\/div>$/,'')+'</button>';}
    else if(c.next&&c.next.ready&&S.data.user.pc&&i===nextIdx){out+='<button class="rslot next" data-act="openCard" aria-label="Open your new card"><span>?</span><small>Ready · tap to open</small></button>';}
    else out+='<div class="rslot"><span>'+(i===c.total-1?'★':'?')+'</span><small>Locked</small></div>';
  }
  lastNew=-1;return out;
}
function loadCards(){
  if(!S.data.cards)return;
  api('meCards',{session:S.session}).then(function(r){if(!r.ok)return;takeAlbum(r);if(S.view==='cards'){var a=document.getElementById('album');if(a)a.innerHTML=albumHtml();}});
}
function takeAlbum(r){
  S.cards=r;var c=S.data.cards||(S.data.cards={});
  c.have=r.have;c.total=r.total;c.next=r.next;c.claim=r.claim;c.until=r.until||'';c.ended=!!r.ended;c.canFinish=r.canFinish;
  if(r.collection){c.collection=r.collection.number||c.collection;c.name=r.collection.name||c.name;c.reward=r.collection.reward||c.reward;}
}
/* tilt + foil + glare, same numbers as the add-in window */
function tilt(el){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    var rx=(y-r.height/2)/(r.height/2)*-8,ry=(x-r.width/2)/(r.width/2)*8;
    el.style.transition='transform .1s ease-out';el.style.transform='perspective(1000px) rotateX('+rx+'deg) rotateY('+ry+'deg) scale3d(1.05,1.05,1.05)';
    var px=x/r.width*100,py=y/r.height*100;el.style.setProperty('--gx',px+'%');el.style.setProperty('--gy',py+'%');el.style.setProperty('--fx',(100-px)+'%');el.style.setProperty('--fy',(100-py)+'%');});
  el.addEventListener('mouseleave',function(){el.style.transition='transform .4s ease-in-out';el.style.transform='perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';});
}
/* music: only inside ASD, file comes from the add-in */
var song=null,fadeT=0,muted=load('myrasekh.mute')==='1';
function music(){if(!WV)return null;if(!song){song=new Audio(ASSET+'cards/c01/music.mp3');song.loop=true;song.preload='auto';}return song;}
function fade(to,ms,done){var a=music();if(!a)return;clearInterval(fadeT);var from=a.volume,st=performance.now();fadeT=setInterval(function(){var k=Math.min(1,(performance.now()-st)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(fadeT);if(done)done();}},30);}
function startMusic(){var a=music();if(!a||muted)return;try{a.currentTime=0;a.volume=0;var p=a.play();if(p&&p.catch)p.catch(function(){});fade(.8,700);}catch(e){}}
function stopMusic(){var a=song;if(!a||a.paused)return;fade(0,600,function(){a.pause();});}
function sndBtn(){return WV?'<button class="rbtn" data-act="snd">'+(muted?'Sound off':'Sound on')+'</button>':'';}
var cardsDirty=false;
function closeStage(){stopMusic();var m=document.getElementById('rmodal');if(m){m.remove();if(cardsDirty){cardsDirty=false;render();}}}
function stage(inner){closeStage();var m=document.createElement('div');m.id='rmodal';m.className='rmodal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.innerHTML=inner;document.body.appendChild(m);
  m.addEventListener('click',function(e){if(e.target===m)closeStage();});return m;}
function openCard(){
  var i=S.cards&&S.cards.nextId?S.cards.nextId-1:S.data.cards.have;
  var m=stage('<div class="rstage" id="rstage"><div class="msg"><b>New card</b><div>Hover to tilt, click to reveal</div></div>'+cardHtml(i,null,'',true)+'<div class="rrow">'+sndBtn()+'<button class="rbtn" data-act="cardLater">Later</button><button class="rbtn pri" data-act="cardAdd" hidden>Add to album</button></div></div>');
  var big=m.querySelector('.rcard'),busy=false;tilt(big);
  big.addEventListener('click',function(){
    var f=document.getElementById('rflip');if(busy||f.classList.contains('open'))return;busy=true;
    m.querySelector('.msg div').textContent='Opening…';
    api('meCardOpen',{session:S.session,id:i+1}).then(function(r){
      busy=false;
      if(!r.ok){m.querySelector('.msg div').textContent=r.error;return;}
      takeAlbum(r);cardsDirty=true;var c=r.opened||cardOf(i)||{};
      var fr=big.querySelector('.rfront');fr.outerHTML=cardHtml(i,c).match(/<div class="rface rfront">[\s\S]*?<\/div><\/div>/)[0];
      if(c.rarity==='Legendary')big.classList.add('leg');
      f.classList.add('open');document.getElementById('rstage').style.setProperty('--halo',TONES[i%5]);
      m.querySelector('.msg').innerHTML='<b>'+esc(c.name||'New card')+'</b><div>'+esc(c.rarity||'')+' · card '+(i+1)+' of '+S.data.cards.total+'</div>';
      m.querySelector('[data-act="cardAdd"]').hidden=false;startMusic();lastNew=i;
      post({type:'badge',unread:news(),avatar:S.data.user.avatar||'beam',name:S.data.user.name||'',card:!!(r.next&&r.next.ready)});
    });
  });
}
function showBig(i){
  var c=cardOf(i);if(!c)return;
  var m=stage('<div class="rstage" style="--halo:'+TONES[i%5]+'"><div class="msg"><b>'+esc(c.name||'')+'</b><div>'+esc(c.rarity||'')+' · card '+(i+1)+' of '+S.data.cards.total+'</div></div>'+cardHtml(i,c)+'<div class="rrow">'+sndBtn()+'<button class="rbtn pri" data-act="cardLater">Close</button></div></div>');
  tilt(m.querySelector('.rcard'));startMusic();
}

/* ---------- profile ---------- */
function profileView(){
  var u=S.data.user;
  return '<section class="sec" style="gap:16px"><button class="lnk" data-act="go" data-v="home" style="align-self:flex-start">← Home</button><h2>Profile</h2>'+
   '<div class="two"><div><small>Name</small><div class="f">'+esc(u.name)+'</div></div><div><small>Gmail</small><div class="f">'+esc(u.gmail)+'</div></div></div>'+
   '<h3 style="margin-top:6px;font-size:16px;font-weight:600">Pick your buddy</h3>'+
   '<div class="pgrid" role="group" aria-label="Buddies">'+Buddy.kinds.map(function(k){return '<button class="bpick" data-act="setBuddy" data-k="'+k+'" aria-pressed="'+((u.avatar||'beam')===k)+'">'+Buddy.svg(k,72)+'<span>'+Buddy.label(k)+'</span></button>';}).join('')+'</div>'+
   '<div class="ribprev"><span>How it shows in the ASD ribbon:</span><span class="ribpill">'+Buddy.svg(u.avatar||'beam',26,true)+esc(u.name)+(S.data.unread>0?'<em>'+S.data.unread+'</em>':'')+'</span></div>'+
   '<p style="font-size:13px;color:var(--ink3)">Name or Gmail wrong? Message Rasekh and we fix it for you.</p>'+
   '<button class="outline" style="align-self:flex-start" data-act="signOut">Sign out</button></section>';
}
function setBuddy(k){
  var prev=S.data.user.avatar;S.data.user.avatar=k;render();badge();
  api('meAvatar',{session:S.session,kind:k}).then(function(r){if(!r.ok){S.data.user.avatar=prev;render();badge();toast(r.error,true);}else toast('Buddy saved. It shows in the ribbon too.');});
}

/* ---------- calendar: notes and reminders stay on this device only (calendar.js draws it) ---------- */
/* one box for each Gmail, so signing out or another user of this PC never mixes or loses them */
var CAL=null; /* {who, notes:[{id,date,text,color,remind,yearly}], read:{reminder id:1}} */
function calBox(){
  var who=String(S.data.user.gmail||'').toLowerCase();
  if(CAL&&CAL.who===who)return CAL;
  var b=null;if(!DEMO)try{b=JSON.parse(load('myrasekh.notes.'+who));}catch(e){}
  CAL={who:who,notes:b&&Array.isArray(b.notes)?b.notes:DEMO?[{id:'demo',date:Calendar.key(new Date(Date.now()+3*864e5)),text:'Submit the retaining wall drawings',color:'#F472B6',remind:true,yearly:false}]:[],read:b&&b.read||{}};
  return CAL;
}
function calKeep(){
  if(DEMO)return true;
  try{localStorage.setItem('myrasekh.notes.'+CAL.who,JSON.stringify({notes:CAL.notes,read:CAL.read}));return true;}
  catch(e){toast('This note could not be saved on your PC.',true);return false;}
}
/* the days a note's reminder falls on: once, or last year, this year and next year */
function calDays(n){
  if(!n.remind)return [];if(!n.yearly)return [n.date];
  var y=new Date().getFullYear();return [y-1,y,y+1].map(function(a){return a+n.date.slice(4);}).filter(function(k){return k>=n.date&&Calendar.key(pd(k))===k;});
}
/* due reminders join the notifications for 7 days; the add-in gets only their days, for the number on the name in the ribbon */
function calSync(){
  var d=S.data;if(!d)return;var b=calBox(),now=new Date(),t=Calendar.key(now),from=Calendar.key(new Date(now.getFullYear(),now.getMonth(),now.getDate()-6)),due=[],days=[],read={};
  b.notes.forEach(function(n){calDays(n).forEach(function(k){
    if(k<from)return;var id='cal-'+n.id+'-'+k;if(b.read[id])read[id]=1;else days.push(k);
    if(k<=t)due.push({id:id,date:k+'T00:00:00',title:n.text,text:'Your calendar note for '+fdate(k)+'.',link:'',image:'',read:!!b.read[id]});});});
  b.read=read;
  if(d.newsUnread==null)d.newsUnread=d.unread||0;
  d.notifications=due.concat((d.notifications||[]).filter(function(n){return String(n.id).indexOf('cal-');})).sort(function(x,y){return (pd(y.date)||0)-(pd(x.date)||0);});
  calCount();post({type:'calendar',days:days.sort().slice(0,100).join(',')});
}
function calCount(){var d=S.data;d.unread=(d.newsUnread||0)+d.notifications.filter(function(n){return !n.read&&!String(n.id).indexOf('cal-');}).length;}
Calendar.init({
  notes:function(){return calBox().notes;},
  save:function(n){
    var b=calBox(),old=b.notes.slice(),i=b.notes.findIndex(function(x){return x.id===n.id;});
    if(i<0){n.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);b.notes.push(n);}else b.notes[i]=n;
    if(!calKeep()){b.notes=old;return;}
    calSync();dockBadge();toast(i<0?'Note added.':'Note saved.');
  },
  del:function(id){var b=calBox();b.notes=b.notes.filter(function(x){return x.id!==id;});calKeep();calSync();dockBadge();toast('Note deleted.');},
  own:function(){
    var d=S.data,p=d.plan||{},c=d.cards,o=[],e=p.expiry&&!p.forever?pd(p.expiry):null,trial=p.id==='trial1m',go=trial?'Get Pro':'Renew';
    if(e){var w=new Date(e.getFullYear(),e.getMonth(),e.getDate()-7);
      o.push({date:Calendar.key(w),title:trial?'Your free month ends in 7 days':'Your plan ends in 7 days',icon:'bell',text:(trial?'Get Pro before ':'Renew before ')+fdate(p.expiry)+' to keep the Pro tools open.',go:'plan',goText:go});
      o.push({date:Calendar.key(e),title:trial?'Your free month ends':'Your plan ends',icon:'plan',text:p.name+'. Last day of the Pro tools and updates.',go:'plan',goText:go});}
    if(c&&c.until&&!c.ended)o.push({date:c.until,title:'Last day for Collection '+c.collection,icon:'cards',text:'You have '+c.have+' of '+c.total+' cards.',go:'cards',goText:'My cards'});
    return o;
  }
});

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-act]');if(!t)return;
  var a=t.getAttribute('data-act');
  switch(a){
    case 'go':go(t.getAttribute('data-v'));break;
    case 'retry':boot();break;
    case 'close':post({type:'close'});break;
    case 'siStart':start();break;
    case 'siKind':SI.kind=t.getAttribute('data-k');SI.used=false;SI.ended=false;SI.step='email';siRender();break;
    case 'siPlans':SI.step='plans';SI.ended=false;siRender();break;
    case 'siHome':render();break;
    case 'siBack':clearInterval(SI.timer);SI.masked='';SI.step='email';siRender();break;
    case 'resend':if(SI.left===0)resend();break;
    case 'siKey':post({type:'activate',id:'0',do:'key'});break;
    case 'siNext':if(S.data&&S.data.user.avatar){render();}else{SI.step='pick';SI.buddy=null;siRender();}break;
    case 'siBuddy':SI.buddy=t.getAttribute('data-k');[].forEach.call(document.querySelectorAll('.bgrid .bpick'),function(x){x.setAttribute('aria-pressed',x===t);});document.querySelector('[data-act="siDone"]').disabled=false;break;
    case 'siDone':
      t.disabled=true;
      api('meAvatar',{session:S.session,kind:SI.buddy}).then(function(r){if(!S.data)return refresh(false);S.data.user.avatar=SI.buddy;badge();S.view='home';render();if(!r.ok)toast(r.error,true);});break;
    case 'openNote':OPEN[t.getAttribute('data-id')]=true;markRead([t.getAttribute('data-id')]);S.view='notifications';history.replaceState(null,'','#notifications');render();var el=document.getElementById('n-'+t.getAttribute('data-id'));if(el)el.scrollIntoView({block:'center'});break;
    case 'readOne':seen(t);if(e.target.closest('a')||String(getSelection()))break;
      var chev=t.querySelector('.nchev');if(!chev)break;var opn=t.classList.toggle('open');OPEN[t.getAttribute('data-id')]=opn;chev.setAttribute('aria-expanded',opn);break;
    case 'zoomPic':seen(t.closest('.nitem'));zoomPic(t.querySelector('img').src,t);break;
    case 'zoomClose':zoomClose();break;
    case 'readAll':markRead(true);render();break;
    case 'fbPick':FB.i=+t.getAttribute('data-i');FB.sent=false;mountFeedback();break;
    case 'fbSend':fbSend(t);break;
    case 'reprint':startPrint();break;
    case 'pickPlan':pick=t.getAttribute('data-plan');[].forEach.call(document.querySelectorAll('.plan'),function(x){x.setAttribute('aria-pressed',x===t);});break;
    case 'order':orderOpen(t.getAttribute('data-plan')||pick);break;
    case 'orderMake':orderMake(t);break;
    case 'orderPaid':orderPaid(t);break;
    case 'orderClose':orderClose();break;
    case 'payLink':window.open(safeUrl(ORD&&ORD.r&&ORD.r.payLink)||'https://ipn.eg/S/albaraamohummed/instapay/9yHc5U','_blank','noopener');break;
    case 'copy':(navigator.clipboard?navigator.clipboard.writeText(t.getAttribute('data-t')):Promise.reject()).then(function(){t.textContent='Copied';},function(){t.textContent='Select it';});break;
    case 'claim':t.disabled=true;api('meCardClaim',{session:S.session}).then(function(r){if(!r.ok){t.disabled=false;toast(r.error,true);return;}takeAlbum(r);render();toast('Claim sent. You get an email when it is approved.');});break;
    case 'openCard':openCard();break;
    case 'bigCard':showBig(+t.getAttribute('data-i'));break;
    case 'cardLater':closeStage();break;
    case 'cardAdd':closeStage();break;
    case 'snd':muted=!muted;store('myrasekh.mute',muted?'1':'0');t.textContent=muted?'Sound off':'Sound on';if(muted)stopMusic();else{var fl=document.getElementById('rflip');if(!fl||fl.classList.contains('open'))startMusic();}break;
    case 'allVersions':S.allVersions=true;loadVersions();break;
    case 'wnOpen':wnOpen(+t.getAttribute('data-i'));break;
    case 'wnClose':wnClose();break;
    case 'updCheck':S.upd=Object.assign({},S.upd||{},{state:'checking'});updShow();updAsk('check');break;
    case 'updDownload':S.upd=Object.assign({},S.upd||{},{state:'downloading',progress:-1});updShow();updAsk('download');break;
    case 'setBuddy':setBuddy(t.getAttribute('data-k'));break;
    case 'signOut':post({type:'calendar',days:''});api('meLogout',{session:S.session});store(KEY,null);S.session=null;S.data=null;signIn();break;
  }
});
document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&!t.closest('.rback'))t.remove();},true);
if(WV)WV.addEventListener('message',function(e){var m=e.data;if(typeof m==='string'){try{m=JSON.parse(m);}catch(x){return;}}if(!m)return;
  if(m.type==='go'){var sec=m.section==='updates'?'whatsnew':m.section;if(S.data)go(sec);else if(VIEWS.indexOf(sec)>=0)S.view=sec;}
  else if(m.type==='activate'){var w=ACT.wait[m.id];if(w)w(m);}
  else if(m.type==='whatsnew'&&m.data){S.wnArts=m.arts||[];S.wnIcons=m.icons;if(m.installed)INSTALLED=String(m.installed).replace(/[^0-9.]/g,'');wnSet(m.data);wnShow();}
  else if(m.type==='update'){S.upd=m;if(m.installed&&!INSTALLED)INSTALLED=String(m.installed).replace(/[^0-9.]/g,'');updShow();}});
if(WV)updAsk('get');
document.addEventListener('keydown',function(e){var wm=document.getElementById('wnm');
  if(wm&&e.key==='ArrowLeft')wnOpen(S.wnAt-1);else if(wm&&e.key==='ArrowRight')wnOpen(S.wnAt+1);
  else if(wm&&e.key==='Tab'){var f=wm.querySelectorAll('button:not(:disabled),[tabindex]'),l=f[f.length-1];if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();l.focus();}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f[0].focus();}}
  if(e.key==='Escape'){if(document.getElementById('zoom'))zoomClose();else if(document.getElementById('wnm'))wnClose();else if(document.getElementById('rmodal'))closeStage();else if(document.getElementById('modal'))orderClose();else if(WV)post({type:'close'});}});

/* ---------- demo data (?demo=1) ---------- */
var Demo={
  st:{session:null,avatar:null,read:{},cards:3,claim:'none'},
  call:function(a,b){
    var st=this.st,self=this;
    return new Promise(function(res){setTimeout(function(){res(self.reply(a,b,st));},350);});
  },
  reply:function(a,b,st){
    var now=Date.now(),iso=function(ms){return new Date(now-ms).toISOString();};
    switch(a){
      case 'meStart':return {ok:true,sent:true,masked:b.gmail.replace(/^(.{2}).*(@.*)$/,'$1•••$2')};
      case 'meVerify':return b.code==='STR-0000-0000'?{ok:false,error:"That code didn't work. Check it and try again."}:{ok:true,session:'demo'};
      case 'activate':if(b.do==='redeem'&&b.code==='STR-0000-0000')return {ok:false,error:'That code is not right. Copy it from the email again (it looks like STR-XXXX-XXXX).'};
        if(b.do==='request'&&/^used/.test(b.gmail))return {ok:false,code:'used',error:'This PC already used its free month.'};
        return {ok:true,session:'demo',masked:(b.gmail||'you@gmail.com').replace(/^(.{2}).*(@.*)$/,'$1•••$2')};
      case 'meAttach':case 'meRead':case 'meLogout':case 'meFeedback':case 'meCardClaim':return {ok:true};
      case 'meAvatar':st.avatar=b.kind;return {ok:true};
      case 'rate':return {ok:true,prices:{pro1m:280,pro3m:550,pro1y:2640},payLink:'https://ipn.eg/S/albaraamohummed/instapay/9yHc5U'};
      case 'order':return {ok:true,order:'ORD-0042',amountEgp:{pro1m:280,pro3m:550,pro1y:2640}[b.plan],payLink:'https://ipn.eg/S/albaraamohummed/instapay/9yHc5U'};
      case 'orderPaid':return {ok:true,status:'says_paid'};
      case 'meCards':case 'meCardOpen':case 'meCardClaim':
        if(a==='meCardOpen')st.cards++;if(a==='meCardClaim')st.claim='waiting';
        var names=['Palestine Lives','Olive Tree','Key of Return','Watermelon','Freedom'],al=[];
        for(var i=1;i<=5;i++)al.push(i<=st.cards?{id:i,owned:true,name:names[i-1],rarity:i<4?'Common':(i<5?'Rare':'Legendary'),image:'c01/0'+i}:{id:i,owned:false,name:null,rarity:null,image:null});
        var rr={ok:true,collection:{id:'c01',number:'01',name:'Palestine',total:5,reward:'1 month'},cards:al,have:st.cards,total:5,active:true,next:{ready:st.cards<4,inHours:st.cards<4?null:31},nextId:st.cards<5?st.cards+1:null,claim:st.claim,canClaim:st.cards>=5&&st.claim==='none'};
        if(a==='meCardOpen')rr.opened=al[st.cards-1];return rr;
      case 'meData':
        var exp=new Date(now+47*864e5).toISOString().slice(0,10),start=new Date(now-43*864e5).toISOString().slice(0,10);
        var notes=[
          {id:'N4',date:iso(2*36e5),title:'Rasekh 1.9.83 is out',text:'Bar Source: click distribution points to find and reassign their source bar.',link:'https://rasekh-asd.rasekh-tools.workers.dev/#versions',image:''},
          {id:'N3',date:iso(26*36e5),title:'Collection 02 cards are coming',text:'Five new cards are on the way. Collect all 5 and get 3 months of Pro free.',link:'',image:''},
          {id:'N2',date:iso(3*864e5),title:'A message from Rasekh',text:'Anything the owner writes in the console shows here, for everyone or for one person.',link:'',image:''},
          {id:'N1',date:iso(8*864e5),title:'1 year of Pro for $48',text:'Save 20% compared to paying monthly. The offer is in My plan.',link:'',image:''}
        ].map(function(n,i){n.read=!!st.read[n.id]||i>1;return n;});
        return {ok:true,user:{name:'Ahmed Hassan',gmail:'ahmed.hassan@gmail.com',avatar:st.avatar||'',pc:true},
          plan:{id:'pro3m',name:'Pro · 3 months',start:start,expiry:exp,daysLeft:47,totalDays:90,status:'active',forever:false,
            tools:['Shortcuts','Batch PDF','Layouts to DWG','Layout Manager','Backup Save','Element Manager','Distribution Dots','Viewport','Bar Editor','Description Style','Splice Maker','Beam Section','Column Section','Purge Block','Annotation','Arc Distribution','Bar Source'],
            receiptNo:'STR-2026-00043',barcode:'AHMED HASSAN PRO3M '+exp.slice(8,10)+'.'+exp.slice(5,7)+'.'+exp.slice(2,4)},
          history:[{name:'Pro · 3 months',start:start,end:exp,status:'active'},{name:'Pro · 1 month',start:new Date(now-74*864e5).toISOString().slice(0,10),end:start,status:'ended'}],
          notifications:notes,unread:notes.filter(function(n){return !n.read;}).length,
          offer:{title:'1 year of Pro for $48',text:'Save 20% compared to paying monthly.',endsAt:new Date(now+2*864e5+14*36e5+22*6e4).toISOString(),plan:'pro1y'},
          comingSoon:[{title:'Collection 02 reward cards',text:'5 new cards, collect all for 3 months free'},{title:'New tools',text:'More bar tools for ASD are on the way.'}],
          cards:{collection:'01',name:'Palestine',have:st.cards,total:5,reward:'1 month',next:{ready:st.cards<4,inHours:0},claim:st.claim}};
    }
    return {ok:false,error:'Unknown action'};
  }
};
if(DEMO){var _r=Demo.reply;Demo.reply=function(a,b,st){if(a==='meRead'){if(b.all)['N1','N2','N3','N4'].forEach(function(i){st.read[i]=1;});else (b.ids||[]).forEach(function(i){st.read[i]=1;});}return _r.call(Demo,a,b,st);};}

boot();
})();
