/* ---- GLOBAL SEARCH: "/" opens it from anywhere (not while typing, locked, or with a pop-up open). Esc closes. Titles are ranked first; pick a book tab, then a chapter, to see every word match and where it is ---- */
(function(){
const root=$('isl-root'),scrim=$('isl-scrim'),q=$('isl-q'),sr=$('isl-sr'),tabsEl=$('isl-tabs'),chsEl=$('isl-chs'),capEl=$('isl-chcap'),hitsEl=$('isl-hits');
if(!root||!q)return;
let pend=false,on=false,sel='',chapF='',res=null,re=null,tm=0,ft=0,cur=-1;
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),ready=()=>typeof appData!=='undefined'&&appData&&Array.isArray(appData.pages);
const locked=()=>{const l=$('lock');if(!l)return false;const c=getComputedStyle(l);return c.visibility!=='hidden'&&c.opacity!=='0'};
const tag=t=>{const s=el('span','tg');s.textContent=t;return s};
const fpath=c=>{const o=[];let f=c&&(appData.folders||[]).find(x=>x.id===c.folderId),n=0;while(f&&n++<30){o.unshift(f.name);f=(appData.folders||[]).find(x=>x.id===f.parentId)}return o.join(' \u203a ')};/* folders a chapter sits in */
function flip(change){/* the island slides between its corner and the centre instead of jumping */
 const a=root.getBoundingClientRect();change();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const b=root.getBoundingClientRect(),s=root.style;s.transition='none';s.translate=(a.left-b.left)+'px '+(a.top-b.top)+'px';void root.offsetWidth;
 s.transition='translate var(--isl-dur) var(--isl-ease)';s.translate='0px 0px';clearTimeout(ft);ft=setTimeout(()=>{s.transition='';s.translate=''},750)}
function open(){const M=window.SmartScheduleManager;if(on||locked()||!ready()||(M&&M.open==='edit'))return;on=true;
 if(M&&M.open==='panel'){M.open='';M.evaluate()}
 window.TeamChat?.close();window.Mail?.close();flip(()=>{root.classList.add('srch');scrim.classList.add('on')});sel='';chapF='';q.value='';sr.classList.remove('on');q.focus({preventScroll:true})}
window.openSearch=open;/* the magnifier next to Workspace */
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&String(e.key).toLowerCase()==='k'&&!locked()){e.preventDefault();open()}});/* Ctrl+K opens the same search */
function close(){if(!on)return;on=false;clearTimeout(tm);q.blur();
 flip(()=>{root.classList.remove('srch');scrim.classList.remove('on');sr.classList.remove('on')});
 setTimeout(()=>{if(!on){q.value='';res=null}},800)}
function mk(t,r){r=r||re;const f=document.createDocumentFragment();let l=0,m;r.lastIndex=0;
 while((m=r.exec(t))){if(!m[0]){r.lastIndex++;continue}if(m.index>l)f.append(t.slice(l,m.index));const k=document.createElement('mark');k.textContent=m[0];f.append(k);l=m.index+m[0].length}
 if(l<t.length)f.append(t.slice(l));return f}
