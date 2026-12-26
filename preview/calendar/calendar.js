/* My Rasekh calendar: special days, the user's plan and cards, and their own notes.
   Effects, sounds and icons come from calendar-fx.js. Plain JS, no build step. */
(function(){
'use strict';
var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var FIRST=6; /* weeks start on Saturday; Friday and Saturday are the weekend */
var CATS=[
 {id:'mine',name:'My notes',color:'#F472B6'},
 {id:'rasekh',name:'My Rasekh',color:'#F5B544'},
 {id:'islamic',name:'Islamic',color:'#2DD4BF'},
 {id:'egypt',name:'Egypt',color:'#F87171'},
 {id:'palestine',name:'Palestine',color:'#4ADE80'},
 {id:'work',name:'Engineering',color:'#FB923C'},
 {id:'world',name:'World',color:'#60A5FA'}
];
var CAT={};CATS.forEach(function(c){CAT[c.id]=c;});
var SWATCH=['#F472B6','#C4B5FD','#60A5FA','#34D399','#FACC15'];

/* ---------- when things happen: every rule returns [[month 0-11, day], ...] for a year ---------- */
function fixed(m,d){return function(){return [[m,d]];};}
function nth(m,wd,n){return function(y){return [[m,1+((wd-new Date(y,m,1).getDay()+7)%7)+(n-1)*7]];};}
/* Orthodox Easter (Meeus), moved from the Julian to the Gregorian calendar; good for 1900 to 2099 */
function coptic(plus){return function(y){var a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,k=d+e+114,t=new Date(y,Math.floor(k/31)-1,k%31+1+13+plus);return [[t.getMonth(),t.getDate()]];};}
/* Hijri days come from the browser's own Umm al-Qura calendar, so no year ever needs typing in */
var HF=null;try{HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});}catch(e){}
function hijri(d){if(!HF)return null;var o={};HF.formatToParts(d).forEach(function(p){o[p.type]=+p.value;});return o;}
var HM=['Muharram','Safar','Rabi I','Rabi II','Jumada I','Jumada II','Rajab','Shaban','Ramadan','Shawwal','Dhul Qadah','Dhul Hijjah'];
function hijriText(d){var h=hijri(d);return h&&h.month?h.day+' '+HM[h.month-1]+' '+h.year:'';}
var HY={};
function hijriYear(y){if(HY[y])return HY[y];var m={};for(var d=new Date(y,0,1,12);d.getFullYear()===y;d.setDate(d.getDate()+1)){var h=hijri(d);if(h)(m[h.month+'/'+h.day]=m[h.month+'/'+h.day]||[]).push([d.getMonth(),d.getDate()]);}return HY[y]=m;}
function moon(m,d){return function(y){return hijriYear(y)[m+'/'+d]||[];};}

