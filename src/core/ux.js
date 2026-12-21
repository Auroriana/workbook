(function(){
const $=id=>document.getElementById(id);
function hsl2rgb(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0),f(8),f(4)].map(v=>Math.round(v*255))}
function h2x(h,s,l){return'#'+hsl2rgb(h,s,l).map(v=>v.toString(16).padStart(2,'0')).join('')}
function x2h(x){const m=/^#?([0-9a-f]{6})$/i.exec(x||'');if(!m)return null;const n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0,s=0;
 if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return{h:Math.round(h)%360,s:Math.round(s*100),l:Math.round(l*100)}}
function lum(o){const[r,g,b]=hsl2rgb(o.h,o.s,o.l).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b}

/* "#abc", "abc", "#A1B2C3" -> "#a1b2c3"; anything else -> "" */
function normHex(v){const m=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v||'').trim());if(!m)return'';let h=m[1].toLowerCase();if(h.length===3)h=h.split('').map(c=>c+c).join('');return'#'+h}
/* "#rrggbb" -> {h,s,l} with decimals, so the same hex comes back out of h2x (x2h rounds to whole numbers and would drift by 1) */
function hexToHsl(x){const m=/^#([0-9a-f]{6})$/i.exec(x||'');if(!m)return null;const n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0,s=0;
 if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}
 return{h:+(h%360).toFixed(3),s:+(s*100).toFixed(3),l:+(l*100).toFixed(3)}}
/* ---------- color wheel: one ring per color, inner ring first ---------- */
function makeWheel(host,defs,cb,opt){opt=opt||{};
 const n=defs.length,T=n>1?28:34,GAP=6,hole=n>1?36:44,size=2*(hole+n*T+(n-1)*GAP),mid=size/2;
 host.innerHTML='';
 const w=document.createElement('div');w.className='wheel';w.style.width=w.style.height=size+'px';
 const rings=defs.map((d,i)=>{const inner=hole+i*(T+GAP),outer=inner+T,r=document.createElement('div'),k=document.createElement('div');
  r.className='wr';r.style.cssText='--t:'+T+'px;left:'+(mid-outer)+'px;top:'+(mid-outer)+'px;width:'+2*outer+'px;height:'+2*outer+'px';k.className='wk';w.append(r,k);
  return{d,r,k,mid:(inner+outer)/2}});
 const c=document.createElement('div'),cr=hole-8;c.className='wc';c.style.cssText='left:'+(mid-cr)+'px;top:'+(mid-cr)+'px;width:'+2*cr+'px;height:'+2*cr+'px';w.append(c);
 const rows=document.createElement('div');rows.className='wrows';
 const ctl=defs.map(d=>{const row=document.createElement('div');row.className='wrow';
  row.innerHTML='<b>'+(opt.hideName?'':'<i></i><span></span>')+'<input type="text" class="whex" maxlength="7" spellcheck="false" autocomplete="off" placeholder="#RRGGBB"></b><div><label>Saturation</label><input type="range" min="0" max="100"></div><div><label>Lightness</label><input type="range" min="2" max="98"></div>';
  const hx=row.querySelector('.whex'),[sa,li]=row.querySelectorAll('input[type=range]');if(!opt.hideName)row.querySelector('span').textContent=d.name;
  hx.setAttribute('aria-label','Hex code'+(opt.hideName?'':' for '+d.name));/* type or paste a HEX code (3 or 6 digits, # optional) */
  hx.oninput=()=>{const o=hexToHsl(normHex(hx.value));hx.classList.toggle('bad',!o&&hx.value.trim()!=='');if(o){d.h=o.h;d.s=o.s;d.l=o.l;paint();cb()}};
  hx.onfocus=()=>hx.select();hx.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hx.blur()}};hx.onblur=()=>{hx.classList.remove('bad');hx.value=h2x(d.h,d.s,d.l)};
  sa.oninput=()=>{d.s=+sa.value;paint();cb()};li.oninput=()=>{d.l=+li.value;paint();cb()};rows.append(row);return{d,sa,li,hx,dot:row.querySelector('i')}});
 function paint(){
  rings.forEach(o=>{const{h,s,l}=o.d,a=h*Math.PI/180;
   o.r.style.background='conic-gradient('+[0,60,120,180,240,300,360].map(x=>'hsl('+x+' '+s+'% '+l+'%)').join(',')+')';
   o.k.style.left=(mid+Math.sin(a)*o.mid)+'px';o.k.style.top=(mid-Math.cos(a)*o.mid)+'px';o.k.style.background='hsl('+h+' '+s+'% '+l+'%)'});
  const d0=defs[0];c.style.background='hsl('+d0.h+' '+d0.s+'% '+d0.l+'%)';
  ctl.forEach(x=>{const{h,s,l}=x.d;x.sa.value=s;x.li.value=l;
   x.sa.style.background='linear-gradient(90deg,hsl('+h+' 0% '+l+'%),hsl('+h+' 100% '+l+'%))';
   x.li.style.background='linear-gradient(90deg,#000,hsl('+h+' '+s+'% 50%),#fff)';if(x.dot)x.dot.style.background='hsl('+h+' '+s+'% '+l+'%)';
   if(x.hx&&document.activeElement!==x.hx)x.hx.value=h2x(h,s,l)})}
 let act=null;
 const move=e=>{const b=w.getBoundingClientRect();let h=Math.atan2(e.clientX-b.left-mid,-(e.clientY-b.top-mid))*180/Math.PI;if(h<0)h+=360;act.d.h=Math.round(h)%360;paint();cb()};
 w.onpointerdown=e=>{const b=w.getBoundingClientRect(),r=Math.hypot(e.clientX-b.left-mid,e.clientY-b.top-mid);if(r<hole-6)return;
  let best=rings[0];rings.forEach(o=>{if(Math.abs(r-o.mid)<Math.abs(r-best.mid))best=o});act=best;w.setPointerCapture(e.pointerId);move(e);e.preventDefault()};
 w.onpointermove=e=>{if(act)move(e)};w.onpointerup=w.onpointercancel=()=>{act=null};
 host.append(w,rows);paint()}