function occ(t,r){r=r||re;const o=[];let m;r.lastIndex=0;while((m=r.exec(t))){if(!m[0]){r.lastIndex++;continue}o.push({i:m.index,n:m[0].length})}return o}
const distinct=(t,k)=>{const l=t.toLowerCase();return k.filter(x=>l.includes(x)).length};
function search(raw){
 const toks=[...new Set(raw.toLowerCase().split(/\s+/).filter(Boolean))].sort((a,b)=>b.length-a.length);
 re=new RegExp(toks.map(rx).join('|'),'gi');
 const gs=appData.books.map(b=>({id:b.id,name:b.name,hits:[]})),docs={id:'__docs__',name:'Docs',hits:[]},cont={};
 (appData.containers||[]).forEach(k=>{cont[k.id]=k.name});
 const chOf=id=>appData.chapters.find(c=>c.id===id)||DOC_CHAPS.find(c=>c.id===id);
 const gOf=c=>c.bookId?gs.find(g=>g.id===c.bookId):(isDoc(c.id)&&c.id!==DOC_CHATS_ID?docs:null);
 const words=raw.toLowerCase().split(/\s+/).filter(Boolean),allCh=appData.chapters.concat(DOC_LIB);let sc=null,best=0,rest=[],rre=null,off=0,bsc=null;
 /* leading words that exactly match a chapter name = that chapter is the scope; the remaining words are searched inside it first */
 /* a leading book name ("asc general recap") narrows the chapter scope to that book */
 appData.books.forEach(b=>{const bw=b.name.toLowerCase().split(/\s+/).filter(Boolean);if(bw.length&&bw.length<words.length&&bw.length>off&&bw.every((w,i)=>w===words[i])){off=bw.length;bsc=b.id}});
 const scan=(o,only)=>{best=0;sc=null;allCh.forEach(c=>{if(only&&c.bookId!==only)return;const cw=c.name.toLowerCase().split(/\s+/).filter(Boolean),n=cw.length;
  if(n&&o+n<words.length&&n>=best&&cw.every((w,i)=>w===words[o+i])){if(n>best){best=n;sc=new Set()}sc.add(c.id)}})};
 if(bsc){scan(off,bsc);if(!sc){off=0;scan(0,null)}}else scan(0,null);
 if(sc){rest=[...new Set(words.slice(off+best))].sort((a,b)=>b.length-a.length);rre=new RegExp(rest.map(rx).join('|'),'gi')}
 allCh.forEach(c=>{const g=gOf(c);if(!g)return;if(!distinct(c.name+' '+fpath(c),toks))return;const ts=distinct(c.name+' '+fpath(c)+' '+g.name,toks);/* chapter names (and the folders they are in) that match */
  g.hits.push(sc&&sc.has(c.id)?{ch:c,ts:99,cs:0,k:1,lv:3,sc:1,o:3,r:re}:{ch:c,ts,cs:0,k:1,lv:3,r:re})});
 (appData.containers||[]).forEach(k=>{const c=chOf(k.chapterId),g=c&&gOf(c);if(!g)return;/* board names */
  const s=sc&&sc.has(c.id),t0=distinct(k.name,s?rest:toks),ts=s?t0:distinct(k.name+' '+c.name+' '+g.name,toks);if(t0)g.hits.push({b:k,ch:c,ts,cs:0,k:1,lv:2,sc:s?1:0,o:1,r:s?rre:re})});
 appData.pages.forEach(p=>{if(p.isWidget)return;const c=chOf(p.chapterId),g=c&&gOf(c);if(!g)return;
  const vs=p.variants&&p.variants.length?p.variants:[{title:p.title,content:p.content}];
  vs.forEach((v,vi)=>{const title=String(v.title||''),body=String(v.content||''),base={p,vi,ch:c,board:cont[p.containerId]||'',title,body,vn:vs.length>1};
   if(sc&&sc.has(c.id)){const t2=occ(title,rre).length,c2=occ(body,rre);/* inside the scoped chapter: only the remaining words count */
    if(t2||c2.length){g.hits.push(Object.assign(base,{to:t2,co:c2,ts:distinct(title,rest),cs:distinct(body,rest),k:0,sc:1,o:2,r:rre}));return}}
   const to=occ(title).length,co=occ(body);if(!to&&!co.length)return;
   g.hits.push(Object.assign(base,{to,co,ts:distinct(title+' '+c.name+' '+(cont[p.containerId]||'')+' '+g.name,toks),cs:distinct(body,toks),k:0,r:re}))})});
 if(window.WorkbookExcel){const eg={id:'__excel__',name:'Excel',hits:WorkbookExcel.search(raw).map(x=>({excel:x,p:{id:x.id},ch:{id:'__excel__',name:x.sheet},title:x.title,body:x.body,co:occ(x.body),ts:distinct(x.title,toks),cs:distinct(x.body,toks),k:0,r:re}))};gs.push(eg)}
 const chOrd=h=>{const i=appData.chapters.indexOf(h.ch);return i<0?1e9:i};/* same match strength: the chapter higher in the chapter list comes first */
 const all=gs.concat(docs.hits.length?[docs]:[]);/* scoped chapter first (chapter, boards, then pages), then titles, then content */
 all.forEach(g=>g.hits.sort((a,b)=>(b.sc||0)-(a.sc||0)||(a.sc&&b.sc?a.o-b.o:0)||b.ts-a.ts||b.k-a.k||(b.lv||0)-(a.lv||0)||chOrd(a)-chOrd(b)||b.cs-a.cs||(b.co?b.co.length:0)-(a.co?a.co.length:0)));
 /* which book comes first: a book whose name you typed beats everything; then the best match level (chapter, board, page title, page content); then the most matches */
 const low=raw.toLowerCase();
 gs.forEach(g=>{const nm=g.name.toLowerCase().trim(),nw=nm.split(/\s+/).filter(Boolean);
  g.bm=!!nm&&(low.includes(nm)||toks.some(t=>nw.includes(t)||(t.length>=3&&nw.some(w=>w.startsWith(t)))));
  if(g.bm&&!g.hits.length)appData.chapters.filter(c=>c.bookId===g.id).forEach(c=>g.hits.push({ch:c,ts:0,cs:0,k:1,lv:3,r:re}))});/* a book matched by name alone lists its chapters */
 const lvl=g=>g.bm?5:g.hits.reduce((m,h)=>Math.max(m,h.b?3:h.p?(h.to?2:1):4),0),
  tot=g=>g.hits.reduce((n,h)=>n+(h.p?(h.to||0)+(h.co?h.co.length:0):1),0),
  R=new Map(all.map((g,i)=>[g,{l:g.hits.length?lvl(g):0,n:tot(g),i}]));
 all.sort((a,b)=>{const x=R.get(a),y=R.get(b);return y.l-x.l||y.n-x.n||x.i-y.i});
 return all}
