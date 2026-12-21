/* Shared backup, encryption, legacy-format parsing, diff/merge, and themed dialog helpers.
   Used by both online (index.html) and offline (local.html) shells. */
window.AtaraxiaBackup=(function(){
'use strict';
const te=new TextEncoder(),td=new TextDecoder(),ITER=310000;
const EMBED_MARK='id="ATX_'+'USERDATA">';
const EMPTY_DATA={"activeBookId":"b_asc","activeChapterId":"c_asc_gen","books":[{"id":"b_asc","name":"ASC"},{"id":"b_legacy","name":"Legacy"}],"chapters":[{"id":"c_asc_gen","bookId":"b_asc","name":"General","description":"","referenceLink":""},{"id":"c_leg_gen","bookId":"b_legacy","name":"General","description":"","referenceLink":""}],"pages":[{"id":"p_asc_gen_open","chapterId":"c_asc_gen","title":"Opening","content":"Type your opening spiel here.","x":2,"y":2,"w":40,"h":18,"containerId":""},{"id":"p_leg_gen_open","chapterId":"c_leg_gen","title":"Opening","content":"Type your opening spiel here.","containerId":"","x":2,"y":2,"w":40,"h":18}],"settings":{"mode":"light","accent":"Indigo","title":"Ataraxia"},"containers":[],"layoutVer":3};
window.EMPTY_DATA=EMPTY_DATA;

const b64=u=>{let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const baseKey=pw=>crypto.subtle.importKey('raw',te.encode(String(pw??'')),'PBKDF2',false,['deriveBits','deriveKey']);
async function verif(pw,salt,it=ITER){return b64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('v:'+salt),iterations:it},await baseKey(pw),256)))}
async function akey(pw,salt,it=ITER){return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:unb64(salt),iterations:it},await baseKey(pw),{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}

async function encryptEnvelope(payload,pw,stamp,it=ITER){
 const ts=stamp||Date.now();
 const plain=te.encode(JSON.stringify(Object.assign({v:1,saved:ts},payload)));
 const salt=b64(rnd(16)),iv=rnd(12),key=await akey(pw,salt,it);
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain));
 return JSON.stringify({app:'ataraxia-userdata',v:1,saved:ts,kdf:'PBKDF2-SHA256',iter:it,salt,iv:b64(iv),ct:b64(ct)},null,1);
}

async function decryptEnvelope(h,pw){
 if(!h||h.app!=='ataraxia-userdata'||typeof h.salt!=='string'||typeof h.iv!=='string'||typeof h.ct!=='string')throw 'bad';
 const it=Math.min(Math.max(+h.iter||ITER,100000),2000000);
 try{
  const key=await akey(pw,h.salt,it);
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(h.iv)},key,unb64(h.ct));
  return JSON.parse(td.decode(raw));
 }catch(e){throw 'pw'}
}

/* Parse any supported backup format:
   1. Encrypted ataraxia-userdata .txt (from live site or old/new offline HTML)
   2. Legacy self-contained .html carrying an embedded ATX_USERDATA block
   3. Plain .json backup ({ appData, lockData } or raw { books, chapters, pages })
   4. Legacy exported .html carrying /*DATA_START* /.../*DATA_END* / */