/* ---------- website theme (Main = background, Accent = buttons, Secondary = highlights) ---------- */
const TK=['--bg','--bg2','--surf','--card','--line','--bar','--txt','--mut','--p','--on-p','--pc','--on-pc','--danger','--lk1','--lk2','--lk1s','--lk2s','--lk-ang','--lk-blur','--lk-fg','--r0','--r1','--r2','--r3','--r4','--r5','--ff','--cs','--sh','--pad-bg','--pad-blur','--pad-fg','--pad-in'];
const clone=o=>o?JSON.parse(JSON.stringify(o)):null;
const RGB=x=>{const n=parseInt(x.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
const HX=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const p=RGB(a),q=RGB(b);return HX(p.map((v,i)=>v+(q[i]-v)*t))};
const LU=x=>{const[r,g,b]=RGB(x).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const CR=(a,b)=>{const x=LU(a),y=LU(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function rd(bg,h,min){/* tinted text that stays readable on bg */
 const dk=LU(bg)<.18,s=dk?22:30;let l=dk?93:8,t=h2x(h,s,l),n=0;
 while(CR(t,bg)<min&&n++<40){l=Math.max(0,Math.min(100,l+(dk?1.5:-1.5)));t=h2x(h,s,l)}return t}
/* every slot the user did not set is worked out from the ones they did */
function derive(c){const o=Object.assign({},c),bg=o.bg||'#f7f6fb',hb=hexToHsl(bg),dk=LU(bg)<.18,
 sh=(x,d)=>{const q=hexToHsl(x);return h2x(q.h,q.s,Math.max(0,Math.min(100,q.l+d)))};
 o.bg=bg;o.bg2=o.bg2||sh(bg,dk?4:-4);o.card=o.card||sh(bg,dk?7:4);o.line=o.line||sh(bg,dk?16:-14);
 o.p=o.p||h2x(hb.h,45,dk?75:46);const hp=hexToHsl(o.p);o.pc=o.pc||h2x(hp.h,hp.s*.6,dk?26:90);
 o.txt=o.txt||rd(bg,hb.h,9);o.mut=o.mut||mix(o.txt,bg,.38);
 o.onp=o.onp||rd(o.p,hp.h,4.5);o.onpc=o.onpc||rd(o.pc,hexToHsl(o.pc).h,4.5);
 o.danger=o.danger||(dk?'#f2b8b5':'#b3261e');return o}
function migrate(t){if(t.v)return t;const m=t.main,a=t.accent,s=t.second;return{v:2,c:{bg:h2x(m.h,m.s,m.l),p:h2x(a.h,a.s,a.l),pc:h2x(s.h,s.s,s.l)},lock:null,ui:{}}}
const FF={serif:['Serif (Georgia)','Georgia,"Times New Roman",serif'],classic:['Classic (Times)','"Times New Roman",Times,serif'],book:['Book (Palatino)','"Palatino Linotype",Palatino,"Book Antiqua",serif'],slab:['Slab','Rockwell,"Roboto Slab","Courier New",serif'],mono:['Mono','ui-monospace,Consolas,"Courier New",monospace'],type:['Typewriter','"Courier New",Courier,monospace'],round:['Rounded','"Trebuchet MS","Segoe UI",system-ui,sans-serif'],verdana:['Verdana','Verdana,Geneva,sans-serif'],tahoma:['Tahoma','Tahoma,Geneva,sans-serif'],humanist:['Humanist','"Gill Sans","Gill Sans MT",Calibri,"Trebuchet MS",sans-serif'],geo:['Geometric','"Century Gothic","Avenir Next",Futura,"Trebuchet MS",sans-serif'],cond:['Condensed','"Arial Narrow","Roboto Condensed","Helvetica Neue",sans-serif'],clean:['Arial','Arial,Helvetica,sans-serif'],casual:['Casual','"Comic Sans MS","Chalkboard SE","Comic Neue",cursive'],script:['Script','"Segoe Script","Brush Script MT","Lucida Handwriting",cursive'],impact:['Bold display','Impact,"Arial Black","Helvetica Neue",sans-serif']};
const OVR=['bg','bg2','card','line','txt','mut','p','pc','danger'];
function fromPrime(t){const x=hexToHsl(normHex(t.prime)||'#7a5af8'),h=x.h,s=Math.max(10,x.s),m=t.mode||'light',dk=m!=='light',L=(v,a,b)=>Math.min(b,Math.max(a,v)),k=Math.max(0,Math.min(3,+t.tint||0)),Q=v=>Math.min(100,v),c={};
 /* k = how strongly the prime color tints the surfaces: 0 soft, 1 rich, 2 bold, 3 max */
 if(m==='light'){c.bg=h2x(h,Q(s*(.5+.34*k)),97-2.6*k);c.bg2=h2x(h,Q(s*(.4+.34*k)),93-3.2*k);c.card=k?h2x(h,Q(s*.45*k),100-1.2*k):'#ffffff';c.line=h2x(h,Q(s*(.25+.2*k)),84-4*k);c.pc=h2x(h,Q(s*(.55+.3*k)),90-4.5*k)}
 else if(m==='dark'){c.bg=h2x(h,Q(s*(.22+.22*k)),10+k*.6);c.bg2=h2x(h,Q(s*(.22+.22*k)),13+k);c.card=h2x(h,Q(s*(.22+.22*k)),17+k*1.2);c.line=h2x(h,Q(s*(.15+.2*k)),29+k);c.pc=h2x(h,Q(s*(.4+.25*k)),27+k*1.5)}
 else{c.bg='#000000';c.bg2=k?h2x(h,Q(s*.5*k),4+k):'#0b0b0c';c.card=k?h2x(h,Q(s*.45*k),7+k*1.3):'#141416';c.line=k?h2x(h,Q(s*.3*k),17+k*2):'#2a2a2e';c.pc=h2x(h,Q(s*(.4+.25*k)),20+k*2)}
 c.p=h2x(h,s,dk?L(x.l,47,62):L(x.l,30,50));
 const ls=Math.max(55,Math.min(95,s*.95)),lk={c1:h2x(h,ls,m==='light'?34:m==='dark'?24:14),c2:h2x(h,ls,m==='light'?16:m==='dark'?10:4),ang:160,a:.8,blur:36};
 const ov=t.over||{};OVR.forEach(q=>{const v=normHex(ov[q]);if(v)c[q]=v});/* fine-tuned colors win over the built ones */
 return{v:2,c,lock:Object.assign(lk,t.lock||{}),ui:t.ui||{}}}
window.applyCustom=function(t,force){if(window.__themeEdit&&!force)return;if(!force)applyIsland(appData.settings.isl);const r=document.documentElement,set=(k,v)=>r.style.setProperty(k,v);
 TK.forEach(k=>r.style.removeProperty(k));r.classList.remove('pad-glass','pad-color');if(!t)return;if(t.v===3){r.classList.toggle('dark',t.mode!=='light');r.classList.toggle('black',t.mode==='black');t=fromPrime(t)}else t=migrate(t);
 const d=derive(t.c||{}),dk=LU(d.bg)<.18,rg=(x,a)=>'rgb('+RGB(x).join(' ')+'/'+a+')';
 set('--bg',d.bg);set('--bg2',d.bg2);set('--surf',h2x(hexToHsl(d.bg2).h,hexToHsl(d.bg2).s,Math.max(0,Math.min(100,hexToHsl(d.bg2).l+(dk?4:-3)))));
 set('--card',d.card);set('--line',d.line);set('--bar',rg(d.bg2,.92));set('--txt',d.txt);set('--mut',d.mut);
 set('--p',d.p);set('--on-p',d.onp);set('--pc',d.pc);set('--on-pc',d.onpc);set('--danger',d.danger);set('--h',Math.round(hexToHsl(d.p).h));
 const L=t.lock;if(L){const mid=mix(L.c1,L.c2,.5);set('--lk1',rg(L.c1,L.a));set('--lk2',rg(L.c2,L.a));set('--lk1s',L.c1);set('--lk2s',L.c2);
  set('--lk-ang',L.ang+'deg');set('--lk-blur',L.blur+'px');set('--lk-fg',normHex(L.fg)||(CR('#ffffff',mid)>=CR('#1d1b20',mid)?'#ffffff':'#1d1b20'))}
 const U=t.ui||{},R={sharp:[6,6,6,10,4,4],soft:[999,30,26,34,18,22]}[U.rad];
 if(R)R.forEach((v,i)=>set('--r'+i,v+'px'));if(U.fc){const n=String(U.fc).replace(/[^\w \-]/g,'').trim();if(n)set('--ff','"'+n+'",system-ui,sans-serif')}else if(U.ff&&FF[U.ff])set('--ff',FF[U.ff][1]);if(U.cs)set('--cs',U.cs+'px');
 const pm=U.pad==='glass'||U.pad==='color'?U.pad:'';r.classList.toggle('pad-glass',pm==='glass');r.classList.toggle('pad-color',pm==='color');
 if(pm){const pcol=normHex(U.padc)||(pm==='glass'?'#ffffff':d.pc),pa=(U.pada!=null?+U.pada:pm==='glass'?30:100)/100,pef=mix(d.bg2,pcol,pa),pfg=CR('#ffffff',pef)>=CR('#1d1b20',pef)?'#ffffff':'#1d1b20';
  set('--pad-bg',rg(pcol,pa));set('--pad-fg',pfg);set('--pad-in',pfg==='#ffffff'?'rgb(255 255 255/.16)':'rgb(0 0 0/.08)');if(pm==='glass')set('--pad-blur',(U.padb!=null?+U.padb:14)+'px')}
 if(U.sh)set('--sh',{soft:'0 2px 10px rgba(0,0,0,.14)',strong:'0 6px 22px rgba(0,0,0,.32)'}[U.sh])};
/* starter presets: name : background, background 2, card, accent, highlight [, lock top, lock bottom] */
const ISH={soft:[18,20],sharp:[8,10]};
const fxOK=()=>{try{return localStorage.getItem('ataraxia_fx_ok')==='1'}catch(e){return false}};/* this device has been unlocked with the master key */
window.applyIsland=function(I){I=I||{};const rt=$('isl-root'),r=document.documentElement,set=(k,v)=>r.style.setProperty(k,v);
 ['--isl-near','--isl-late','--isl-ok','--isl-radius','--isl-radius-open','--isl-bg','--isl-blur','--fx-c','--fx-o','--fx-d','--fx-s','--fx-t'].forEach(k=>r.style.removeProperty(k));
 if(I.warn)set('--isl-near',I.warn);if(I.late)set('--isl-late',I.late);if(I.ok)set('--isl-ok',I.ok);
 if(ISH[I.shape]){set('--isl-radius',ISH[I.shape][0]+'px');set('--isl-radius-open',ISH[I.shape][1]+'px')}
 const clr=I.glass==='clear';
 if(I.tint||I.ta!=null||clr)set('--isl-bg','rgb('+RGB(normHex(I.tint)||'#ffffff').join(' ')+'/'+((I.ta!=null?I.ta:clr?3:10)/100)+')');
 if(I.blur!=null||clr)set('--isl-blur',(I.blur!=null?I.blur:2)+'px');
 r.classList.toggle('isl-liquid',I.glass==='liquid');
 if(rt)rt.classList.remove('fx-on');
 const dm=$('isl-dm');if(dm)dm.setAttribute('scale',I.glass==='liquid'?(I.ls||28):0)};
applyIsland(appData.settings.isl);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const FAMS={};`Red:Vivid e60000|Crimson d1122a|Scarlet ff2a1a|Cherry c8102e|Ruby aa001e|Blood 7f0000|Poppy e8281e|Fire ff3b1f|Lava d63a14
Orange:Tangerine f97316|Amber f5a524|Sunset f06a1d|Copper c8743a|Apricot ffa94d|Rust c2410c|Ember e8590c
Yellow:Gold d4af37|Lemon e6c200|Honey e9a820|Mustard c9a227|Sand d9c08a|Butter f2d45c|Citrine e4c800
Green:Forest 2f9e5b|Emerald 10b981|Moss 6b8f2a|Lime 84cc16|Sage 8fae8b|Matcha 7aa33a|Jade 00a86b
Teal:Teal 14b8a6|Mint 2dd4bf|Lagoon 0d9488|Seafoam 5eead4|Peacock 0f8b8d|Aqua 22d3ee
Blue:Ocean 0b6fa4|Sky 38bdf8|Royal 2563eb|Cobalt 0047ab|Denim 4a6fa5|Navy 1e3a8a|Ice 7dd3fc
Purple:Indigo 4f46e5|Violet 7c3aed|Lavender 9f8cf8|Grape 7e22ce|Amethyst 9966cc|Plum 8e4585|Orchid b565d9
Pink:Sakura f5a3c0|Magenta d946ef|Fuchsia c026d3|Blush f4a7b9|Hot pink ec4899|Peach ff8fa3
Neutral:Graphite 6b7280|Slate 64748b|Stone 8a8578|Silver a1a1aa|Charcoal 52525b|Ash 9ca3af`.split('\n').forEach(l=>{const i=l.indexOf(':');FAMS[l.slice(0,i)]=l.slice(i+1).split('|').map(x=>{x=x.trim();const j=x.lastIndexOf(' ');return[x.slice(0,j),'#'+x.slice(j+1)]})});
let prev=null,prevI,cur=null,S=null,R=[],fam='Purple',wh=null;
function setTab(t){document.querySelectorAll('#stabs button').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});document.querySelectorAll('.tp').forEach(p=>p.classList.toggle('on',p.dataset.t===t))}
$('stabs').onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t)};
$('stabs').addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 const bs=[...document.querySelectorAll('#stabs button')];const i=bs.indexOf(document.activeElement);if(i<0)return;
 e.preventDefault();const next=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];next.focus();setTab(next.dataset.t);
});
function endTheme(){window.__themeEdit=false;$('thpanel').hidden=true;$('lkprev').hidden=true;openModal('settings-modal');setTab('look')}
function go(){cur={v:3,prime:S.prime,mode:S.mode,tint:S.tint||undefined,over:Object.keys(S.over).length?Object.assign({},S.over):undefined,lock:Object.keys(S.lock).length?Object.assign({},S.lock):undefined,ui:Object.assign({},S.ui)};
 applyCustom(cur,true);appData.settings.isl=Object.keys(S.isl).length?clone(S.isl):undefined;applyIsland(S.isl);R.forEach(f=>f())}
