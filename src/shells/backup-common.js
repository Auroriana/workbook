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
  lc=new Map((L.chapters||[]).map(x=>[x.id,x])),lp=new Map((L.pages||[]).map(x=>[x.id,x])),
  ibMap=new Map((I.books||[]).map(x=>[x.id,x])),icMap=new Map((I.chapters||[]).map(x=>[x.id,x])),
  lbMap=new Map((L.books||[]).map(x=>[x.id,x])),
  mkPath=(bMap,cMap)=>pg=>{if(pg.chapterId==='__tools__')return 'Tools \u203a '+(pg.title||'Widget');if(/^__doc/.test(pg.chapterId))return 'Documentation \u203a '+(pg.title||'Untitled');const c=cMap.get(pg.chapterId);return ((bMap.get(c&&c.bookId)||{}).name||'Book')+' \u203a '+((c&&c.name)||'Chapter')+' \u203a '+(pg.title||'Untitled')},
  lPath=mkPath(lbMap,lc),iPath=mkPath(ibMap,icMap),bn=id=>(lbMap.get(id)||{}).name||'Book';
 const o={pages:[],chapters:[],books:[],edited:[],renamed:[],added:[]};
 (L.pages||[]).forEach(pg=>{
  if(untouched(pg)||(pg.chapterId==='__tools__'&&!pg.importData))return;
  const q=ip.get(pg.id);
  if(!q)o.pages.push({id:pg.id,label:lPath(pg),local:clone(pg)});
  else if(pageSig(q)!==pageSig(pg))o.edited.push({id:pg.id,label:lPath(pg),local:clone(pg),incoming:clone(q)});
 });
 (I.pages||[]).forEach(pg=>{
  if(untouched(pg)||(pg.chapterId==='__tools__'&&!pg.importData))return;
  if(!lp.has(pg.id))o.added.push({id:pg.id,label:iPath(pg),incoming:clone(pg)});
 });
 (L.chapters||[]).forEach(c=>{if(!ic.has(c.id)&&!seedChap(c)&&!(L.pages||[]).some(x=>x.chapterId===c.id))o.chapters.push({id:c.id,label:bn(c.bookId)+' \u203a '+c.name+' (empty chapter)'})});
 (L.books||[]).forEach(b=>{if(!ib.has(b.id)&&!seedBook(b)&&!(L.chapters||[]).some(x=>x.bookId===b.id))o.books.push({id:b.id,label:b.name+' (empty book)'})});
 (L.books||[]).forEach(b=>{const q=(I.books||[]).find(x=>x.id===b.id);if(q&&q.name!==b.name)o.renamed.push({k:'rb:'+b.id,kind:'Book',localName:b.name,incomingName:q.name,label:'Book \u201c'+b.name+'\u201d is called \u201c'+q.name+'\u201d in the file'})});
 (L.chapters||[]).forEach(c=>{const q=(I.chapters||[]).find(x=>x.id===c.id);if(q&&q.name!==c.name)o.renamed.push({k:'rc:'+c.id,kind:'Chapter',localName:c.name,incomingName:q.name,label:'Chapter \u201c'+c.name+'\u201d is called \u201c'+q.name+'\u201d in the file'})});
 return o;
}