function parseAnyBackupText(txt){
 const s=String(txt||'').trim();
 if(!s)throw 'bad';
 // 1 & 3: Direct JSON (.txt or .json)
 if(s[0]==='{'){
  let o;try{o=JSON.parse(s)}catch(e){throw 'bad'}
  if(o&&o.app==='ataraxia-userdata'&&typeof o.salt==='string'&&typeof o.iv==='string'&&typeof o.ct==='string'){
   return {kind:'encrypted',envelope:o,saved:+o.saved||0,source:'txt'};
  }
  if(o&&o.appData&&typeof validAppData==='function'&&validAppData(o.appData)){
   return {kind:'plain',appData:o.appData,avatar:(o.lockData&&typeof o.lockData.a==='string'?o.lockData.a:''),saved:+o.saved||0,source:'json'};
  }
  if(o&&o.books&&o.pages&&typeof validAppData==='function'&&validAppData(o)){
   return {kind:'plain',appData:o,avatar:'',saved:0,source:'json'};
  }
  throw 'bad';
 }
 // 2: Legacy offline HTML with embedded encrypted ATX_USERDATA block
 const idx=s.indexOf(EMBED_MARK);
 if(idx>=0){
  const start=idx+EMBED_MARK.length,end=s.indexOf('<'+'/script>',start);
  const inner=(end>=0?s.slice(start,end):s.slice(start)).trim();
  if(inner&&inner[0]==='{'){
   try{
    const o=JSON.parse(inner);
    if(o&&o.app==='ataraxia-userdata'&&typeof o.salt==='string'&&typeof o.iv==='string'&&typeof o.ct==='string'){
     return {kind:'encrypted',envelope:o,saved:+o.saved||0,source:'legacy-html'};
    }
   }catch(_){}
  }
 }
 // 4: Legacy unencrypted HTML export with /*DATA_START*/.../*DATA_END*/
 const dm=/\/\*DATA_START\*\/([\s\S]*?)\/\*DATA_END\*\//.exec(s);
 if(dm){
  try{
   const o=JSON.parse(dm[1]);
   if(typeof validAppData==='function'&&validAppData(o)){
    return {kind:'plain',appData:o,avatar:'',saved:0,source:'legacy-html-plain'};
   }
  }catch(_){}
 }
 throw 'bad';
}

/* Try blank password first so passwordless files load in one click with zero password prompt. */
async function tryAutoDecrypt(envelope){
 try{
  const payload=await decryptEnvelope(envelope,'');
  return {ok:true,payload,password:''};
 }catch(_){return {ok:false}}
}

function downloadBlob(blob,name){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);
 a.download=name;
 document.body.appendChild(a);
 a.click();
 a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

/* ---------- Diff & Merge ---------- */
const clone=o=>JSON.parse(JSON.stringify(o));
const seeds=()=>[window.EMPTY_DATA,typeof INITIAL_DATA!=='undefined'?INITIAL_DATA:null].filter(Boolean);
function docSeed(pg){try{const m=/^p_doc(\d+)_(\d+)$/.exec(pg.id),d=m&&typeof DOC_BOOK!=='undefined'&&DOC_BOOK.chapters[+m[1]].pages[+m[2]];return !!(d&&d.title===pg.title&&d.content===pg.content)}catch(e){return false}}
function untouched(pg){return docSeed(pg)||seeds().some(E=>(E.pages||[]).some(x=>x.id===pg.id&&x.title===pg.title&&x.content===pg.content&&!pg.variants&&!(pg.checks&&pg.checks.length)))}
const seedBook=b=>seeds().some(E=>(E.books||[]).some(x=>x.id===b.id&&x.name===b.name));
const seedChap=c=>seeds().some(E=>(E.chapters||[]).some(x=>x.id===c.id&&x.name===c.name));
const pageSig=p=>JSON.stringify([p.title||'',p.content||'',p.variants||null,p.checks||null,p.activeVariant||0]);