const lk=()=>fromPrime({prime:S.prime,mode:S.mode,tint:S.tint}).lock;
const eff=k=>derive(fromPrime({prime:S.prime,mode:S.mode,tint:S.tint,over:S.over}).c)[k];
const uiSet=(k,v)=>{if(v)S.ui[k]=v;else delete S.ui[k]},iSet=(k,v)=>{if(v)S.isl[k]=v;else delete S.isl[k]},lSet=(k,v)=>{if(v)S.lock[k]=v;else delete S.lock[k]};
/* compact rows: a group is a rounded card, every setting is one line (label on the left, controls on the right) */
function grp(p,t){const g=mk('div','tgrp');if(t)g.append(mk('div','tgt',t));p.append(g);return g}
function row(g,t,tip){const r=mk('div','trow'),l=mk('label','',t),c=mk('div','ctl');if(tip)r.title=tip;r.append(l,c);g.append(r);return{r,c}}
function seg(g,t,opts,get,put){const{c}=row(g,t),bs=opts.map(([v,x])=>{const b=mk('button','btn xs out',x);b.type='button';b.onclick=()=>{put(v);go()};c.append(b);return[v,b]});
 R.push(()=>bs.forEach(([v,b])=>{const on=get()===v;b.classList.toggle('fill',on);b.classList.toggle('out',!on)}))}