var MOON='The date follows the moon and can move by a day.';
var EG=['#ff5a52','#ffffff','#e2b13c'],PS=['#ffffff','#34c759','#ff453a'];
/* cat, title, rule, effect, icon, text, options {pal, mode, moon, shape}, scene */
var FEASTS=[
 ['islamic',"Isra and Mi'raj",moon(7,27),'glitter','moonStars',MOON,{pal:['#ffd76a','#9cc3ff','#ffffff']},'deepblue'],
 ['islamic','Mid-Shaban',moon(8,15),'crescent','moonStars',MOON],
 ['islamic','Ramadan begins',moon(9,1),'crescent','moonStars','First day of fasting. '+MOON],
 ['islamic','Laylat al-Qadr (27 Ramadan)',moon(9,27),'glitter','star','One of the last ten nights of Ramadan; many keep the night before the 27th.',{pal:['#ffffff','#a9c8ff','#ffe39a']},'deepblue'],
 ['islamic','Eid al-Fitr',moon(10,1),'crescent','moonStars','Day 1 of 3. '+MOON],
 ['islamic','Eid al-Fitr, day 2',moon(10,2),'crescent','moonStars',''],
 ['islamic','Eid al-Fitr, day 3',moon(10,3),'crescent','moonStars',''],
 ['islamic','Day of Arafah',moon(12,9),'glitter','sun','The day before Eid al-Adha. '+MOON,{pal:['#ffd76a','#fff1c2','#ffb84d']},'plum'],
 ['islamic','Eid al-Adha',moon(12,10),'crescent','moonStars','Day 1 of 4. '+MOON],
 ['islamic','Eid al-Adha, day 2',moon(12,11),'crescent','moonStars',''],
 ['islamic','Eid al-Adha, day 3',moon(12,12),'crescent','moonStars',''],
 ['islamic','Eid al-Adha, day 4',moon(12,13),'crescent','moonStars',''],
 ['islamic','Islamic New Year',moon(1,1),'crescent','moon','1 Muharram. '+MOON],
 ['islamic','Ashura',moon(1,10),'glitter','star','10 Muharram. '+MOON,{pal:['#ffffff','#a9c8ff','#ffe39a']},'deepblue'],
 ['islamic','Mawlid, the Prophet\u2019s birthday',moon(3,12),'lights','moonStars','12 Rabi I. '+MOON],
 ['egypt','Coptic Christmas',fixed(0,7),'snow','star','Public holiday in Egypt.'],
 ['egypt','25 January Revolution and Police Day',fixed(0,25),'fireworks','flag','Public holiday in Egypt.',{pal:EG}],
 ['egypt','Sinai Liberation Day',fixed(3,25),'fireworks','flag','Public holiday in Egypt.',{pal:EG}],
 ['egypt','Coptic Easter',coptic(0),'glitter','flower','The day before Sham El Nessim.',{pal:['#ffffff','#ffe39a','#d9c2ff']},'plum'],
 ['egypt','Sham El Nessim',coptic(1),'eggs','egg','Spring day and public holiday in Egypt.'],
 ['egypt','30 June Revolution',fixed(5,30),'fireworks','flag','Public holiday in Egypt.',{pal:EG}],
 ['egypt','23 July Revolution',fixed(6,23),'fireworks','flag','Public holiday in Egypt.',{pal:EG}],
 ['egypt','Armed Forces Day',fixed(9,6),'fireworks','flag','6 October. Public holiday in Egypt.',{pal:EG}],
 ['palestine','Land Day',fixed(2,30),'petals','plant','Remembers 30 March 1976.',{shape:'leaf',pal:['#34c759','#7bd389','#1f8a4c']},'green'],
 ['palestine','Nakba Day',fixed(4,15),'lanterns','flame','Remembers the displacement of 1948.',{mode:'rise',pal:['#fff1c9','#ffd98a','#ffe9b0']},'vesak'],
 ['palestine','Solidarity with the Palestinian People',fixed(10,29),'kites','flag','United Nations day, every 29 November.',{pal:PS}],
 ['work','World Engineering Day',fixed(2,4),'confetti','hat','UNESCO day for engineering and sustainable development.',{pal:['#C4B5FD','#8B5CF6','#FBBF24','#ffffff']}],
 ['work','Safety and Health at Work Day',fixed(3,28),'glitter','hat','World day for safety on site and in the office.',{pal:['#ffd76a','#fff1c2','#ffb84d']},'plum'],
 ['work','World Architecture Day',nth(9,1,1),'confetti','hat','First Monday of October.',{pal:['#C4B5FD','#60A5FA','#ffffff']}],
 ['work','World Standards Day',fixed(9,14),'glitter','hat','For the people who write the codes we design to.',{pal:['#ffffff','#a9c8ff','#ffe39a']},'deepblue'],
 ['world','New Year\u2019s Day',fixed(0,1),'confetti','confetti',''],
 ['world','Valentine\u2019s Day',fixed(1,14),'hearts','heart',''],
 ['world','International Women\u2019s Day',fixed(2,8),'petals','female','',{pal:['#d9b3ff','#b980f0','#f3d9ff']},'violet'],
 ['world','Mother\u2019s Day',fixed(2,21),'hearts','handHeart','Arab countries, first day of spring.'],
 ['world','Earth Day',fixed(3,22),'petals','globe','',{shape:'leaf',pal:['#34c759','#7bd389','#1f8a4c']},'green'],
 ['world','Labour Day',fixed(4,1),'fireworks','sparkle','Public holiday in Egypt and many countries.'],
 ['world','Father\u2019s Day',fixed(5,21),'balloons','gift','Arab countries.'],
 ['world','World Arabic Language Day',fixed(11,18),'glitter','sparkle','United Nations day.',{pal:['#ffd76a','#fff1c2','#ffb84d']},'plum'],
 ['world','Christmas Day',fixed(11,25),'snow','tree',''],
 ['world','New Year\u2019s Eve',fixed(11,31),'fireworks','champagne','']
];