function diffData(L,I){
 const ib=new Set((I.books||[]).map(x=>x.id)),ic=new Set((I.chapters||[]).map(x=>x.id)),ip=new Map((I.pages||[]).map(x=>[x.id,x])),
  lb=new Map((L.books||[]).map(x=>[x.id,x])),lc=new Map((L.chapters||[]).map(x=>[x.id,x])),bn=id=>(lb.get(id)||{}).name||'Book',
  path=pg=>{if(pg.chapterId==='__tools__')return 'Tools \u203a '+(pg.title||'Widget');if(/^__doc/.test(pg.chapterId))return 'Documentation \u203a '+(pg.title||'Untitled');const c=lc.get(pg.chapterId);return bn(c&&c.bookId)+' \u203a '+((c&&c.name)||'Chapter')+' \u203a '+(pg.title||'Untitled')};
 const o={pages:[],chapters:[],books:[],edited:[],renamed:[]};
 (L.pages||[]).forEach(pg=>{
  if(untouched(pg)||(pg.chapterId==='__tools__'&&!pg.importData))return;
  const q=ip.get(pg.id);
  if(!q)o.pages.push({id:pg.id,label:path(pg)});
  else if(pageSig(q)!==pageSig(pg))o.edited.push({id:pg.id,label:path(pg)});
 });
 (L.chapters||[]).forEach(c=>{if(!ic.has(c.id)&&!seedChap(c)&&!(L.pages||[]).some(x=>x.chapterId===c.id))o.chapters.push({id:c.id,label:bn(c.bookId)+' \u203a '+c.name+' (empty chapter)'})});
 (L.books||[]).forEach(b=>{if(!ib.has(b.id)&&!seedBook(b)&&!(L.chapters||[]).some(x=>x.bookId===b.id))o.books.push({id:b.id,label:b.name+' (empty book)'})});
 (L.books||[]).forEach(b=>{const q=(I.books||[]).find(x=>x.id===b.id);if(q&&q.name!==b.name)o.renamed.push({k:'rb:'+b.id,label:'Book \u201c'+b.name+'\u201d is called \u201c'+q.name+'\u201d in the file'})});
 (L.chapters||[]).forEach(c=>{const q=(I.chapters||[]).find(x=>x.id===c.id);if(q&&q.name!==c.name)o.renamed.push({k:'rc:'+c.id,label:'Chapter \u201c'+c.name+'\u201d is called \u201c'+q.name+'\u201d in the file'})});
 return o;
}

function hasDiff(D){return !!(D&&(D.pages.length||D.chapters.length||D.books.length||D.edited.length||D.renamed.length))}

function mergeKeep(incoming,L,keep){
 const I=clone(incoming),has=(a,id)=>(a||[]).some(x=>x.id===id);
 const addFolder=id=>{if(!id||has(I.folders,id))return;const f=(L.folders||[]).find(x=>x.id===id);if(!f)return;if(f.parentId)addFolder(f.parentId);(I.folders=I.folders||[]).push(clone(f))};
 const addBook=id=>{if(has(I.books,id))return;const b=(L.books||[]).find(x=>x.id===id);if(b)I.books.push(clone(b))};
 const addChap=id=>{if(has(I.chapters,id))return;const c=(L.chapters||[]).find(x=>x.id===id);if(!c)return;addBook(c.bookId);if(c.folderId)addFolder(c.folderId);if(has(I.books,c.bookId))I.chapters.push(clone(c))};
 const addCont=id=>{if(!id||has(I.containers,id))return;const c=(L.containers||[]).find(x=>x.id===id);if(!c)return;const special=c.chapterId==='__tools__'||/^__doc/.test(c.chapterId);if(!special)addChap(c.chapterId);if(special||has(I.chapters,c.chapterId))(I.containers=I.containers||[]).push(clone(c))};
 (L.pages||[]).forEach(pg=>{
  if(!keep.has('p:'+pg.id)||has(I.pages,pg.id))return;
  const special=pg.chapterId==='__tools__'||/^__doc/.test(pg.chapterId);
  if(!special){addChap(pg.chapterId);if(!has(I.chapters,pg.chapterId))return}
  const q=clone(pg);addCont(q.containerId);if(q.containerId&&!has(I.containers,q.containerId))q.containerId='';I.pages.push(q);
 });
 (L.chapters||[]).forEach(c=>{if(keep.has('c:'+c.id))addChap(c.id)});
 (L.books||[]).forEach(b=>{if(keep.has('b:'+b.id))addBook(b.id)});
 (L.pages||[]).forEach(pg=>{
  if(!keep.has('e:'+pg.id))return;
  const inc=I.pages.find(x=>x.id===pg.id);if(!inc)return;
  const q=clone(pg);
  q.id='p_mine_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  q.title=(pg.title||'Untitled')+' (my version)';
  q.chapterId=inc.chapterId;q.containerId=inc.containerId||'';
  const same=I.pages.filter(x=>x.chapterId===q.chapterId&&(x.containerId||'')===q.containerId);
  q.y=same.length?Math.max(...same.map(x=>(+x.y||0)+(+x.h||0)))+2:(+q.y||2);
  I.pages.push(q);
 });
 (I.books||[]).forEach(b=>{if(keep.has('rb:'+b.id)){const l=(L.books||[]).find(x=>x.id===b.id);if(l)b.name=l.name}});
 (I.chapters||[]).forEach(c=>{if(keep.has('rc:'+c.id)){const l=(L.chapters||[]).find(x=>x.id===c.id);if(l)c.name=l.name}});
 return I;
}