function sel(g,t,opts,get,put){const{c}=row(g,t),s=mk('select');s.style.cssText='width:100%;height:32px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--txt);padding:0 10px';
 opts.forEach(([v,x])=>{const o=mk('option','',x);o.value=v;if(FF[v])o.style.fontFamily=FF[v][1];s.append(o)});s.onchange=()=>{put(s.value);go()};c.append(s);R.push(()=>{s.value=get()})}
function rng(g,t,mn,mx,st,get,put,fmt){const{c}=row(g,t),i=mk('input'),o=mk('span','tv');i.type='range';i.min=mn;i.max=mx;i.step=st;i.setAttribute('aria-label',t);i.oninput=()=>{put(+i.value);go()};c.append(i,o);R.push(()=>{i.value=get();o.textContent=fmt?fmt(+i.value):i.value})}
/* color row: an optional "automatic" swatch, a few quick colors, and a rainbow swatch that opens the color wheel (with sliders and a HEX box) right under the row */
function pick(g,t,get,put,pre,o){o=o||{};const{r,c}=row(g,t,o.tip),box=mk('div','cpick'),hw=mk('div','cw');hw.hidden=true;c.append(box);r.append(hw);
 const sw=(cls,col,ti)=>{const b=mk('button','csw '+cls);b.type='button';b.title=ti;b.setAttribute('aria-label',t+': '+ti);if(col)b.style.background=col;box.append(b);return b},items=[];
 if(o.auto){const b=sw('def','',o.auto);b.onclick=()=>{put('');go();if(!hw.hidden)wheel()};items.push([b,v=>!v])}
 pre.forEach(col=>{const b=sw('',col,col);b.onclick=()=>{put(col);go();if(!hw.hidden)wheel()};items.push([b,v=>v===col])});
 const cu=sw('custom','','Custom color (color wheel)');
 const wheel=()=>{const x=hexToHsl(normHex(get())||normHex(o.fb&&o.fb())||'#888888'),d={name:t,h:x.h,s:x.s,l:x.l};makeWheel(hw,[d],()=>{put(h2x(d.h,d.s,d.l));go()},{hideName:true})};
 cu.onclick=()=>{hw.hidden=!hw.hidden;if(!hw.hidden)wheel();R.forEach(f=>f())};
 R.push(()=>{const v=normHex(get());items.forEach(([b,f])=>b.classList.toggle('on',f(v)));const cust=!!v&&!pre.includes(v);cu.classList.toggle('on',cust||!hw.hidden);cu.style.background=cust?v:''})}
