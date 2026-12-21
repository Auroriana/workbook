(function(){const K='ataraxia_perf',root=document.documentElement,L=document.getElementById('perf-lite'),F=document.getElementById('perf-flat');let q={};
try{q=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
function paint(){const fl=!!(q.lite||q.flat);root.classList.toggle('lite',!!q.lite);root.classList.toggle('flat-isl',fl);
 [[L,!!q.lite],[F,fl]].forEach(([b,on])=>{b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false')});F.disabled=!!q.lite}
function save(m){try{localStorage.setItem(K,JSON.stringify(q))}catch(e){}paint();showToast(m)}
L.onclick=()=>{q.lite=!q.lite;save(q.lite?'Light mode on.':'Light mode off.')};
F.onclick=()=>{q.flat=!q.flat;save(q.flat?'Flat island on.':'Flat island off.')};
paint()})();
(function(){const H=document.getElementById('ui-hold'),D=document.getElementById('ui-dots');if(!H||!D)return;
function paint(){[[H,UIP.hold()],[D,UIP.dots()]].forEach(([b,on])=>{b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false')})}
H.onclick=()=>{UIP.set('hold',!UIP.hold());paint();showToast(UIP.hold()?'Hold to open menu on.':'Hold to open menu off.')};
D.onclick=()=>{UIP.set('dots',!UIP.dots());paint();renderPages();showToast(UIP.dots()?'3-dots button shown.':'3-dots button hidden.')};
paint()})();
(function(){const N=document.getElementById('fill-na'),B=document.getElementById('fill-blank');if(!N||!B)return;
const na=()=>(appData.settings||{}).copyFill==='na';
function paint(){const v=na();document.documentElement.classList.toggle('na-on',v);[[N,v],[B,!v]].forEach(([b,on])=>{b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false')})}
window.paintCopyFill=paint;
const set=v=>{appData.settings.copyFill=v;persistLocal();paint();showToast(v==='na'?'Empty variables copy as N/A.':'Empty variables copy as blank spaces.')};
N.onclick=()=>set(na()?'blank':'na');B.onclick=()=>set('blank');
paint()})();
(function(){const B=document.getElementById('ck-lock');if(!B)return;
const on=()=>!!(appData.settings||{}).ckLock;
function paint(){const v=on();B.classList.toggle('on',v);B.setAttribute('aria-checked',v?'true':'false')}
window.paintCkLock=paint;
B.onclick=()=>{appData.settings.ckLock=!on();persistLocal();paint();showToast(on()?'Double-click copy is locked until the checklist is done.':'Checklist lock off.')};
paint()})();
(function(){const B=document.getElementById('doc-skip-open');if(!B)return;
const on=()=>!((appData.settings||{}).skipClearOpen===false);
function paint(){const v=on();B.classList.toggle('on',v);B.setAttribute('aria-checked',v?'true':'false')}
window.paintDocSkipOpen=paint;
B.onclick=()=>{appData.settings.skipClearOpen=!on();persistLocal();paint();if(typeof renderChats==='function'&&appData.activeChapterId===DOC_CHATS_ID)renderChats();showToast(on()?'Opening spiel will not be copied when clearing or closing a chat.':'Opening spiel will be copied when clearing or closing a chat.')};
paint()})();
/* automatic tagging switches (Settings > General > Break reminders). Saved with the workspace, so they sync like the rest of your data */
(function(){const M=window.SmartScheduleManager,T=document.getElementById('auto-tag'),S=document.getElementById('auto-start'),E=document.getElementById('auto-end'),sub=document.getElementById('auto-sub');if(!M||!T||!S||!E||!sub)return;
const A=()=>M.cfg().auto;
function paint(){const a=A();[[T,!!a.on],[S,!!a.start],[E,!!a.end]].forEach(([b,v])=>{b.classList.toggle('on',v);b.setAttribute('aria-checked',v?'true':'false')});sub.hidden=!a.on}
M.paintAuto=paint;
T.onclick=()=>{const a=A();a.on=!a.on;if(a.on&&!a.init){a.start=true;a.end=true;a.init=true}persistLocal();paint();M.evaluate();showToast(a.on?'Automatic tagging on.':'Automatic tagging off.')};
S.onclick=()=>{const a=A();a.start=!a.start;persistLocal();paint();M.evaluate()};
E.onclick=()=>{const a=A();a.end=!a.end;persistLocal();paint();M.evaluate()};
paint()})();