function card(h){const d=el('div','isl-hit'),w=el('div','w'),t=el('div','t');d.tabIndex=0;d.setAttribute('role','button');
 if(h.b){w.textContent=h.ch.name;t.append(mk(h.b.name,h.r),tag('Board'))}
 else if(h.p){w.textContent=[fpath(h.ch),h.ch.name,h.board].filter(Boolean).join(' › ');t.append(mk(h.title||'Untitled',h.r));if(h.to)t.append(tag('Page'));if(h.vn)t.append(tag('Variant'))}
 else{w.textContent=[fpath(h.ch),h.ch.description||''].filter(Boolean).join(' · ');t.append(mk(h.ch.name,h.r),tag('Chapter name'))}
 d.append(w,t);const ml=h.body&&h.body.indexOf('\n')>=0;
 (h.co||[]).slice(0,10).forEach(o=>{const pre=h.body.slice(0,o.i),wc=pre.split(/\s+/).filter(Boolean).length,s=Math.max(0,o.i-42),e=Math.min(h.body.length,o.i+o.n+70);
  const txt=(s?'…':'')+h.body.slice(s,e).replace(/\s+/g,' ')+(e<h.body.length?'…':''),r=el('div','isl-oc'),lb=el('em'),sp=el('span');
  lb.textContent='content · '+(ml?'line '+pre.split('\n').length+' · ':'')+'word '+(/\S$/.test(pre)?wc:wc+1);sp.append(mk(txt,h.r));r.append(lb,sp);d.append(r)});
 if(h.co&&h.co.length>10){const m=el('div','isl-oc');m.textContent='+ '+(h.co.length-10)+' more matches in this page';d.append(m)}
 d.onclick=()=>go(h);d.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go(h)}};return d}
function appendResults(list,makeCard){let shown=0;const more=el('button','isl-tb');more.type='button';
 function batch(size){const start=shown,end=Math.min(shown+size,list.length);more.remove();
  for(;shown<end;shown++)hitsEl.append(makeCard(list[shown]));
  if(shown<list.length){more.textContent='Show more ('+Math.min(10,list.length-shown)+')';hitsEl.append(more)}
  return start}
 more.onclick=()=>{const start=batch(10);hitsEl.querySelectorAll('.isl-hit')[start]?.focus({preventScroll:true})};batch(5)}