const OVK=[['bg','Background'],['bg2','Sidebar & bar'],['card','Cards'],['line','Lines'],['txt','Text'],['mut','Muted text'],['p','Accent'],['pc','Highlight'],['danger','Alert']];
function tune(p){const g=grp(p,'Fine-tune colors'),r=mk('div','trow blk'),box=mk('div','tchips'),hw=mk('div','cw'),info=mk('div','tcr');hw.hidden=true;let open='';r.append(box,hw,info);g.append(r);
 OVK.forEach(([k,n])=>{const b=mk('button','btn xs out'),dot=mk('i'),x=mk('span','tx','\u21ba');b.type='button';x.setAttribute('role','button');x.title='Reset '+n;x.hidden=true;b.append(dot,n,x);
  x.onclick=e=>{e.stopPropagation();delete S.over[k];if(open===k){open='';hw.hidden=true}go()};
  b.onclick=()=>{if(open===k){open='';hw.hidden=true;R.forEach(f=>f());return}open=k;hw.hidden=false;const o=hexToHsl(eff(k)),d={name:n,h:o.h,s:o.s,l:o.l};makeWheel(hw,[d],()=>{S.over[k]=h2x(d.h,d.s,d.l);go()},{hideName:true});R.forEach(f=>f())};
  box.append(b);R.push(()=>{dot.style.background=eff(k);x.hidden=!S.over[k];b.classList.toggle('fill',open===k);b.classList.toggle('out',open!==k)})});
 R.push(()=>{const c1=CR(eff('txt'),eff('bg')),c2=CR(eff('onp'),eff('p')),f=(n,v)=>{const s=mk('span','',n+' '),b=mk('b',v<4.5?'bad':'',v.toFixed(1)+':1');s.append(b);return s};info.textContent='';info.append(f('Text',c1),' \u00b7 ',f('Button',c2),v4(c1,c2)?'':'  (below 4.5:1 is hard to read)')});
 const v4=(a,b)=>a>=4.5&&b>=4.5;
 const rs=mk('button','btn xs tone','Reset fine-tuning');rs.type='button';rs.style.margin='8px 0 6px';rs.onclick=()=>{S.over={};open='';hw.hidden=true;go()};r.append(rs)}
function presets(p){const g=grp(p,'Presets'),r=mk('div','trow blk'),fr=mk('div','seg'),gr=mk('div','thp'),fb={};fr.style.marginBottom='8px';r.append(fr,gr);g.append(r);let key='';
 Object.keys(FAMS).forEach(f=>{const b=mk('button','btn xs out',f);b.type='button';b.onclick=()=>{fam=f;go()};fr.append(b);fb[f]=b});
 R.push(()=>{Object.keys(fb).forEach(f=>{fb[f].classList.toggle('fill',f===fam);fb[f].classList.toggle('out',f!==fam)});
  const k=fam+'|'+S.mode;if(k===key)return;key=k;gr.textContent='';
  FAMS[fam].forEach(([n,c])=>{const b=mk('button'),i=mk('i'),d=derive(fromPrime({prime:c,mode:S.mode,tint:2}).c);b.type='button';b.title=n;
   i.style.background='linear-gradient(90deg,'+d.bg+' 0 24%,'+d.card+' 24% 42%,'+d.pc+' 42% 60%,'+d.p+' 60%)';b.append(i,n);
   b.onclick=()=>{S.prime=c;S.tint=2;S.over={};go();drawWheel()};gr.append(b)})})}
function drawWheel(){const o=hexToHsl(S.prime),d={name:'Prime',h:o.h,s:o.s,l:o.l};makeWheel(wh,[d],()=>{S.prime=h2x(d.h,d.s,d.l);go()},{hideName:true})}
const P_WARN=['#ffd60a','#ff9f0a','#ff6b35','#fff176'],P_LATE=['#ff453a','#e11d2e','#ff2d55','#b3001b'],P_OK=['#30d158','#00e5a0','#a3e635','#64b5f6'],
 P_LILY=['#c62d33','#e11d2e','#ff4d4d','#ff8fa3','#ffffff','#000000','#ffd60a','#a855f7'],P_OUT=['#ffffff','#000000','#5a0b10','#ffe5e5'],P_TINT=['#ffffff','#000000','#ffe5e5','#dbeafe','#f3e8ff'],
 P_LK=['#7f1d1d','#b91c1c','#1e3a8a','#4c1d95','#065f46','#0f172a','#9d174d'],P_LKF=['#ffffff','#1d1b20','#ffe9e9','#fff7d6'];