/* the card behind each effect, all dark so the window never flashes white */
var SCENES={
 snow:'radial-gradient(120% 60% at 50% 115%,#5b7fbf 0%,transparent 60%),linear-gradient(180deg,#0a1633 0%,#16295a 55%,#26427c 100%)',
 fireworks:'radial-gradient(130% 70% at 50% 120%,#2f2466 0%,transparent 62%),linear-gradient(180deg,#04050e 0%,#0b0f2a 60%,#151a40 100%)',
 lights:'radial-gradient(110% 70% at 50% 125%,#8a3a10 0%,transparent 62%),linear-gradient(180deg,#160809 0%,#2a110b 60%,#3a170c 100%)',
 crescent:'radial-gradient(60% 40% at 80% 12%,rgba(255,226,150,.18) 0%,transparent 60%),linear-gradient(180deg,#04182a 0%,#0a2f44 60%,#134f60 100%)',
 vesak:'radial-gradient(100% 60% at 50% 120%,#5a3b6a 0%,transparent 62%),linear-gradient(180deg,#0d0f2c 0%,#1b1a48 60%,#2c2456 100%)',
 deepblue:'linear-gradient(180deg,#050e27 0%,#0b1d4c 60%,#142f6c 100%)',
 plum:'radial-gradient(90% 60% at 50% 115%,#6b3a1a 0%,transparent 62%),linear-gradient(180deg,#160c1d 0%,#2a1631 60%,#3a1d38 100%)',
 confetti:'radial-gradient(110% 60% at 50% 115%,#5b3aa8 0%,transparent 62%),linear-gradient(180deg,#120c26 0%,#21154a 60%,#2f1e63 100%)',
 hearts:'radial-gradient(100% 60% at 50% 115%,#9b2350 0%,transparent 62%),linear-gradient(180deg,#1c0713 0%,#380d24 60%,#4d1230 100%)',
 petals:'linear-gradient(180deg,#1e0c1c 0%,#3a1532 60%,#4e1d40 100%)',
 violet:'linear-gradient(180deg,#160b28 0%,#2b1650 60%,#3c206b 100%)',
 green:'radial-gradient(100% 60% at 50% 115%,#1f6b43 0%,transparent 62%),linear-gradient(180deg,#05170f 0%,#0b2b1c 60%,#113c27 100%)',
 balloons:'linear-gradient(180deg,#071632 0%,#102a58 60%,#1c4079 100%)',
 kites:'radial-gradient(100% 50% at 50% 115%,#7a4b2a 0%,transparent 62%),linear-gradient(180deg,#0a1a38 0%,#1a2f57 60%,#34406a 100%)',
 eggs:'linear-gradient(180deg,#0a1f14 0%,#153822 60%,#214e2f 100%)',
 glitter:'linear-gradient(180deg,#120c1f 0%,#241638 60%,#33204a 100%)',
 lanterns:'linear-gradient(180deg,#0d0f2c 0%,#1b1a48 60%,#2c2456 100%)'
};
/* outline icons the effects file does not have, on a 24 grid */
var LINE={
 hat:'M3 17h18v2.5H3z M5 17v-2a7 7 0 0 1 14 0v2 M10 8.4V13 M14 8.4V13',
 plan:'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z M9 8h6 M9 12h6',
 cards:'M7 3h11a2 2 0 0 1 2 2v12 M4 7h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z',
 note:'M5 4h14v10l-5 6H5z M19 14h-5v6 M8.5 9h7 M8.5 13h3',
 bell:'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0',
 repeat:'M4 11a7 7 0 0 1 12-4l3 3 M19 5v5h-5 M20 13a7 7 0 0 1-12 4l-3-3 M5 19v-5h5',
 left:'M14.5 5.5 8 12l6.5 6.5', right:'M9.5 5.5 16 12l-6.5 6.5',
 sound:'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z M15.5 9a4 4 0 0 1 0 6 M18 6.5a8 8 0 0 1 0 11',
 mute:'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z M16 9.5l5 5 M21 9.5l-5 5',
 again:'M20 12a8 8 0 1 1-2.6-5.9 M20 4v4.5h-4.5'
};
function line(k,s){return '<svg viewBox="0 0 24 24" width="'+(s||20)+'" height="'+(s||20)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+LINE[k]+'"/></svg>';}
function icon(k,s){if(LINE[k])return line(k,s);var p=CalFx.icons[k]||CalFx.icons.sparkle;return '<svg viewBox="0 0 256 256" width="'+(s||20)+'" height="'+(s||20)+'" aria-hidden="true">'+p.map(function(x){return '<path fill="currentColor" d="'+x[0]+'" opacity="'+x[1]+'"/>';}).join('')+'</svg>';}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function key(y,m,d){return y+'-'+('0'+(m+1)).slice(-2)+'-'+('0'+d).slice(-2);}
function dkey(t){return key(t.getFullYear(),t.getMonth(),t.getDate());}
function unkey(k){var p=k.split('-');return new Date(+p[0],p[1]-1,+p[2]);}
function today(){var t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate());}
function daysTo(t){return Math.round((t-today())/864e5);}
function inDays(n){return n===0?'today':n===1?'tomorrow':n===-1?'yesterday':n>0?'in '+n+' days':-n+' days ago';}