/* ---------- Themed, accessible modal helpers (respect Light / Dark / Black / Custom themes) ---------- */
let dlgSeq=0;
function openDialog({title,subtitle,width='540px',onClose,mountIn}){
 const prevFocus=document.activeElement;
 const tid='atx-dlg-title-'+(++dlgSeq);
 const ov=document.createElement('div');
 ov.className='ov open';
 ov.style.zIndex='100000';
 const modal=document.createElement('div');
 modal.className='modal';
 modal.setAttribute('role','dialog');
 modal.setAttribute('aria-modal','true');
 modal.setAttribute('aria-labelledby',tid);
 if(width)modal.style.maxWidth=width;
 const mh=document.createElement('div');mh.className='mh';
 const ts=document.createElement('span');ts.id=tid;ts.textContent=title||'';
 mh.append(ts);
 const mb=document.createElement('div');mb.className='mb';
 if(subtitle){const p=document.createElement('p');p.className='hint';p.style.margin='0';p.textContent=subtitle;mb.append(p)}
 const mf=document.createElement('div');mf.className='mf';
 modal.append(mh,mb,mf);ov.append(modal);
 (mountIn||document.body).appendChild(ov);
 let closed=false;
 const close=(reason)=>{
  if(closed)return;closed=true;
  document.removeEventListener('keydown',onKey,true);
  ov.remove();
  if(prevFocus&&prevFocus.isConnected&&typeof prevFocus.focus==='function'){try{prevFocus.focus({preventScroll:true})}catch(_){}}
  if(onClose)onClose(reason);
 };
 const focusables=()=>[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(n=>n.offsetParent!==null);
 const onKey=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close('escape');return}
  if(e.key==='Tab'){
   const list=focusables();if(!list.length)return;
   const first=list[0],last=list[list.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
 };
 ov.addEventListener('mousedown',e=>{if(e.target===ov)close('backdrop')});
 document.addEventListener('keydown',onKey,true);
 return {ov,modal,mb,mf,close};
}

function mkBtn(label,variant='out'){
 const b=document.createElement('button');b.type='button';
 b.className='btn '+(variant==='fill'?'fill':variant==='tone'?'tone':variant==='danger'?'out danger':'out');
 b.textContent=label;return b;
}

function openReviewDialog({D,subtitle,onImport,onCancel,mountIn}){
 let settled=false;
 const {mb,mf,close}=openDialog({
  title:'Review changes before importing',
  subtitle:subtitle||'This file replaces your current workspace. Tick anything unique to this device that you want to keep.',
  width:'580px',mountIn,
  onClose:()=>{if(!settled&&onCancel)onCancel()}
 });
 const rows=[];
 function sect(title,note,list,mk){
  if(!list.length)return;
  const h=document.createElement('div');h.style.cssText='font-weight:700;font-size:13.5px;margin-top:8px';h.textContent=title+' ('+list.length+')';
  const n=document.createElement('p');n.className='hint';n.style.margin='2px 0 6px';n.textContent=note;
  mb.append(h,n);
  list.forEach(x=>{
   const l=document.createElement('label');l.style.cssText='display:flex;gap:10px;align-items:flex-start;padding:5px 2px;cursor:pointer;font-weight:400;text-transform:none;letter-spacing:0;color:var(--txt);margin:0';
   const c=document.createElement('input');c.type='checkbox';c.style.cssText='width:auto;margin-top:3px;flex:none';
   const sp=document.createElement('span');sp.textContent=x.label;
   l.append(c,sp);mb.append(l);rows.push({c,key:mk(x)});
  });
 }
 sect('Only here, not in the file','These pages will disappear unless ticked.',D.pages,x=>'p:'+x.id);
 sect('Empty chapters only here','Tick to keep.',D.chapters,x=>'c:'+x.id);
 sect('Empty books only here','Tick to keep.',D.books,x=>'b:'+x.id);
 sect('Edited in both places','The file\u2019s version is used. Tick to also keep yours as \u201c(my version)\u201d.',D.edited,x=>'e:'+x.id);
 sect('Renamed in the file','The file\u2019s name is used. Tick to keep your name.',D.renamed,x=>x.k);

 const back=mkBtn('Cancel','out');back.style.marginRight='auto';
 const all=mkBtn('Keep all of mine','tone');
 const go=mkBtn('Import & replace','fill');
 all.onclick=()=>{const on=rows.some(r=>!r.c.checked);rows.forEach(r=>r.c.checked=on);all.textContent=on?'Untick all':'Keep all of mine'};
 back.onclick=()=>close('cancel');
 go.onclick=()=>{settled=true;go.disabled=true;const keep=new Set(rows.filter(r=>r.c.checked).map(r=>r.key));close('import');onImport(keep)};
 mf.append(back,all,go);
 setTimeout(()=>go.focus(),30);
}

function openPasswordDialog({title,subtitle,onSubmit,onCancel,mountIn}){
 let settled=false;
 const {mb,mf,close}=openDialog({
  title:title||'Enter file password',
  subtitle:subtitle||'Type the password this file was saved with (this is the file password, not your online account password).',
  width:'440px',mountIn,
  onClose:()=>{if(!settled&&onCancel)onCancel()}
 });
 const inp=document.createElement('input');
 inp.type='password';inp.name='ataraxia-import-pw';inp.autocomplete='new-password';
 inp.placeholder='File password';inp.setAttribute('aria-label','File password');
 const shWrap=document.createElement('label');
 shWrap.style.cssText='display:flex;gap:8px;align-items:center;font-size:13px;font-weight:400;text-transform:none;letter-spacing:0;color:var(--mut);cursor:pointer;margin:0';
 const sh=document.createElement('input');sh.type='checkbox';sh.style.width='auto';
 sh.onchange=()=>{inp.type=sh.checked?'text':'password'};
 shWrap.append(sh,'Show password');
 const err=document.createElement('p');err.className='hint';err.setAttribute('role','alert');err.style.cssText='color:var(--danger);min-height:18px;margin:0';
 mb.append(inp,shWrap,err);
 const cancel=mkBtn('Cancel','out'),go=mkBtn('Unlock & import','fill');
 cancel.onclick=()=>close('cancel');
 const run=async()=>{
  if(go.disabled)return;go.disabled=true;err.textContent='';
  try{
   await onSubmit(inp.value);
   settled=true;close('submit');
  }catch(e){
   go.disabled=false;
   err.textContent=typeof e==='string'?e:'That password did not unlock this file. Check for typos or try the file password used when saving.';
   inp.select();
  }
 };
 go.onclick=run;
 inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run()}};
 mf.append(cancel,go);
 setTimeout(()=>inp.focus(),30);
}

function openChoiceDialog({title,subtitle,choices,mountIn}){
 return new Promise(resolve=>{
  let settled=false;
  const {mf,close}=openDialog({
   title,subtitle,width:'480px',mountIn,
   onClose:()=>{if(!settled){settled=true;resolve(null)}}
  });
  let focusBtn=null;
  choices.forEach(ch=>{
   const b=mkBtn(ch.label,ch.variant||'out');
   if(ch.alignLeft)b.style.marginRight='auto';
   b.onclick=()=>{settled=true;close('choice');resolve(ch.value)};
   if(ch.primary)focusBtn=b;
   mf.append(b);
  });
  setTimeout(()=>(focusBtn||mf.lastElementChild)?.focus(),30);
 });
}

return {
 ITER,EMBED_MARK,EMPTY_DATA,b64,unb64,rnd,verif,akey,
 encryptEnvelope,decryptEnvelope,parseAnyBackupText,tryAutoDecrypt,downloadBlob,
 diffData,hasDiff,mergeKeep,
 openDialog,openReviewDialog,openPasswordDialog,openChoiceDialog,mkBtn
};
})();