function tickPrev(){const d=new Date(),a=localStorage.getItem('ataraxia_avatar'),av=$('lkp-av');
 $('lkp-c').textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}).replace(/\s?[ap]\.?m\.?$/i,'');$('lkp-d').textContent=d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
 $('lkp-u').textContent=localStorage.getItem('ataraxia_last')||'username';
 if(a&&/^data:image\//.test(a)){av.style.background='url('+a+') center/cover'}else av.style.background=''}
setInterval(()=>{if(!$('lkprev').hidden)tickPrev()},5000);
function build(){const H=$('thwheel');H.textContent='';R=[];
 const bar=mk('div','stabs tt'),names=['Colors','Style','Lock screen','Island'],panes=names.map(()=>mk('div','tpane'));
 const show=i=>{[...bar.children].forEach((x,j)=>x.classList.toggle('on',j===i));panes.forEach((q,j)=>q.style.display=j===i?'flex':'none');$('lkprev').hidden=i!==2;if(i===2)tickPrev()};
 names.forEach((n,i)=>{const b=mk('button','',n);b.type='button';b.onclick=()=>show(i);bar.append(b)});
 H.append(bar,...panes);const[A,B,C,D]=panes;let g;
 /* Colors */
 g=grp(A,'Theme');
 seg(g,'Mode',[['light','Light'],['dark','Dark'],['black','Black']],()=>S.mode,v=>{if(v!==S.mode)S.over={};S.mode=v});
 seg(g,'Tint',[['0','Soft'],['1','Rich'],['2','Bold'],['3','Max']],()=>String(S.tint||0),v=>{S.tint=+v});
 g=grp(A,'Prime color');{const r=mk('div','trow blk');wh=mk('div');r.append(wh);g.append(r);drawWheel()}
 presets(A);tune(A);
 /* Style */
 g=grp(B,'Shape & type');
 seg(g,'Corners',[['','Default'],['sharp','Sharp'],['soft','Soft']],()=>S.ui.rad||'',v=>uiSet('rad',v));
 seg(g,'Shadow',[['','None'],['soft','Soft'],['strong','Strong']],()=>S.ui.sh||'',v=>uiSet('sh',v));
 rng(g,'Text size',13,18,1,()=>S.ui.cs||15,v=>{S.ui.cs=v},v=>v+' px');
 sel(g,'Font',[['','System default']].concat(Object.entries(FF).map(([k,v])=>[k,v[0]])),()=>S.ui.fc?'':(S.ui.ff||''),v=>{delete S.ui.fc;uiSet('ff',v)});
 g=grp(B,'Documentation scratch pad');
 seg(g,'Look',[['','Default'],['glass','Frosted glass'],['color','Colored']],()=>S.ui.pad||'',v=>{if(v!==(S.ui.pad||''))delete S.ui.pada;uiSet('pad',v)});
 {const n0=g.children.length;
  pick(g,'Color',()=>S.ui.padc||'',v=>{if(v)S.ui.padc=v;else delete S.ui.padc},['#ffffff','#000000','#fde68a','#bfdbfe','#bbf7d0','#fbcfe8','#ddd6fe','#fecaca'],{auto:'Default',fb:()=>S.ui.pad==='color'?eff('pc'):'#ffffff'});
  rng(g,'Opacity',5,100,5,()=>S.ui.pada==null?(S.ui.pad==='glass'?30:100):S.ui.pada,v=>{S.ui.pada=v},v=>v+'%');
  rng(g,'Frost',0,40,1,()=>S.ui.padb==null?14:S.ui.padb,v=>{S.ui.padb=v},v=>v+' px');
  const pc=[...g.children].slice(n0);
  R.push(()=>{const m=S.ui.pad||'';pc.forEach((n,i)=>{n.style.display=(i===2?m==='glass':!!m)?'':'none'})})}
 /* Lock screen (a live preview floats on the left while this tab is open) */
 g=grp(C,'Gradient');
 pick(g,'Top',()=>S.lock.c1||'',v=>lSet('c1',v),P_LK,{auto:'Match theme',fb:()=>lk().c1});
 pick(g,'Bottom',()=>S.lock.c2||'',v=>lSet('c2',v),P_LK,{auto:'Match theme',fb:()=>lk().c2});
 pick(g,'Text',()=>S.lock.fg||'',v=>lSet('fg',v),P_LKF,{auto:'Auto contrast',fb:()=>'#ffffff'});
 rng(g,'Opacity',40,100,5,()=>Math.round((S.lock.a==null?.8:S.lock.a)*100),v=>{S.lock.a=v/100},v=>v+'%');
 rng(g,'Blur',0,60,2,()=>S.lock.blur==null?lk().blur:S.lock.blur,v=>{S.lock.blur=v},v=>v+' px');
 rng(g,'Angle',0,360,5,()=>S.lock.ang==null?160:S.lock.ang,v=>{S.lock.ang=v},v=>v+'\u00b0');
 {const b=mk('button','btn tone xs','Match prime color');b.type='button';b.style.margin='8px 0 6px';b.onclick=()=>{S.lock={};go()};g.append(b)}
 /* Island */
 g=grp(D,'Glass');
 seg(g,'Style',[['','Frosted'],['clear','Clear'],['liquid','Liquid']],()=>S.isl.glass||'',v=>iSet('glass',v));
 seg(g,'Shape',[['','Pill'],['soft','Soft'],['sharp','Sharp']],()=>S.isl.shape||'',v=>iSet('shape',v));
 rng(g,'Frost',0,40,1,()=>S.isl.blur==null?10:S.isl.blur,v=>{S.isl.blur=v},v=>v+' px');
 pick(g,'Tint',()=>S.isl.tint||'',v=>iSet('tint',v),P_TINT,{auto:'Default',fb:()=>'#ffffff'});
 rng(g,'Tint amount',0,40,1,()=>S.isl.ta==null?10:S.isl.ta,v=>{S.isl.ta=v},v=>v+'%');
 g=grp(D,'Alert colors');
 pick(g,'Heads-up',()=>S.isl.warn||'',v=>iSet('warn',v),P_WARN,{auto:'Default',fb:()=>'#ffd60a'});
 pick(g,'Overbreak',()=>S.isl.late||'',v=>iSet('late',v),P_LATE,{auto:'Default',fb:()=>'#ff453a'});
 pick(g,'Done',()=>S.isl.ok||'',v=>iSet('ok',v),P_OK,{auto:'Default',fb:()=>'#30d158'});
  {const b=mk('button','btn out xs','Reset island');b.type='button';b.style.margin='8px 0 6px';b.onclick=()=>{S.isl={};go()};g.append(b)}
 show(0)}
$('th-open').onclick=()=>{const s=appData.settings,t=s.theme,cl=document.documentElement.classList;prev=clone(t);prevI=clone(s.isl);
 let m=cl.contains('black')?'black':cl.contains('dark')?'dark':'light',pr=h2x(ACCENTS[s.accent]||257,60,52),lock={},ui={},tint=0,over={};
 if(t){if(t.v===3){pr=t.prime;m=t.mode;tint=t.tint||0;over=clone(t.over)||{}}else{const d=derive(t.v?t.c:migrate(clone(t)).c);pr=d.p;m=LU(d.bg)<.18?'dark':'light'}lock=clone(t.lock)||{};ui=Object.assign({},t.ui||{})}
 S={prime:pr,mode:m,tint,over,lock,ui,isl:clone(s.isl)||{}};closeModal('settings-modal');window.__themeEdit=true;$('thpanel').hidden=false;build();go()};
$('th-save').onclick=()=>{appData.settings.theme=cur;persistLocal();endTheme();applyTheme();showToast('Theme saved.')};
$('th-cancel').onclick=()=>{appData.settings.isl=prevI;endTheme();applyTheme()};
$('th-reset').onclick=()=>{delete appData.settings.theme;persistLocal();applyTheme();showToast('Custom theme turned off.')};


/* ---------- board colors: custom swatch opens a wheel ---------- */
window.toggleCW=function(box,key){const par=box.parentElement;let p=par.querySelector('.cw');
 if(p){p.hidden=!p.hidden;if(p.hidden)return}else{p=document.createElement('div');p.className='cw';par.append(p)}
 const d=Object.assign({name:'Color'},x2h(cm[key])||{h:210,s:60,l:key==='bg'?92:60});
 makeWheel(p,[d],()=>{cm[key]=h2x(d.h,d.s,d.l);markPick(key);prevC()},{hideName:true})};

/* ---------- drag chapters up and down ---------- */
const chs=$('chs');
chs.addEventListener('click',e=>{if(e.target.closest('.cgrip')&&!e.target.closest('.fld-ic')){e.stopPropagation();e.preventDefault()}},true);
function reorder(ids){const bid=appData.activeBookId,slots=[];appData.chapters.forEach((c,i)=>{if(c.bookId===bid)slots.push(i)});
 const map=new Map(appData.chapters.filter(c=>c.bookId===bid).map(c=>[c.id,c])),list=ids.map(i=>map.get(i)).filter(Boolean);
 if(list.length!==slots.length||slots.every((s,i)=>appData.chapters[s]===list[i])){renderChapters();return}
 slots.forEach((s,i)=>appData.chapters[s]=list[i]);persistLocal();renderChapters()}
function dropItem(isF,id,t){const arr=isF?appData.folders:appData.chapters,it=arr.find(x=>x.id===id);if(!it)return;
 let pid;if(t.into){pid=t.into;const f=fById(pid);if(f)f.open=true}else pid=t.pid||'';
 if(isF)it.parentId=pid;else it.folderId=pid;
 arr.splice(arr.indexOf(it),1);let at=arr.length;
 if(!t.into&&!t.end&&t.rel&&t.tIsF===isF){const o=arr.find(x=>x.id===(t.rel.dataset.fid||t.rel.dataset.id));if(o)at=arr.indexOf(o)+(t.before?0:1)}
 arr.splice(at,0,it); const siblings=[...appData.folders.filter(x=>x.bookId===appData.activeBookId&&(x.parentId||'')===pid),...appData.chapters.filter(x=>x.bookId===appData.activeBookId&&(x.folderId||'')===pid)].filter(x=>x!==it).map((x,i)=>({x,o:x.navOrder??i})).sort((a,b)=>a.o-b.o).map(v=>v.x); const target=t.rel&&(t.rel.dataset.fid||t.rel.dataset.id);let pos=siblings.findIndex(x=>x.id===target);if(t.into||t.end||pos<0)pos=siblings.length;else if(!t.before)pos++;siblings.splice(pos,0,it);siblings.forEach((x,i)=>x.navOrder=i);persistLocal();renderChapters()}
chs.addEventListener('pointerdown',e=>{const g=e.target.closest('.cgrip');if(!g||e.button>0)return;const row=g.closest('.chip-ch,.fld-row');if(!row)return;e.preventDefault();
 const isF=row.classList.contains('fld-row'),id=isF?row.dataset.fid:row.dataset.id,item=isF?row.parentElement:row,x0=e.clientX,y0=e.clientY,s0=chs.scrollTop;let tgt=null,line=null;
 item.classList.add('drag');chs.classList.add('dragging');item.style.pointerEvents='none';try{g.setPointerCapture(e.pointerId)}catch(_){}
 const hgt=fid=>1+Math.max(0,...appData.folders.filter(f=>f.parentId===fid).map(f=>hgt(f.id)));
 const inside=fid=>{let f=fById(fid),n=0;while(f&&n++<30){if(f.id===id)return true;f=fById(f.parentId)}return false};
 const okInto=pid=>!isF||(!inside(pid)&&fLevel(pid)+hgt(id)<=FLD_MAX);
 const clear=()=>{chs.querySelectorAll('.drop-in').forEach(n=>n.classList.remove('drop-in'));if(line){line.remove();line=null}};
 const aim=(x,y)=>{clear();tgt=null;const hit=document.elementFromPoint(x,y);if(!hit||(hit!==chs&&!chs.contains(hit)))return;
  const t=hit.closest('.fld-row,.chip-ch');
  if(!t||!chs.contains(t)){if(okInto('')){tgt={pid:'',end:true};line=el('div','drop-line');chs.append(line)}return}
  const tr=t.getBoundingClientRect(),f=(y-tr.top)/tr.height,tIsF=t.classList.contains('fld-row');
  if(tIsF&&f>.28&&f<.72){const fid=t.dataset.fid;if(okInto(fid)){tgt={into:fid};t.classList.add('drop-in')}return}
  const before=f<=.5,pid=tIsF?((fById(t.dataset.fid)||{}).parentId||''):((appData.chapters.find(c=>c.id===t.dataset.id)||{}).folderId||'');
  if(!okInto(pid))return;tgt={pid,rel:t,before,tIsF};line=el('div','drop-line');const blk=tIsF?t.parentElement:t;blk.parentElement.insertBefore(line,before?blk:blk.nextSibling)};
 let moved=false;const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>4)moved=true;const r=chs.getBoundingClientRect();if(ev.clientY<r.top+28)chs.scrollTop-=10;else if(ev.clientY>r.bottom-28)chs.scrollTop+=10;
  item.style.transform='translate('+(ev.clientX-x0)+'px,'+(ev.clientY-y0+(chs.scrollTop-s0))+'px)';aim(ev.clientX,ev.clientY)};
 const end=()=>{g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',end);g.removeEventListener('pointercancel',end);
  item.classList.remove('drag');chs.classList.remove('dragging');item.style.transform='';item.style.pointerEvents='';const t=tgt;clear();
  if(!moved&&isF){row.click();return}/* just a click on the icon: open or close the folder */
  if(!t){renderChapters();return}dropItem(isF,id,t)};
 g.addEventListener('pointermove',mv);g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)});