/* ---------- Visual diff helpers (safe DOM nodes, zero innerHTML) ---------- */
function diffSeq(a,b){
 if(a.length===b.length&&a.every((v,i)=>v===b[i]))return a.map(t=>({op:'same',t}));
 // Trim common prefix & suffix first for speed and clean alignment
 let p=0,sa=a.length,sb=b.length;
 while(p<sa&&p<sb&&a[p]===b[p])p++;
 while(sa>p&&sb>p&&a[sa-1]===b[sb-1]){sa--;sb--}
 const midA=a.slice(p,sa),midB=b.slice(p,sb);
 const out=[];
 for(let i=0;i<p;i++)out.push({op:'same',t:a[i]});
 if(!midA.length){midB.forEach(t=>out.push({op:'add',t}))}
 else if(!midB.length){midA.forEach(t=>out.push({op:'del',t}))}
 else if(midA.length*midB.length<=50000){
  const m=midA.length,n=midB.length,dp=new Uint32Array((m+1)*(n+1)),W=n+1;
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)dp[i*W+j]=midA[i]===midB[j]?dp[(i+1)*W+j+1]+1:Math.max(dp[(i+1)*W+j],dp[i*W+j+1]);
  let i=0,j=0;
  while(i<m&&j<n){
   if(midA[i]===midB[j]){out.push({op:'same',t:midA[i]});i++;j++}
   else if(dp[(i+1)*W+j]>=dp[i*W+j+1]){out.push({op:'del',t:midA[i++]})}
   else{out.push({op:'add',t:midB[j++]})}
  }
  while(i<m)out.push({op:'del',t:midA[i++]});
  while(j<n)out.push({op:'add',t:midB[j++]});
 }else{
  midA.forEach(t=>out.push({op:'del',t}));
  midB.forEach(t=>out.push({op:'add',t}));
 }
 for(let i=sa;i<a.length;i++)out.push({op:'same',t:a[i]});
 return out;
}

function pageBlocks(pg){
 if(!pg)return {title:'',sections:[]};
 const title=String(pg.title||'Untitled');
 if(Array.isArray(pg.variants)&&pg.variants.length){
  return {
   title,
   hasVariants:true,
   sections:pg.variants.map((v,i)=>({
    name:'Variant '+(i+1)+(v&&v.title?': '+v.title:''),
    vTitle:String((v&&v.title)||''),
    text:String((v&&v.content)||''),
    checks:Array.isArray(v&&v.checks)?v.checks.map(c=>String((c&&c.t)||'')).filter(Boolean):[]
   }))
  };
 }
 return {
  title,
  hasVariants:false,
  sections:[{
   name:'Content',
   vTitle:'',
   text:String(pg.content||''),
   checks:Array.isArray(pg.checks)?pg.checks.map(c=>String((c&&c.t)||'')).filter(Boolean):[]
  }]
 };
}

function changeSummaryTags(loc,inc){
 const tags=[];
 if((loc.title||'')!==(inc.title||''))tags.push('Title');
 const lv=Array.isArray(loc.variants)&&loc.variants.length?loc.variants:null;
 const iv=Array.isArray(inc.variants)&&inc.variants.length?inc.variants:null;
 if(!!lv!==!!iv||(lv&&iv&&lv.length!==iv.length))tags.push('Variants');
 else if(lv&&iv){
  if(lv.some((v,i)=>String(v.title||'')!==String(iv[i].title||'')||String(v.content||'')!==String(iv[i].content||'')))tags.push('Variants');
  if(lv.some((v,i)=>JSON.stringify(v.checks||[])!==JSON.stringify(iv[i].checks||[])))tags.push('Checklist');
 }else{
  if(String(loc.content||'')!==String(inc.content||''))tags.push('Content');
  if(JSON.stringify(loc.checks||[])!==JSON.stringify(inc.checks||[]))tags.push('Checklist');
 }
 if(!tags.length&&(loc.activeVariant||0)!==(inc.activeVariant||0))tags.push('Active tab');
 return tags.length?tags:['Updated'];
}

function appendInlineWords(el,oldStr,newStr,side){
 const tok=s=>String(s||'').match(/\S+|\s+/g)||[];
 const ops=diffSeq(tok(oldStr),tok(newStr));
 const want=side==='left'?'del':'add',cls=side==='left'?'imp-hl-del':'imp-hl-add';
 let any=false;
 ops.forEach(op=>{
  if(op.op==='same'){el.append(document.createTextNode(op.t));any=true}
  else if(op.op===want){
   const m=document.createElement('mark');m.className=cls;m.textContent=op.t;el.append(m);any=true;
  }
 });
 if(!any){const sp=document.createElement('span');sp.className='imp-empty';sp.textContent='(empty)';el.append(sp)}
}