/* ---------- state ---------- */
var C={host:null,view:null,sel:null,off:{},edit:null,sound:true,which:0,greeted:false};
/* sound and hidden groups are remembered on this PC */
try{var P0=JSON.parse(localStorage.getItem('myrasekh.calendar')||'{}');C.sound=P0.sound!==false;C.off=P0.off||{};}catch(e){}
function remember(){try{localStorage.setItem('myrasekh.calendar',JSON.stringify({sound:C.sound,off:C.off}));}catch(e){}}

function moment(cat,title,effect,ic,text,opts,scene){return {cat:cat,color:CAT[cat].color,title:title,effect:effect,icon:ic,text:text||'',opts:opts||{},bg:SCENES[scene||effect]};}
/* everything in one month: {day: [moment, ...]}, the user's own things first */
function month(y,m,all){
  var out={},put=function(d,x){(out[d]=out[d]||[]).push(x);};
  var h=C.host;
  if(all||!C.off.mine)h.notes().forEach(function(n){var t=unkey(n.date);if(t.getMonth()===m&&(n.yearly?y>=t.getFullYear():y===t.getFullYear()))put(t.getDate(),{cat:'mine',color:n.color,title:n.text,icon:'note',text:'',note:n});});
  if(all||!C.off.rasekh)h.own().forEach(function(o){var t=unkey(o.date);if(t.getMonth()===m&&t.getFullYear()===y)put(t.getDate(),Object.assign(moment('rasekh',o.title,o.effect,o.icon,o.text,o.opts,o.scene),{go:o.go,goText:o.goText}));});
  FEASTS.forEach(function(f){if(!all&&C.off[f[0]])return;f[2](y).forEach(function(p){if(p[0]===m)put(p[1],moment(f[0],f[1],f[3],f[4],f[5],f[6],f[7]));});});
  return out;
}
function on(t,all){return month(t.getFullYear(),t.getMonth(),all)[t.getDate()]||[];}
/* the next days with something in them, after t */
function coming(t,n,all){
  var out=[],y=t.getFullYear(),m=t.getMonth(),from=dkey(t);
  for(var i=0;i<14&&out.length<n;i++){var mm=month(y,m,all);Object.keys(mm).map(Number).sort(function(a,b){return a-b;}).forEach(function(d){if(key(y,m,d)>from)mm[d].forEach(function(x){if(out.length<n&&!/, day \d$/.test(x.title))out.push({t:new Date(y,m,d),x:x});});});m++;if(m>11){m=0;y++;}}
  return out;
}