/* ---------- sidebar: drag the edge to resize, collapse to a slim rail (this device only) ---------- */
(function(){const K='ataraxia_side',root=document.documentElement;let st={w:232,c:false};try{st=Object.assign(st,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}},clampW=v=>Math.min(480,Math.max(160,Math.round(+v||232)));
 const paint=()=>{root.style.setProperty('--sidew',clampW(st.w)+'px');document.body.classList.toggle('side-c',!!st.c);const b=$('side-col');if(b){b.setAttribute('aria-expanded',String(!st.c));b.title=st.c?'Expand sidebar (Ctrl+B)':'Collapse sidebar (Ctrl+B)'}};
 const tog=()=>{st.c=!st.c;save();paint()};paint();
 const b=$('side-col'),rz=$('side-rz');if(b)b.onclick=tog;
 if(rz){rz.addEventListener('pointerdown',e=>{e.preventDefault();try{rz.setPointerCapture(e.pointerId)}catch(_){}rz.classList.add('on');const x0=e.clientX,w0=rz.parentElement.getBoundingClientRect().width;
  const mv=ev=>{st.w=clampW(w0+ev.clientX-x0);paint()},up=()=>{rz.classList.remove('on');rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);rz.removeEventListener('pointercancel',up);save()};
  rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up);rz.addEventListener('pointercancel',up)});rz.ondblclick=()=>{st.w=232;save();paint()}}
 addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||String(e.key).toLowerCase()!=='b')return;const a=document.activeElement||{};
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable||!root.classList.contains('unlocked'))return;e.preventDefault();tog()})})();