function pairLineDiff(oldText,newText){
 const aLines=String(oldText||'').replace(/\r\n/g,'\n').split('\n');
 const bLines=String(newText||'').replace(/\r\n/g,'\n').split('\n');
 const ops=diffSeq(aLines,bLines),pairs=[];
 let i=0;
 while(i<ops.length){
  if(ops[i].op==='same'){pairs.push({type:'same',left:ops[i].t,right:ops[i].t});i++;continue}
  const dels=[],adds=[];
  while(i<ops.length&&ops[i].op!=='same'){
   if(ops[i].op==='del')dels.push(ops[i].t);else adds.push(ops[i].t);
   i++;
  }
  const n=Math.max(dels.length,adds.length);
  for(let k=0;k<n;k++){
   const hasL=k<dels.length,hasR=k<adds.length;
   pairs.push({type:hasL&&hasR?'mod':hasL?'del':'add',left:hasL?dels[k]:null,right:hasR?adds[k]:null});
  }
 }
 return pairs;
}

function buildTextDiffEl(oldText,newText){
 const wrap=document.createElement('div');wrap.className='imp-rows';
 const pairs=pairLineDiff(oldText,newText);
 pairs.forEach(p=>{
  const row=document.createElement('div');row.className='imp-cols imp-pair';
  const lRow=document.createElement('div'),rRow=document.createElement('div');
  lRow.className='imp-line '+(p.type==='same'?'same':p.left!==null?'del':'pad');
  rRow.className='imp-line '+(p.type==='same'?'same':p.right!==null?'add':'pad');
  const lG=document.createElement('span');lG.className='imp-g';lG.textContent=p.type==='same'?' ':p.left!==null?'\u2212':'';
  const rG=document.createElement('span');rG.className='imp-g';rG.textContent=p.type==='same'?' ':p.right!==null?'+':'';
  const lT=document.createElement('span');lT.className='imp-t';
  const rT=document.createElement('span');rT.className='imp-t';
  if(p.type==='mod'){
   appendInlineWords(lT,p.left,p.right,'left');
   appendInlineWords(rT,p.left,p.right,'right');
  }else if(p.type==='same'){
   lT.textContent=p.left||'\u00a0';rT.textContent=p.right||'\u00a0';
  }else{
   lT.textContent=p.left!==null?(p.left||'\u00a0'):'\u00a0';
   rT.textContent=p.right!==null?(p.right||'\u00a0'):'\u00a0';
  }
  lRow.append(lG,lT);rRow.append(rG,rT);
  row.append(lRow,rRow);
  wrap.append(row);
 });
 return wrap;
}