function paint(explicit){tabsEl.textContent='';chsEl.textContent='';hitsEl.textContent='';hitsEl.scrollTop=0;cur=-1;
 const gs=res,any=gs.some(g=>g.hits.length);
 if(!any){capEl.hidden=true;const n=el('div','isl-p');n.style.padding='6px 4px';n.textContent='No matches for “'+q.value.trim()+'”.';hitsEl.append(n);return}
 let g=explicit?gs.find(x=>x.id===sel):null;if(!g)g=gs.find(x=>x.hits.length)||gs[0];sel=g.id;/* a new search always opens the best-ranked book (the first tab) */
 gs.forEach(x=>{const b=el('button','isl-tb'+(x.id===sel?' on':'')+(x.hits.length?'':' z'));b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(x.id===sel));
  b.append(x.name,el('i','',String(x.hits.length)));b.onclick=()=>{sel=x.id;chapF='';paint(true)};tabsEl.append(b)});
 const cm=new Map();g.hits.forEach(h=>{const e=cm.get(h.ch.id)||{ch:h.ch,n:0,ts:0};if(h.p)e.n++;e.ts=Math.max(e.ts,h.ts);cm.set(h.ch.id,e)});
 const cl=[...cm.values()].sort((a,b)=>b.ts-a.ts);capEl.hidden=!cl.length;capEl.textContent='Chapters in '+g.name+' that match';
 cl.forEach(e=>{const b=el('button','isl-tb sm'+(chapF===e.ch.id?' on':''));b.type='button';b.append(e.ch.name);if(e.n)b.append(el('i','',String(e.n)));
  b.onclick=()=>{chapF=chapF===e.ch.id?'':e.ch.id;paint(true)};chsEl.append(b)});
 const hs=g.hits.filter(h=>!chapF||h.ch.id===chapF);
 if(!hs.length){const n=el('div','isl-p');n.style.padding='6px 4px';n.textContent='No matches in '+g.name+'.';hitsEl.append(n)}
 appendResults(hs,card);const f0=hitsEl.querySelector('.isl-hit');if(f0){f0.classList.add('cur');cur=0}}/* the top result is pre-selected: Enter opens it */
/* DOCUMENTATION SHORTCUT: "doc / docs / document / documentation / note / notation" + a topic lists the matching Notations / What if templates; picking one (or Enter) drops it into the right Chat */
const DOCKW=/^(docs?|documents?|documentation|notes?|notations?)\s+(.+)$/i,hasDet=c=>!!(c.name||c.policy||c.eff||c.prem);
function plan(){/* first chat without customer details; else a new chat while there is room; else the chat you used last */
 const free=chats.find(c=>!hasDet(c));if(free)return{chat:free,idx:chats.indexOf(free)};
 if(chats.length<CHAT_MAX)return{chat:null,idx:chats.length,fresh:true};
 const c=chats.find(x=>x.id===lastChatId)||chats[0];return{chat:c,idx:chats.indexOf(c),full:true}}
function paintDoc(list,topic){tabsEl.textContent='';chsEl.textContent='';hitsEl.textContent='';hitsEl.scrollTop=0;cur=-1;
 const pl=plan();capEl.hidden=false;capEl.textContent='Documentation · Enter adds the top one to '+(pl.fresh?'a new Chat '+(pl.idx+1):'Chat '+(pl.idx+1)+(pl.full?' (every chat has details)':''));
 const r=new RegExp(topic.toLowerCase().split(/\s+/).filter(Boolean).sort((a,b)=>b.length-a.length).map(rx).join('|'),'gi');
 appendResults(list,e=>{const d=el('div','isl-hit'),w=el('div','w'),t=el('div','t');d.tabIndex=0;d.setAttribute('role','button');
  w.textContent=e.chap+' › '+(e.board||'Other');t.append(mk(e.title,r));d.append(w,t);
  d.onclick=()=>insertDoc(e);d.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();insertDoc(e)}};return d});
 const f0=hitsEl.querySelector('.isl-hit');if(f0){f0.classList.add('cur');cur=0}}
function insertDoc(e){const pl=plan();let chat=pl.chat;
 if(!chat){if(chats.length>=CHAT_MAX)return;chat={id:'c'+rid(),name:'',policy:'',eff:'',prem:'',noted:false,note:'',padMin:true,pages:[]};chats.push(chat)}
 const n=chats.indexOf(chat)+1,dup=chat.pages.some(p=>p.src===e.page.id&&(p.activeVariant||0)===e.vi);lastChatId=chat.id;
 if(!dup)chatOpenPage(chat,e);chatSave();goFixed(DOC_CHATS_ID);renderHero();renderChats();
 showToast(dup?'“'+e.title+'” is already in Chat '+n+'.':'Added “'+e.title+'” to Chat '+n+(pl.full?' (every chat had details).':'.'));
 setTimeout(()=>{const c=document.querySelector('.chat[data-id="'+chat.id+'"]');if(!c)return;c.scrollIntoView({block:'nearest',behavior:'smooth'});c.classList.remove('srch-flash');void c.offsetWidth;c.classList.add('srch-flash');setTimeout(()=>c.classList.remove('srch-flash'),1200)},100);
 close()}