/* ---------- effects ---------- */
var fx=[],running=false,sfx=null,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* an effect that fails is dropped alone: it must never stop the drawing and leave the last frame on the card */
function safe(f,run){try{return run();}catch(e){var i=fx.indexOf(f);if(i>=0)fx.splice(i,1);if(window.console)console.error('calendar effect',e);return true;}}
function paint(dt){
  var card=document.getElementById('cal'),cv=document.getElementById('calf'),bv=document.getElementById('calb');if(!card)return false;
  var W=card.clientWidth,H=card.clientHeight,r=Math.min(2,devicePixelRatio||1);
  var gs=[cv,bv].map(function(c){var w=Math.round(W*r),h=Math.round(H*r);if(c.width!==w||c.height!==h){c.width=w;c.height=h;}var g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);return g;});
  for(var i=fx.length-1;i>=0;i--){var f=fx[i];f.age=(f.age||0)+dt;if(f.age>20)f.dying=true;/* rest after 20 s: ASD needs the processor */if(f.dying)f.alpha-=dt*(f.age>20?.6:1.8);if(((dt>0&&!safe(f,function(){return f.step(dt);}))||f.alpha<=0)&&fx[i]===f)fx.splice(i,1);}
  fx.slice().forEach(function(f){var a=Math.max(0,f.alpha);if(f.back){gs[1].save();safe(f,function(){f.back(gs[1],a);});gs[1].restore();}gs[0].save();safe(f,function(){f.draw(gs[0],a);});gs[0].restore();});
  return fx.length>0;
}
function loop(){if(running||still)return;running=true;var last=performance.now();requestAnimationFrame(function step(now){var dt=Math.min(.05,(now-last)/1000);last=now;if(paint(dt))requestAnimationFrame(step);else{running=false;if(!document.getElementById('cal'))fx=[];}});}
function play(x,cell){
  fx.forEach(function(f){f.dying=true;});
  if(!x||!x.effect||!CalFx.make[x.effect]){loop();if(still){fx=[];paint(0);}return;}
  var card=document.getElementById('cal'),W=card.clientWidth,H=card.clientHeight,ox=W/2,oy=H/2;
  if(x.effect==='eggs')H=document.getElementById('calfoot').offsetTop+2;/* eggs rest on the line, not on the text */
  if(cell){var a=card.getBoundingClientRect(),b=cell.getBoundingClientRect();ox=b.left-a.left+b.width/2;oy=b.top-a.top+b.height/2;}
  if(!sfx)sfx=CalFx.sound(function(){return C.sound;},.6);
  var f=CalFx.make[x.effect]({W:W,H:H,ox:ox,oy:oy,sfx:sfx,still:still,o:x.opts||{}});
  if(still){for(var i=0;i<150;i++)f.step(1/60);fx=[f];paint(0);return;}
  fx.push(f);loop();
}

/* ---------- the page ---------- */
function view(){
  if(!C.sel){C.sel=today();C.view=today();}
  return '<section class="sec cal"><button class="lnk" data-act="go" data-v="home" style="align-self:flex-start">← Home</button>'+
   '<div class="sech"><h2>Calendar</h2><div class="calcats" role="group" aria-label="Show on the calendar">'+CATS.map(function(c){return '<button data-cal="cat" data-c="'+c.id+'" aria-pressed="'+!C.off[c.id]+'" style="--c:'+c.color+'"><i></i>'+c.name+'</button>';}).join('')+'</div></div>'+
   '<div class="calrow"><div class="calcard" id="cal"><div class="calbg" id="calbg"></div><canvas id="calb" aria-hidden="true"></canvas>'+
    '<div class="calin"><div class="calhead"><h3 id="calm" aria-live="polite"></h3><button class="caltoday" data-cal="today" id="caltd">Today</button>'+
     '<button class="calb" data-cal="snd" id="calsnd"></button><button class="calb" data-cal="prev" aria-label="Previous month">'+line('left',18)+'</button><button class="calb" data-cal="next" aria-label="Next month">'+line('right',18)+'</button></div>'+
     '<div class="calwd" aria-hidden="true">'+[0,1,2,3,4,5,6].map(function(i){return '<span>'+DAYS[(i+FIRST)%7].slice(0,3)+'</span>';}).join('')+'</div>'+
     '<div class="calgw" id="calgw"></div><div class="calfoot" id="calfoot"></div></div>'+
    '<canvas id="calf" aria-hidden="true"></canvas></div>'+
   '<div class="calday" id="calday"></div></div>'+
   '<div class="shead" style="margin-top:8px"><h2 style="font-size:20px">Coming up</h2></div><div class="calup" id="calup"></div></section>';
}
function mount(){snd();draw(0);side();up();if(!C.greeted){C.greeted=true;scene(true);}else scene(false);}
function snd(){var b=document.getElementById('calsnd');b.innerHTML=line(C.sound?'sound':'mute',18);b.setAttribute('aria-label',C.sound?'Turn sound off':'Turn sound on');b.title=C.sound?'Sound on':'Sound off';}