function buildVisualPageDiff(loc,inc){
 const box=document.createElement('div');box.className='imp-diff';
 const hdr=document.createElement('div');hdr.className='imp-cols imp-colheads';
 const hL=document.createElement('div');hL.className='imp-colhead local';hL.textContent='On this device (current)';
 const hR=document.createElement('div');hR.className='imp-colhead incoming';hR.textContent='In imported file (incoming)';
 hdr.append(hL,hR);box.append(hdr);

 const lb=pageBlocks(loc),ib=pageBlocks(inc);
 if(lb.title!==ib.title){
  const cap=document.createElement('div');cap.className='imp-subcap';cap.textContent='Page title';
  box.append(cap,buildTextDiffEl(lb.title,ib.title));
 }
 const count=Math.max(lb.sections.length,ib.sections.length);
 let renderedAny=lb.title!==ib.title;
 for(let i=0;i<count;i++){
  const ls=lb.sections[i]||{name:'Variant '+(i+1),vTitle:'',text:'',checks:[]};
  const is=ib.sections[i]||{name:'Variant '+(i+1),vTitle:'',text:'',checks:[]};
  const showCap=count>1||lb.hasVariants||ib.hasVariants;
  const titleChanged=ls.vTitle!==is.vTitle;
  const textChanged=ls.text!==is.text;
  const chkChanged=JSON.stringify(ls.checks)!==JSON.stringify(is.checks);
  if(!titleChanged&&!textChanged&&!chkChanged&&count>1)continue;
  renderedAny=true;
  if(showCap){
   const cap=document.createElement('div');cap.className='imp-subcap';
   cap.textContent=ls.name===is.name?ls.name:(ls.name+' \u2192 '+is.name);
   box.append(cap);
  }
  if(textChanged||(!chkChanged&&!titleChanged)){
   box.append(buildTextDiffEl(ls.text,is.text));
  }
  if(chkChanged){
   const cCap=document.createElement('div');cCap.className='imp-subcap';cCap.textContent='Checklist items';
   const fmtC=arr=>arr.length?arr.map(t=>'\u2022 '+t).join('\n'):'';
   box.append(cCap,buildTextDiffEl(fmtC(ls.checks),fmtC(is.checks)));
  }
 }
 if(!renderedAny){
  const note=document.createElement('div');note.className='imp-note';
  note.textContent='Active tab changed ('+((loc.activeVariant||0)+1)+' \u2192 '+((inc.activeVariant||0)+1)+'). Content is identical.';
  box.append(note);
 }
 return box;
}