/* ---------- workspace horizontal scrollbar ---------- */
/* Reveal the bare zoom controls on interaction, then fade them out when idle. */
const zoomControl=$('workspace-zoom'),zoomIsland=$('isl-root');let zoomFrame=0;
let zoomIdle=0;
function revealZoom(){zoomControl.classList.add('visible');clearTimeout(zoomIdle);zoomIdle=setTimeout(()=>zoomControl.classList.remove('visible'),1800)}
['pointerenter','pointermove','pointerdown','input','click'].forEach(type=>zoomControl.addEventListener(type,revealZoom));
zoomControl.addEventListener('pointerleave',()=>{clearTimeout(zoomIdle);zoomIdle=setTimeout(()=>zoomControl.classList.remove('visible'),500)});
/* Keep the controls in the bottom-right, clear of the movable clock. */
function placeZoom(){if(zoomFrame)return;zoomFrame=requestAnimationFrame(()=>{zoomFrame=0;if(zoomControl.hidden)return;
 const z=zoomControl.getBoundingClientRect(),r=zoomIsland.getBoundingClientRect();
 const overlap=!zoomIsland.classList.contains('srch')&&r.bottom>innerHeight/2&&r.right>z.left-10&&r.left<z.right+10;
 zoomControl.style.setProperty('--zoom-bottom',Math.max(30,overlap?innerHeight-r.top+10:30)+'px')})}
addEventListener('resize',placeZoom);
new MutationObserver(placeZoom).observe(zoomIsland,{attributes:true,attributeFilter:['style','class','data-h','data-v']});
new MutationObserver(placeZoom).observe(zoomControl,{attributes:true,attributeFilter:['hidden']});
if(window.ResizeObserver){const zo=new ResizeObserver(placeZoom);zo.observe($('island'));zo.observe(zoomControl)}placeZoom();
const ws=$('ws'),bar=$('hbar'),th=$('hthumb');
let uq=0;function upd(){if(!uq)uq=requestAnimationFrame(()=>{uq=0;updNow()})}
function updNow(){const sw=ws.scrollWidth,cw=ws.clientWidth;if(sw<=cw+1){bar.style.display='none';return}
 bar.style.display='block';const tw=bar.clientWidth-2,tl=Math.max(40,tw*cw/sw);th.style.width=tl+'px';th.style.left=(ws.scrollLeft/(sw-cw))*(tw-tl)+'px'}
ws.addEventListener('scroll',upd);addEventListener('resize',upd);
if(window.ResizeObserver){const ro=new ResizeObserver(upd);ro.observe(ws);ro.observe($('wsc'))}
new MutationObserver(upd).observe($('wsc'),{attributes:true,childList:true,attributeFilter:['style']});
th.addEventListener('pointerdown',e=>{e.preventDefault();th.setPointerCapture(e.pointerId);th.classList.add('on');
 const x0=e.clientX,l0=parseFloat(th.style.left)||0,tw=bar.clientWidth-2,tl=th.offsetWidth,sw=ws.scrollWidth,cw=ws.clientWidth;
 const mv=ev=>{const l=Math.max(0,Math.min(tw-tl,l0+ev.clientX-x0));ws.scrollLeft=l/(tw-tl)*(sw-cw)};
 const up=()=>{th.classList.remove('on');th.removeEventListener('pointermove',mv);th.removeEventListener('pointerup',up);th.removeEventListener('pointercancel',up)};
 th.addEventListener('pointermove',mv);th.addEventListener('pointerup',up);th.addEventListener('pointercancel',up)});
bar.addEventListener('pointerdown',e=>{if(e.target!==bar)return;const r=th.getBoundingClientRect();ws.scrollBy({left:(e.clientX<r.left?-1:1)*ws.clientWidth*.8,behavior:'smooth'})});
upd();
if(appData&&appData.settings&&appData.settings.theme)applyCustom(appData.settings.theme);
})();