function draw(dir){
  var y=C.view.getFullYear(),m=C.view.getMonth(),w=document.getElementById('calgw'),mm=month(y,m),first=(new Date(y,m,1).getDay()-FIRST+7)%7,n=new Date(y,m+1,0).getDate(),td=dkey(today()),sk=dkey(C.sel),h='';
  document.getElementById('calm').innerHTML='<span class="'+(dir&&!still?(dir>0?'cmu':'cmd'):'')+'">'+MONTHS[m]+' <em>'+y+'</em></span>';
  for(var i=0;i<42;i++){var d=i-first+1;if(d<1||d>n){h+='<span></span>';continue;}
    var k=key(y,m,d),l=mm[d]||[],wd=new Date(y,m,d).getDay();
    h+='<button data-cal="day" data-k="'+k+'" tabindex="'+(k===sk||(d===1&&sk.slice(0,7)!==k.slice(0,7))?0:-1)+'" class="'+(k===td?'td ':'')+(k===sk?'on ':'')+(wd===5||wd===6?'we':'')+'" aria-label="'+DAYS[wd]+' '+d+' '+MONTHS[m]+(k===td?', today':'')+(l.length?', '+esc(l.map(function(x){return x.title;}).join(', ')):'')+'"'+(k===td?' aria-current="date"':'')+' aria-pressed="'+(k===sk)+'"><b>'+d+'</b><i>'+l.slice(0,3).map(function(x){return '<u style="background:'+x.color+'"></u>';}).join('')+'</i></button>';}
  var old=w.querySelector('.calg:not(.out)');
  [].forEach.call(w.querySelectorAll('.out'),function(o){o.remove();});
  var g=document.createElement('div');g.className='calg';g.innerHTML='<span class="calsel" id="calsel"></span>'+h;
  if(old&&dir&&!still){old.classList.add('out');old.style.setProperty('--d',-dir*28+'px');g.style.setProperty('--d',dir*28+'px');g.classList.add('in');setTimeout(function(){old.remove();},260);}else if(old)old.remove();
  w.appendChild(g);knob(false);
  document.getElementById('caltd').hidden=td===sk&&td.slice(0,7)===key(y,m,1).slice(0,7);
}
/* the round mark springs from the last day to the new one */
function knob(move){
  var g=document.querySelector('.calg:not(.out)'),s=g&&g.querySelector('.calsel'),b=g&&g.querySelector('[data-k="'+dkey(C.sel)+'"]');if(!s)return;
  if(!b){s.style.opacity=0;return;}
  s.style.transition=move&&!still?'':'none';s.style.opacity=1;s.style.transform='translate('+(b.offsetLeft+b.offsetWidth/2-21)+'px,'+(b.offsetTop+b.offsetHeight/2-21)+'px)';s.classList.toggle('td',b.classList.contains('td'));
  if(!move)s.offsetWidth;
}
function scene(celebrate){
  var l=on(C.sel),x=l[C.which%Math.max(1,l.length)],bg=document.getElementById('calbg'),f=l.filter(function(e){return e.effect;});
  if(!C.which)x=f[0]||l[0];
  var card=document.getElementById('cal');card.classList.toggle('lit',!!(x&&x.bg));
  if(x&&x.bg)bg.style.background=x.bg;
  if(celebrate)play(x,document.querySelector('.calg:not(.out) [data-k="'+dkey(C.sel)+'"]'));
  var t=C.sel,nx=coming(t,1)[0],n=nx?Math.round((nx.t-t)/864e5):0;
  document.getElementById('calfoot').innerHTML='<strong style="color:'+(x?x.color:'#EDEBFA')+'">'+t.getDate()+'</strong><div><small>'+DAYS[t.getDay()]+(hijriText(t)?' · '+hijriText(t):'')+'</small><p>'+
    (x?'<span style="color:'+x.color+'">'+icon(x.icon,20)+'</span><span class="t">'+esc(x.title)+'</span>'+(l.length>1?'<em>+'+(l.length-1)+'</em>':''):nx?'<span class="t">'+esc(nx.x.title)+' <em>'+(n===1?'the day after':n+' days later')+'</em></span>':'Nothing planned')+'</p></div>'+
    (f.length?'<button class="calb" data-cal="again" aria-label="'+(f.length>1?'Celebrate the next one':'Celebrate again')+'">'+line('again',18)+'</button>':'');
}
/* right side: what is on the chosen day, and the notes */
function side(){
  var t=C.sel,l=on(t,true),n=daysTo(t),e=C.edit;
  document.getElementById('calday').innerHTML='<div class="cdh"><h3>'+DAYS[t.getDay()].slice(0,3)+', '+t.getDate()+' '+MONTHS[t.getMonth()]+'</h3><span>'+inDays(n)+'</span></div>'+
   '<div class="cdl">'+(l.length?l.map(function(x){return '<div class="cdi" style="--c:'+x.color+'"><span class="ic">'+icon(x.icon,20)+'</span><div><b>'+esc(x.title)+'</b>'+
      (x.note?'<small>'+[x.note.yearly?'Every year':'',x.note.remind?'Reminder on':''].filter(Boolean).join(' · ')+'</small>':x.text?'<small>'+esc(x.text)+'</small>':'')+
      (x.go?'<button class="lnk" data-act="go" data-v="'+x.go+'">'+x.goText+' <span aria-hidden="true">→</span></button>':'')+'</div>'+
      (x.note?'<span class="cda"><button data-cal="edit" data-id="'+x.note.id+'">Edit</button><button class="del" data-cal="del" data-id="'+x.note.id+'">Delete</button></span>':'')+'</div>';}).join(''):'<p class="cd0">Nothing on this day yet.</p>')+'</div>'+
   '<form class="cdf" id="cdf"><label for="cdt">'+(e?'Edit your note':'Add a note')+'</label><input id="cdt" maxlength="80" autocomplete="off" placeholder="Submit the beam drawings" value="'+esc(e?e.text:'')+'">'+
   '<div class="cdo"><div class="sw" role="group" aria-label="Colour">'+SWATCH.map(function(c,i){return '<button type="button" data-cal="col" data-c="'+c+'" style="--c:'+c+'" aria-label="'+['Pink','Lavender','Blue','Green','Yellow'][i]+'" aria-pressed="'+((e?e.color:C.col||SWATCH[0])===c)+'"></button>';}).join('')+'</div>'+
   '<button type="button" class="tg" data-cal="tg" id="cdr" aria-pressed="'+(e?!!e.remind:true)+'">'+line('bell',16)+'Remind me</button><button type="button" class="tg" data-cal="tg" id="cdy" aria-pressed="'+!!(e&&e.yearly)+'">'+line('repeat',16)+'Every year</button></div>'+
   '<div class="cdb">'+(e?'<button type="button" class="ghost" data-cal="cancel">Cancel</button>':'')+'<button class="btn">'+(e?'Save note':'Add note')+'</button></div><p class="cdn">Notes are saved on this PC only.</p></form>';
}
function up(){
  var l=coming(today(),8);
  document.getElementById('calup').innerHTML=l.length?l.map(function(o){return '<button class="tile" data-cal="jump" data-k="'+dkey(o.t)+'" style="--c:'+o.x.color+'"><span class="dt"><b>'+o.t.getDate()+'</b>'+MONTHS[o.t.getMonth()].slice(0,3)+'</span><span class="tx"><b>'+esc(o.x.title)+'</b><small>'+inDays(daysTo(o.t))+'</small></span></button>';}).join(''):'<p class="empty">Nothing coming up with these filters.</p>';
}
function select(t,celebrate){
  var dir=(t.getFullYear()-C.view.getFullYear())*12+t.getMonth()-C.view.getMonth();C.sel=t;C.which=0;C.edit=null;
  if(dir){C.view=new Date(t.getFullYear(),t.getMonth(),1);draw(dir>0?1:-1);}
  else{var g=document.querySelector('.calg:not(.out)');[].forEach.call(g.querySelectorAll('button'),function(b){var s=b.getAttribute('data-k')===dkey(t);b.classList.toggle('on',s);b.setAttribute('aria-pressed',s);b.tabIndex=s?0:-1;});knob(true);document.getElementById('caltd').hidden=dkey(t)===dkey(today());}
  scene(celebrate!==false);side();
}
function turn(n){C.view=new Date(C.view.getFullYear(),C.view.getMonth()+n,1);draw(n);if(sfx)sfx.tick({freq:1300,gain:.015});}
function refresh(){draw(0);scene(false);side();up();}