function buildPagePreview(pg,tone){
 const box=document.createElement('div');box.className='imp-prev '+(tone||'');
 const pb=pageBlocks(pg);
 pb.sections.forEach((sec,i)=>{
  if(pb.sections.length>1){
   const cap=document.createElement('div');cap.className='imp-subcap';cap.textContent=sec.name;
   box.append(cap);
  }
  const pre=document.createElement('div');pre.className='imp-prev-txt';
  pre.textContent=sec.text||'(empty page)';
  box.append(pre);
  if(sec.checks.length){
   const ck=document.createElement('div');ck.className='imp-prev-txt';
   ck.textContent='Checklist:\n'+sec.checks.map(t=>'\u2022 '+t).join('\n');
   box.append(ck);
  }
 });
 return box;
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
  subtitle:subtitle||'This file replaces what is currently on this device. Compare the changes below and tick anything from this device you want to keep.',
  width:'min(780px, 94vw)',mountIn,
  onClose:()=>{if(!settled&&onCancel)onCancel()}
 });
 const rows=[];
 function makeCard(x,mk,opts){
  opts=opts||{};
  const card=document.createElement('div');card.className='imp-card';
  const head=document.createElement('div');head.className='imp-head';
  const lbl=document.createElement('label');lbl.className='imp-chk';
  const c=document.createElement('input');c.type='checkbox';
  const tx=document.createElement('span');tx.className='imp-lbl';
  if(opts.kind==='renamed'&&x.localName!=null&&x.incomingName!=null){
   tx.append(document.createTextNode((x.kind||'Item')+' '));
   const b1=document.createElement('span');b1.className='imp-pill del';b1.textContent=x.localName;
   const ar=document.createElement('span');ar.className='imp-arrow';ar.textContent=' \u2192 ';
   const b2=document.createElement('span');b2.className='imp-pill add';b2.textContent=x.incomingName;
   tx.append(b1,ar,b2);
  }else{
   tx.textContent=x.label;
  }
  lbl.append(c,tx);
  head.append(lbl);
  rows.push({c,key:mk(x)});

  const right=document.createElement('div');right.className='imp-head-r';
  if(opts.tags&&opts.tags.length){
   opts.tags.forEach(t=>{const tg=document.createElement('span');tg.className='imp-tag';tg.textContent=t;right.append(tg)});
  }
  let bodyEl=null;
  if(opts.buildBody){
   const tog=document.createElement('button');tog.type='button';tog.className='imp-tog';
   let open=!!opts.openByDefault;
   const paintTog=()=>{
    tog.textContent=open?(opts.hideLabel||'Hide'):(opts.showLabel||'Compare');
    tog.setAttribute('aria-expanded',String(open));
    if(open&&!bodyEl){bodyEl=opts.buildBody();card.append(bodyEl)}
    if(bodyEl)bodyEl.hidden=!open;
   };
   tog.onclick=()=>{open=!open;paintTog()};
   right.append(tog);
   head.append(right);
   card.append(head);
   paintTog();
  }else{
   if(right.childNodes.length)head.append(right);
   card.append(head);
  }
  return card;
 }

 function sect(title,note,list,mk,opts){
  if(!list||!list.length)return;
  const wrap=document.createElement('div');wrap.className='imp-sec';
  const h=document.createElement('div');h.className='imp-sec-h';h.textContent=title+' ('+list.length+')';
  const n=document.createElement('p');n.className='hint';n.style.margin='2px 0 8px';n.textContent=note;
  wrap.append(h,n);
  list.forEach(x=>{
   const itemOpts=typeof opts==='function'?opts(x):opts;
   wrap.append(makeCard(x,mk,itemOpts));
  });
  mb.append(wrap);
 }

 const autoOpenEdited=D.edited.length<=3;
 sect('Edited in both places','The imported file\u2019s version is used. Tick any item to also keep your current version as \u201c(my version)\u201d.',D.edited,x=>'e:'+x.id,x=>({
  tags:x.local&&x.incoming?changeSummaryTags(x.local,x.incoming):[],
  openByDefault:autoOpenEdited,
  showLabel:'Compare',hideLabel:'Hide diff',
  buildBody:x.local&&x.incoming?()=>buildVisualPageDiff(x.local,x.incoming):null
 }));
 sect('Only on this device (not in imported file)','These pages will be removed unless ticked.',D.pages,x=>'p:'+x.id,x=>({
  openByDefault:false,
  showLabel:'Preview',hideLabel:'Hide',
  buildBody:x.local?()=>buildPagePreview(x.local,'del'):null
 }));
 sect('Empty chapters only on this device','Tick to keep.',D.chapters,x=>'c:'+x.id);
 sect('Empty books only on this device','Tick to keep.',D.books,x=>'b:'+x.id);
 sect('Renamed in the imported file','The file\u2019s name will be used. Tick to keep your current name.',D.renamed,x=>x.k,{kind:'renamed'});

 if(D.added&&D.added.length){
  const det=document.createElement('details');det.className='imp-added';
  const sum=document.createElement('summary');sum.textContent='Also adding '+D.added.length+' new '+(D.added.length===1?'page':'pages')+' from the imported file';
  det.append(sum);
  const listWrap=document.createElement('div');listWrap.className='imp-added-list';
  D.added.forEach(x=>{
   const row=document.createElement('div');row.className='imp-card';
   const hd=document.createElement('div');hd.className='imp-head';
   const tx=document.createElement('span');tx.className='imp-lbl';tx.textContent='+ '+x.label;
   hd.append(tx);
   if(x.incoming){
    const tog=document.createElement('button');tog.type='button';tog.className='imp-tog';tog.textContent='Preview';tog.setAttribute('aria-expanded','false');
    let pv=null,open=false;
    tog.onclick=()=>{open=!open;tog.textContent=open?'Hide':'Preview';tog.setAttribute('aria-expanded',String(open));if(open&&!pv){pv=buildPagePreview(x.incoming,'add');row.append(pv)}if(pv)pv.hidden=!open};
    hd.append(tog);
   }
   row.append(hd);listWrap.append(row);
  });
  det.append(listWrap);
  mb.append(det);
 }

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
 diffData,hasDiff,mergeKeep,diffSeq,pairLineDiff,changeSummaryTags,
 openDialog,openReviewDialog,openPasswordDialog,openChoiceDialog,mkBtn
};
})();