function run(){pend=false;const raw=q.value.trim();if(!raw||!ready()){sr.classList.remove('on');res=null;return}
 const dm=DOCKW.exec(raw),dl=dm?docSearch(dm[2]):[];if(dl.length){res=null;paintDoc(dl,dm[2]);sr.classList.add('on');return}
 res=search(raw);chapF='';paint(false);sr.classList.add('on')}/* only now does it grow downward */
function flash(id,a){const n=$('wsc').querySelector('[data-'+(a||'pid')+'="'+id+'"]');if(!n)return;n.scrollIntoView({block:'center',inline:'center',behavior:'smooth'});
 n.classList.remove('srch-flash');void n.offsetWidth;n.classList.add('srch-flash');setTimeout(()=>n.classList.remove('srch-flash'),1200)}
let cpNext=false;/* set only while Enter opens a result: that page gets copied */
function copyPop(blank,host){document.querySelectorAll('.copy-pop').forEach(n=>n.remove());const d=document.createElement('div');d.className='copy-pop'+(host?' in':'');d.textContent='Copied!';
 if(blank){const s=document.createElement('small');s.textContent=blank+(blank>1?' variables are':' variable is')+' still blank';d.append(s)}(host||document.body).append(d);setTimeout(()=>d.remove(),1200)}/* host = the page card that was copied: the pop-up sits in its centre */
function copyHit(p,host){const r=composeSpiel(p);return copyText(r.text,false,()=>{copyPop(r.blank,host);
 if(host&&host.classList&&host.classList.contains('card')){host.classList.remove('srch-flash','copy-ok');void host.offsetWidth;host.classList.add('copy-ok');setTimeout(()=>host.classList.remove('copy-ok'),1200)}})}
window.copyHit=copyHit;/* also used by Enter inside a variable */
function focusFirstVar(n){/* highlights the first variable to fill in (its placeholder is selected, so typing replaces it) */
 const v=n.querySelector('.var[contenteditable]:not(.filled)')||n.querySelector('.var:not(.filled)')||n.querySelector('.var');if(v)v.focus({preventScroll:true})}
function go(h){if(h.excel){close();WorkbookExcel.open(h.excel);return}const c=h.ch,cp=cpNext&&!isDoc(c.id);cpNext=false;/* never for Documentation (Notations / What if) pages */
 if(isDoc(c.id))openDocChapter(c.id);
 else{if(appData.activeBookId!==c.bookId)selectBook(c.bookId);
  const rv=revealChapter(c.id);if(appData.activeChapterId!==c.id){appData.activeChapterId=c.id;persistView();renderChapters();renderHero();renderPages()}else if(rv)renderChapters()}
 if(h.p){const p=h.p;if(h.vn&&(p.activeVariant||0)!==h.vi){switchPageVariant(p,h.vi);}setTimeout(()=>{flash(p.id);const n=$('wsc').querySelector('.card[data-pid="'+p.id+'"]');if(p.content&&scanVars(p.content).length){if(n){const vs=cp?[...n.querySelectorAll('.var[contenteditable]')].filter(x=>!(x.dataset.optdef&&!x.classList.contains('filled'))):[];
      if(vs.length){n._chain=true;vs[0].focus({preventScroll:true})}else if(cp)copyHit(p,n);else focusFirstVar(n)}}else if(cp)copyHit(p,n)},100)}else if(h.b)setTimeout(()=>flash(h.b.id,'cid'),100)
 close()}
function mv(d){const a=[...hitsEl.querySelectorAll('.isl-hit')];if(!a.length)return;if(a[cur])a[cur].classList.remove('cur');
 cur=cur<0?(d>0?0:a.length-1):(cur+d+a.length)%a.length;a[cur].classList.add('cur');a[cur].scrollIntoView({block:'nearest'})}
q.addEventListener('input',()=>{pend=true;clearTimeout(tm);tm=setTimeout(run,70)});
q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();mv(1)}else if(e.key==='ArrowUp'){e.preventDefault();mv(-1)}
 else if(e.key==='Enter'){e.preventDefault();if(pend){clearTimeout(tm);run()}const a=hitsEl.querySelectorAll('.isl-hit'),x=a[cur]||a[0];if(x){cpNext=true;x.click();cpNext=false}}});
scrim.addEventListener('click',close);
document.addEventListener('keydown',e=>{
 if(on){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}return}
 if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
 if(document.querySelector('.ov.open')||locked())return;
 e.preventDefault();open()},true);
new MutationObserver(()=>{if(on&&locked())close()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