/* small strip on Home */
function strip(){
  var t=today(),l=on(t,true),nx=coming(t,1,true)[0],x=l[0];
  return '<button class="calstrip tile" data-act="go" data-v="calendar" style="--c:'+(x?x.color:'#C4B5FD')+'"><span class="dt"><small>'+DAYS[t.getDay()].slice(0,3)+'</small><b>'+t.getDate()+'</b></span>'+
   '<span class="tx"><b>'+(x?esc(x.title)+(l.length>1?' <em>+'+(l.length-1)+'</em>':''):'Nothing on today')+'</b><small>'+(nx?'Next: '+esc(nx.x.title)+', '+inDays(daysTo(nx.t)):'')+'</small></span><span class="lnk">Calendar <span aria-hidden="true">→</span></span></button>';
}

document.addEventListener('pointerdown',function(){CalFx.unlock();},true);
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-cal]');if(!b)return;var h=C.host;
  switch(b.getAttribute('data-cal')){
    case 'day':case 'jump':select(unkey(b.getAttribute('data-k')));if(b.classList.contains('tile'))document.getElementById('cal').scrollIntoView({block:'center',behavior:still?'auto':'smooth'});break;
    case 'prev':turn(-1);break;
    case 'next':turn(1);break;
    case 'today':select(today());break;
    case 'snd':C.sound=!C.sound;remember();snd();break;
    case 'again':var l=on(C.sel).filter(function(x){return x.effect;}),all=on(C.sel);if(l.length>1){var cur=C.which?all[C.which]:l[0];C.which=all.indexOf(l[(l.indexOf(cur)+1)%l.length]);}scene(true);break;
    case 'cat':var c=b.getAttribute('data-c');C.off[c]=!C.off[c];remember();b.setAttribute('aria-pressed',!C.off[c]);C.which=0;draw(0);scene(false);up();break;
    case 'col':if(C.edit)C.edit.color=b.getAttribute('data-c');else C.col=b.getAttribute('data-c');[].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-pressed',x===b);});break;
    case 'tg':b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');break;
    case 'edit':C.edit=Object.assign({},h.notes().filter(function(n){return n.id===b.getAttribute('data-id');})[0]);side();document.getElementById('cdt').focus();break;
    case 'cancel':C.edit=null;side();break;
    case 'del':if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Sure?';setTimeout(function(){if(b.isConnected){b.classList.remove('sure');b.textContent='Delete';}},3000);break;}
      h.del(b.getAttribute('data-id'));C.edit=null;C.which=0;refresh();break;
  }
});
document.addEventListener('submit',function(e){
  if(e.target.id!=='cdf')return;e.preventDefault();
  var i=document.getElementById('cdt'),v=i.value.trim();if(!v){i.focus();return;}
  var p=function(id){return document.getElementById(id).getAttribute('aria-pressed')==='true';},x=C.edit;
  C.host.save({id:x?x.id:'',date:x?x.date:dkey(C.sel),text:v,color:x?x.color:C.col||SWATCH[0],remind:p('cdr'),yearly:p('cdy')});C.edit=null;C.which=0;refresh();
});
document.addEventListener('keydown',function(e){
  var b=e.target.closest&&e.target.closest('[data-cal="day"]');if(!b)return;var s={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!s)return;e.preventDefault();
  var t=unkey(b.getAttribute('data-k'));t.setDate(t.getDate()+s);select(t,false);var n=document.querySelector('.calg:not(.out) [data-k="'+dkey(t)+'"]');if(n)n.focus();
});
window.addEventListener('resize',function(){if(document.getElementById('cal'))knob(false);});

window.Calendar={init:function(host){C.host=host;},view:view,mount:mount,strip:strip,refresh:refresh,todayHas:function(){return on(today(),true).length>0;},key:dkey};
})();
