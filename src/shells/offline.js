/* Offline-only profile, password lock, IndexedDB image store, effortless save/auto-save,
   and universal legacy backup importer (.txt, .json, legacy embedded/plain .html). No network access. */
(function(){
'use strict';
const G=id=>document.getElementById(id);
const BK=window.AtaraxiaBackup;
const AUTH='ataraxia_auth',KA='ataraxia_avatar',KL='ataraxia_last',IMG_LS='ataraxia_images',KDATA='paano_ba_yan_data',KSIG='ataraxia_savedsig',KFS='ataraxia_filestamp';
const SKIP=new Set([AUTH,KSIG,KFS,IMG_LS,'ataraxia_chats','ataraxia_chat_trash','ataraxia_fx_ok']);
const rd=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const rm=k=>{try{localStorage.removeItem(k)}catch(e){}};
const toast=m=>{if(typeof showToast==='function')showToast(m)};
const PERSON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';
const getAuth=()=>{try{const a=JSON.parse(rd(AUTH)||'null');return a&&a.s&&a.v?a:null}catch(e){return null}};
const curName=()=>'Ataraxia_userdata.txt';

let mode='login',PW='',busy=false,fails=0,until=0,pendParsed=null,pendHandle=null,clockTimer=0,locked=true;
const DEF={
 login:'Enter your password to unlock, or load a saved userdata file below.',
 signup:'Welcome! Set an optional name and password, or leave both password fields blank for instant open. Already have a backup? Load it below.',
 import:'This file is password protected. Enter the file password used when saving it.'
};

/* ---------- IndexedDB helpers (always close DB handles) ---------- */
const openDB=(name,store)=>new Promise((res,rej)=>{
 try{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(store))r.result.createObjectStore(store)};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}
 catch(e){rej(e)}
});
async function idbGet(name,store,key){
 const d=await openDB(name,store);
 return new Promise((res,rej)=>{const t=d.transaction(store,'readonly');const q=t.objectStore(store).get(key);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);t.oncomplete=()=>d.close();t.onabort=()=>d.close()});
}
async function idbSet(name,store,key,val){
 const d=await openDB(name,store);
 return new Promise((res,rej)=>{const t=d.transaction(store,'readwrite');t.objectStore(store).put(val,key);t.oncomplete=()=>{d.close();res()};t.onerror=()=>{d.close();rej(t.error)};t.onabort=()=>{d.close();rej(t.error)}});
}
async function idbDel(name,store,key){
 const d=await openDB(name,store);
 return new Promise((res,rej)=>{const t=d.transaction(store,'readwrite');t.objectStore(store).delete(key);t.oncomplete=()=>{d.close();res()};t.onerror=()=>{d.close();rej(t.error)};t.onabort=()=>{d.close();rej(t.error)}});
}
async function idbAll(name,store){
 const d=await openDB(name,store);
 return new Promise((res,rej)=>{
  const t=d.transaction(store,'readonly'),s=t.objectStore(store),out={};
  const q=s.openCursor();
  q.onsuccess=e=>{const c=e.target.result;if(c){out[c.key]=c.value;c.continue()}else res(out)};
  q.onerror=()=>rej(q.error);
  t.oncomplete=()=>d.close();t.onabort=()=>d.close();
 });
}

/* ---------- Local image store in IndexedDB (auto-migrates legacy localStorage images) ---------- */
const MEDIA_DB='ataraxia_local_media',MEDIA_ST='images',MEDIA_CAP=25*1024*1024;
let mediaMigrated=null;
function ensureMediaMigrated(){
 return mediaMigrated||(mediaMigrated=(async()=>{
  try{
   const raw=rd(IMG_LS);if(!raw)return;
   const old=JSON.parse(raw);
   if(old&&typeof old==='object'&&!Array.isArray(old)){
    for(const [k,v] of Object.entries(old)){if(v&&typeof v.data==='string')await idbSet(MEDIA_DB,MEDIA_ST,k,v)}
   }
   rm(IMG_LS);
  }catch(_){}
 })());
}
async function getAllMedia(){
 await ensureMediaMigrated();
 try{return await idbAll(MEDIA_DB,MEDIA_ST)}
 catch(_){try{const o=JSON.parse(rd(IMG_LS)||'{}');return o&&typeof o==='object'?o:{}}catch(__){return {}}}
}
async function replaceAllMedia(map){
 await ensureMediaMigrated();
 try{
  const d=await openDB(MEDIA_DB,MEDIA_ST);
  await new Promise((res,rej)=>{
   const t=d.transaction(MEDIA_ST,'readwrite'),st=t.objectStore(MEDIA_ST);
   st.clear();
   for(const [k,v] of Object.entries(map||{})){if(v&&typeof v.data==='string')st.put(v,k)}
   t.oncomplete=()=>{d.close();res()};t.onerror=()=>{d.close();rej(t.error)};t.onabort=()=>{d.close();rej(t.error)};
  });
  rm(IMG_LS);
 }catch(_){
  // Fallback to localStorage only if IndexedDB is blocked
  try{if(map&&Object.keys(map).length)wr(IMG_LS,JSON.stringify(map));else rm(IMG_LS)}catch(__){}
 }
}

window.localMedia=async(path,b={})=>{
 if(locked)throw new Error('Unlock first.');
 if(path!=='media')throw new Error('Not available.');
 await ensureMediaMigrated();
 if(b.action==='upload'){
  if(typeof b.data!=='string'||!/^[A-Za-z0-9+/=]+$/.test(b.data))throw new Error('Bad image.');
  const all=await getAllMedia();
  const used=Object.values(all).reduce((n,i)=>n+(+i.size||0),0);
  const size=Math.ceil(b.data.length*3/4);
  if(used+size>MEDIA_CAP)throw new Error('Local image storage is full (25 MB). Delete some images first.');
  const key='img_'+Date.now().toString(36)+BK.b64(BK.rnd(5)).replace(/[^A-Za-z0-9]/g,'');
  const rec={data:b.data,size,name:String(b.name||'image').slice(0,80),at:Date.now()};
  try{await idbSet(MEDIA_DB,MEDIA_ST,key,rec)}
  catch(_){all[key]=rec;if(!wr(IMG_LS,JSON.stringify(all)))throw new Error('Browser storage is full. Delete some images first.')}
  return {key,size};
 }
 if(b.action==='get'){
  let rec=null;try{rec=await idbGet(MEDIA_DB,MEDIA_ST,b.key)}catch(_){}
  if(!rec){const all=await getAllMedia();rec=all[b.key]}
  if(!rec)throw new Error('Image not found.');
  return {data:rec.data};
 }
 if(b.action==='list'){
  const all=await getAllMedia();
  return {images:Object.keys(all).map(k=>({key:k,size:all[k].size,name:all[k].name,at:all[k].at||0})).sort((a,b)=>(b.at||0)-(a.at||0))};
 }
 if(b.action==='delete'){
  try{await idbDel(MEDIA_DB,MEDIA_ST,b.key)}catch(_){}
  const raw=rd(IMG_LS);if(raw){try{const o=JSON.parse(raw);delete o[b.key];wr(IMG_LS,JSON.stringify(o))}catch(_){}}
  return {ok:true};
 }
 throw new Error('Not available.');
};

/* ---------- In-place workspace adoption (shared API with online.js) ---------- */
function adopt(o,keep){
 if(!validAppData(o))throw new Error('Invalid workspace data');
 const sigP=p=>JSON.stringify([p.variants&&p.variants.length?p.variants.map(v=>v.content):p.content,p.activeVariant||0]);
 const was=new Map(appData.pages.map(p=>[p.id,sigP(p)]));
 if(!keep){_undo.length=0;paintUndo();appClipboard=null}
 load(o);
 const is=new Map(appData.pages.map(p=>[p.id,sigP(p)]));
 const gone=id=>!keep||!is.has(id)||was.get(id)!==is.get(id);
 Object.keys(varVals).filter(id=>!chats.some(c=>c.pages.some(p=>p.id===id))).forEach(id=>{if(gone(id))delete varVals[id]});
 Object.keys(variantVals).forEach(id=>{if(gone(id))delete variantVals[id]});
 persistView();flushLocal();applyTheme();applySiteName(true);renderAll();
}
window.adoptData=adopt;

/* ---------- Lock screen (fixed tickClock name so it never collides with auto-save) ---------- */
function msg(t,bad){const m=G('lk-msg');m.textContent=t;m.classList.toggle('bad',!!bad)}
function tickClock(){const d=new Date();G('lk-clock').textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}).replace(/\s?[ap]\.?m\.?$/i,'');G('lk-date').textContent=d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})}
function setLocked(on){
 locked=on;
 if(on)window.dispatchEvent(new Event('app-locked'));
 document.documentElement.classList.toggle('unlocked',!on);
 [...document.body.children].forEach(n=>{if(n.id!=='lock'&&n.tagName!=='SCRIPT')n.toggleAttribute('inert',on)});
 clearInterval(clockTimer);
 paintDirty();
 if(on){tickClock();clockTimer=setInterval(tickClock,5000)}else if(document.activeElement)document.activeElement.blur();
}
function clearFields(){['lk-pass','lk-pass2'].forEach(id=>G(id).value='')}
function setMode(m){
 mode=m;G('lk-card').dataset.m=m;clearFields();
 ['lk-pass','lk-pass2'].forEach(id=>G(id).type='password');
 G('lk-show').textContent='Show password';
 G('lk-pass').setAttribute('autocomplete',m==='import'?'new-password':'off');
 if(m==='signup')G('lk-user').value='';
 msg(DEF[m]||'');paint();
 setTimeout(()=>(m==='signup'?G('lk-user'):G('lk-pass')).focus(),60);
}
function fail(t){msg(t,true);const c=G('lk-card');c.classList.remove('err');void c.offsetWidth;c.classList.add('err');clearFields()}
function unlock(){
 clearFields();setLocked(false);paint();paintAcct();paintDirty();fsAfterUnlock();
}
function lockNow(){
 if(locked)return;
 document.querySelectorAll('.ov.open').forEach(o=>o.classList.remove('open'));
 if(typeof closeMenus==='function')closeMenus();
 PW='';setMode(getAuth()?'login':'signup');setLocked(true);
}
window.lockNow=lockNow;

/* ---------- Avatar ---------- */
function avatar(){const a=rd(KA);return typeof a==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(a)?a:''}
function setAv(id,a){const e=G(id);if(!e)return;e.textContent='';if(a){const i=new Image();i.alt='';i.src=a;e.appendChild(i)}else e.innerHTML=PERSON}
function paint(){const a=avatar();setAv('set-av',a);setAv('lk-av',mode==='signup'?'':a)}
function fit(file){return new Promise((res,rej)=>{
 if(!file||!/^image\//.test(file.type))return rej();
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{try{const S=256,m=Math.min(img.naturalWidth,img.naturalHeight);if(!m)throw 0;
  const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S,S);
  x.drawImage(img,(img.naturalWidth-m)/2,(img.naturalHeight-m)/2,m,m,0,0,S,S);res(c.toDataURL('image/jpeg',.82))}catch(e){rej()}finally{URL.revokeObjectURL(url)}};
 img.onerror=()=>{URL.revokeObjectURL(url);rej()};img.src=url})}
async function saveAvatar(d){if(d){if(!wr(KA,d)){toast('Could not store the picture (browser storage is full or blocked).');return}}else rm(KA);paint();markChanged()}
window.setAvatar=saveAvatar;
function paintAcct(){const a=getAuth();const el=G('acct-st');if(el)el.textContent=a?'Local profile: '+a.u+(PW?' (password protected).':' (no password — auto-unlocks).'):'No profile yet.'}

/* ---------- Snapshot & change detection ---------- */
function buildSnapshotSync(){
 const store={};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^ataraxia_/.test(k)&&!SKIP.has(k))store[k]=localStorage.getItem(k)}
 const o={};Object.keys(store).sort().forEach(k=>o[k]=store[k]);
 return {user:rd(KL)||'',auth:getAuth(),appData,store:o};
}
async function buildFullSnapshot(){
 const snap=buildSnapshotSync();
 const media=await getAllMedia();
 if(media&&Object.keys(media).length)snap.media=media;
 return snap;
}
function hash(s){let h=2166136261,g=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=Math.imul(h^c,16777619);g=(Math.imul(g,33)+c)|0}return (h>>>0).toString(36)+(g>>>0).toString(36)+s.length}
const sig=()=>hash(JSON.stringify(buildSnapshotSync()));
const isDirty=()=>!locked&&!!getAuth()&&rd(KSIG)!==sig();

async function makeDataTxt(snap,stamp){
 const full=snap||await buildFullSnapshot();
 return BK.encryptEnvelope(full,PW,stamp||Date.now(),BK.ITER);
}

/* ---------- Atomic, in-place Universal Import (never reloads, never loses data on quota error) ---------- */
function localData(){try{const d=JSON.parse(rd(KDATA)||'null');return validAppData(d)?d:null}catch(e){return null}}

async function applyPayloadInPlace(payload,filePw,handleToLink){
 if(!payload||!validAppData(payload.appData))throw 'The data file is not valid.';
 // Snapshot existing localStorage keys so any write failure rolls back atomically
 const backupLS={};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^ataraxia_/.test(k)||k===KDATA)backupLS[k]=localStorage.getItem(k)}

 const incomingStore=payload.store&&typeof payload.store==='object'?payload.store:{};
 // Extract images from either new `payload.media` or legacy `store.ataraxia_images`
 let incomingMedia=null;
 if(payload.media&&typeof payload.media==='object'&&!Array.isArray(payload.media)){
  incomingMedia=payload.media;
 }else if(typeof incomingStore[IMG_LS]==='string'){
  try{const parsed=JSON.parse(incomingStore[IMG_LS]);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))incomingMedia=parsed}catch(_){}
 }

 // Determine local profile auth: keep current local profile if already signed in, else adopt file's auth or create blank-password profile
 const existingAuth=getAuth();
 let nextAuth=existingAuth;
 let nextPw=PW;
 if(!existingAuth){
  const fa=payload.auth;
  if(fa&&typeof fa.s==='string'&&typeof fa.v==='string'){
   nextAuth={u:String(fa.u||payload.user||'user').slice(0,40),s:fa.s,i:+fa.i||BK.ITER,v:fa.v};
   nextPw=typeof filePw==='string'?filePw:'';
  }else{
   const nm=String(payload.user||'user').slice(0,40),salt=BK.b64(BK.rnd(16));
   nextAuth={u:nm,s:salt,i:BK.ITER,v:await BK.verif('',salt,BK.ITER)};
   nextPw='';
  }
 }

 try{
  for(const k of Object.keys(backupLS)){if(/^ataraxia_/.test(k)&&k!==AUTH&&k!==KL)rm(k)}
  for(const [k,v] of Object.entries(incomingStore)){
   if(/^ataraxia_[a-z0-9_]{1,60}$/.test(k)&&!SKIP.has(k)&&typeof v==='string'){
    if(!wr(k,v))throw new Error('Browser storage is full.');
   }
  }
  if(!wr(KDATA,JSON.stringify(payload.appData)))throw new Error('Browser storage is full.');
  if(!wr(AUTH,JSON.stringify(nextAuth)))throw new Error('Browser storage is full.');
  wr(KL,nextAuth.u);
  if(incomingMedia)await replaceAllMedia(incomingMedia);
 }catch(e){
  // Atomic rollback on failure
  for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(/^ataraxia_/.test(k)||k===KDATA)rm(k)}
  for(const [k,v] of Object.entries(backupLS))wr(k,v);
  throw 'Could not save imported data into browser storage (storage may be full). Your previous data was kept.';
 }

 PW=nextPw;
 adopt(payload.appData);
 const stamp=Math.max(+payload.saved||0,(embedded()||{}).saved||0);
 wr(KFS,String(stamp));

 if(handleToLink&&canFS()&&!/\.html?$/i.test(handleToLink.name)){
  link.h=handleToLink;fsState='ok';
  idbSet(FS_DB,FS_ST,'h:'+curName(),{h:handleToLink}).catch(()=>{});
 }
 // If we preserved a different local password or merged items, mark dirty so next save updates the file cleanly
 wr(KSIG,sig());dirtyNow=false;
 if(locked)unlock();else{paint();paintAcct();paintDirty()}
 if(window.PageImages)window.PageImages.refreshUsage();
 toast('Data loaded!'+(handleToLink&&link.h===handleToLink?' Linked to '+handleToLink.name+' for saving.':''));
}

async function importParsed(parsed,handleToLink,fromLockScreen){
 const mountIn=fromLockScreen?G('lock'):document.body;
 const proceed=(payload,filePw)=>{
  if(!payload||!validAppData(payload.appData))throw 'The data file is not valid.';
  const L=getAuth()?localData():null;
  const D=L?BK.diffData(L,payload.appData):null;
  if(BK.hasDiff(D)){
   BK.openReviewDialog({
    D,mountIn,
    subtitle:'This file will replace what is currently on this device. Tick anything unique here that you want to keep.',
    onImport:async keep=>{
     try{
      const merged=Object.assign({},payload,{appData:BK.mergeKeep(payload.appData,L,keep)});
      await applyPayloadInPlace(merged,filePw,handleToLink);
      // Merged changes differ from the file on disk -> mark dirty so user can save merged copy
      rm(KSIG);dirtyNow=true;paintDirty();
     }catch(e){toast(typeof e==='string'?e:'Could not import that file.')}
    }
   });
  }else{
   applyPayloadInPlace(payload,filePw,handleToLink).catch(e=>toast(typeof e==='string'?e:'Could not import that file.'));
  }
 };

 if(parsed.kind==='plain'){
  const store=parsed.avatar?{[KA]:parsed.avatar}:{};
  proceed({appData:parsed.appData,store,saved:parsed.saved||0},'');
  return;
 }

 // Encrypted ataraxia-userdata: silently try blank password first!
 const auto=await BK.tryAutoDecrypt(parsed.envelope);
 if(auto.ok){
  proceed(auto.payload,'');
  return;
 }

 // Password required: use lock-screen input if locked, or themed in-app modal if unlocked
 if(fromLockScreen&&locked){
  pendParsed=parsed;pendHandle=handleToLink||null;
  setMode('import');
  return;
 }
 BK.openPasswordDialog({
  title:'Enter file password',
  subtitle:'This file is encrypted. Type the file password used when saving it.',
  mountIn,
  onSubmit:async pw=>{
   const payload=await BK.decryptEnvelope(parsed.envelope,pw);
   proceed(payload,pw);
  }
 });
}

async function importFromFileObject(file,handleToLink,fromLockScreen){
 if(!file)return;
 if(file.size>40*1048576){toast('That file is too large (max 40 MB).');return}
 try{
  const txt=await file.text();
  const parsed=BK.parseAnyBackupText(txt);
  await importParsed(parsed,handleToLink,fromLockScreen);
 }catch(e){
  const m='That file is not a valid Ataraxia data file (.txt, .json, or legacy .html).';
  if(fromLockScreen&&locked)fail(m);else toast(m);
 }
}

async function openAndImport(linkTxtHandle,fromLockScreen){
 if(linkTxtHandle&&typeof window.showOpenFilePicker==='function'){
  try{
   const [h]=await showOpenFilePicker({
    id:'ataraxia-userdata-open',
    multiple:false,
    types:[{description:'Ataraxia backups (.txt, .json, .html)',accept:{'text/plain':['.txt'],'application/json':['.json'],'text/html':['.html','.htm']}}]
   });
   const file=await h.getFile();
   const canLink=!/\.html?$/i.test(h.name)&&!/\.json$/i.test(h.name);
   await importFromFileObject(file,canLink?h:null,fromLockScreen);
   return;
  }catch(e){if(e&&e.name==='AbortError')return}
 }
 (fromLockScreen?G('lk-impf'):G('bk-file')).click();
}

/* ---------- Lock form submit ---------- */
async function attempt(e){
 e.preventDefault();if(busy)return;busy=true;G('lk-card').classList.add('busy');
 try{
  const pw=G('lk-pass').value;
  if(mode==='signup'){
   if(pw!==G('lk-pass2').value)return fail("Passwords don't match.");
   const nm=G('lk-user').value.trim().slice(0,40)||'user',salt=BK.b64(BK.rnd(16));
   wr(AUTH,JSON.stringify({u:nm,s:salt,i:BK.ITER,v:await BK.verif(pw,salt,BK.ITER)}));
   wr(KL,nm);PW=pw;wr(KSIG,sig());unlock();
  }else if(mode==='login'){
   if(Date.now()<until)return fail('Too many attempts. Wait '+Math.ceil((until-Date.now())/1000)+' s.');
   const a=getAuth();if(!a)return setMode('signup');
   if(await BK.verif(pw,a.s,a.i||BK.ITER)===a.v){fails=0;PW=pw;unlock()}
   else{fails++;if(fails>=5){until=Date.now()+30000;fails=0}fail('Incorrect password.')}
  }else if(mode==='import'&&pendParsed){
   let payload;
   try{payload=await BK.decryptEnvelope(pendParsed.envelope,pw)}
   catch(_){return fail('Wrong file password. Use the password from when the file was saved (not your online account password).')}
   if(!payload||!validAppData(payload.appData))return fail('The data file is not valid.');
   const h=pendHandle;pendParsed=null;pendHandle=null;
   const L=getAuth()?localData():null,D=L?BK.diffData(L,payload.appData):null;
   if(BK.hasDiff(D)){
    BK.openReviewDialog({
     D,mountIn:G('lock'),
     onCancel:()=>{setMode(getAuth()?'login':'signup')},
     onImport:async keep=>{
      try{
       const merged=Object.assign({},payload,{appData:BK.mergeKeep(payload.appData,L,keep)});
       await applyPayloadInPlace(merged,pw,h);
       rm(KSIG);dirtyNow=true;paintDirty();
      }catch(x){fail(typeof x==='string'?x:'Could not import that file.')}
     }
    });
    return;
   }
   try{await applyPayloadInPlace(payload,pw,h)}catch(x){fail(typeof x==='string'?x:'Could not import that file.')}
  }
 }finally{busy=false;G('lk-card').classList.remove('busy')}
}

/* ---------- Floating quick-save button + File System Access saving ---------- */
const FS_DB='ataraxia_files',FS_ST='kv';
const canFS=()=>typeof window.showSaveFilePicker==='function';
let link={h:null,auto:true,ready:null},saving=false,again=false,fsState='',lastTick='',dirtyNow=false;

const pill=document.createElement('button');pill.type='button';pill.id='bk-pill';pill.hidden=true;
pill.title='Save userdata (Ctrl+S)';pill.setAttribute('aria-label','Save userdata to file');
pill.style.cssText='position:fixed;left:14px;bottom:14px;z-index:70;width:44px;height:44px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid var(--line);background:var(--surf);color:var(--txt);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.18)';
pill.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>';
pill.onclick=()=>saveDataFile();document.body.appendChild(pill);
const dot=document.createElement('i');dot.style.cssText='position:absolute;right:5px;top:5px;width:10px;height:10px;border-radius:50%;display:none;box-shadow:0 0 0 2px var(--surf)';pill.appendChild(dot);

function loadLink(){
 return link.ready||(link.ready=(async()=>{
  try{const r=await idbGet(FS_DB,FS_ST,'h:'+curName());if(r&&r.h&&!/\.html?$/i.test(r.h.name))link.h=r.h}catch(e){}
  try{if(await idbGet(FS_DB,FS_ST,'auto')===false)link.auto=false}catch(e){}
  paintFs();
 })());
}
async function fsPerm(h,ask){const o={mode:'readwrite'};try{if(await h.queryPermission(o)==='granted')return true;return ask?await h.requestPermission(o)==='granted':false}catch(e){return false}}
async function fileStamp(h){
 try{
  const f=await h.getFile();if(!f.size)return 0;
  const x=await f.text();
  try{const j=JSON.parse(x);if(j.app==='ataraxia-userdata')return +j.saved||0}catch(_){}
  const i=x.indexOf(BK.EMBED_MARK);if(i<0)return 0;
  const t=x.slice(i+BK.EMBED_MARK.length,i+BK.EMBED_MARK.length+900);
  const m=/"saved":\s*(\d+)/.exec(t);return m?+m[1]:0;
 }catch(e){return 0}
}
const pickSaveHandle=()=>showSaveFilePicker({
 id:'ataraxia-userdata-save',
 suggestedName:curName(),
 types:[{description:'Ataraxia user data (.txt)',accept:{'text/plain':['.txt']}}]
});

async function saveDataFile(o){
 o=o||{};
 if(locked){if(!o.auto)toast('Unlock first.');return false}
 if(saving){again=true;return false}
 saving=true;
 try{
  if(typeof flushLocal==='function')flushLocal();
  let h=null;
  if(canFS()){
   await loadLink();
   h=o.as?null:link.h;
   if(h&&!await fsPerm(h,!o.auto)){if(o.auto){fsState='perm';return false}h=null}
   if(!h){
    if(o.auto){fsState='nolink';return false}
    try{h=await pickSaveHandle()}catch(e){if(e&&e.name==='AbortError')return false;throw e}
    if(/\.html?$/i.test(h.name)){
     toast('Pick a .txt file (like Ataraxia_userdata.txt), not your .html app file.');
     return false;
    }
    link.h=h;fsState='';
    idbSet(FS_DB,FS_ST,'h:'+curName(),{h}).catch(()=>{});
   }
   const t=await fileStamp(h);
   if(t>(+rd(KFS)||0)){
    if(o.auto){fsState='conflict';return false}
    const choice=await BK.openChoiceDialog({
     title:'File on disk is newer',
     subtitle:h.name+' has newer data saved on '+new Date(t).toLocaleString()+'. What would you like to do?',
     choices:[
      {label:'Cancel',value:'cancel',variant:'out',alignLeft:true},
      {label:'Load newer file',value:'load',variant:'tone',primary:true},
      {label:'Overwrite with screen',value:'overwrite',variant:'danger'}
     ]
    });
    if(choice==='load'){
     saving=false;
     await importFromFileObject(await h.getFile(),h,false);
     return true;
    }
    if(choice!=='overwrite')return false;
   }
  }
  const syncSnap=buildSnapshotSync(),s=hash(JSON.stringify(syncSnap)),stamp=Date.now();
  const fullSnap=await buildFullSnapshot();
  const txt=await makeDataTxt(fullSnap,stamp);
  if(h){
   const w=await h.createWritable();
   try{await w.write(txt);await w.close()}catch(e){try{await w.abort()}catch(_){}throw e}
  }else{
   BK.downloadBlob(new Blob([txt],{type:'text/plain;charset=utf-8'}),curName());
  }
  wr(KFS,String(stamp));wr(KSIG,s);fsState='ok';dirtyNow=sig()!==s;
  if(!o.auto)toast(h?'Saved to '+h.name+'.':'Downloaded '+curName()+'.');
  return true;
 }catch(e){
  const nf=e&&e.name==='NotFoundError';
  if(nf){link.h=null;idbSet(FS_DB,FS_ST,'h:'+curName(),{h:null}).catch(()=>{})}
  fsState=nf?'nolink':'err';
  if(!o.auto)toast(nf?'The linked file was moved or deleted. Click Save now to pick it again.':'Could not save the file ('+((e&&e.name)||'error')+'). Try Download copy (.txt).');
  return false;
 }finally{saving=false;paintFs();if(again){again=false;setTimeout(tickAutoSave,300)}}
}

async function saveCopyAs(){
 if(locked){toast('Unlock first.');return false}
 if(typeof flushLocal==='function')flushLocal();
 try{
  let h=null;
  if(canFS()){
   try{
    h=await showSaveFilePicker({
     id:'ataraxia-userdata-saveas',
     suggestedName:curName(),
     types:[{description:'Ataraxia user data (.txt)',accept:{'text/plain':['.txt']}}]
    });
   }catch(e){if(e&&e.name==='AbortError')return false;throw e}
   if(/\.html?$/i.test(h.name)){
    toast('Pick a .txt file (like Ataraxia_userdata.txt), not your .html app file.');
    return false;
   }
  }
  const txt=await makeDataTxt(await buildFullSnapshot(),Date.now());
  if(h){
   const w=await h.createWritable();
   try{await w.write(txt);await w.close()}catch(e){try{await w.abort()}catch(_){}throw e}
   toast('Saved a copy to '+h.name+'.');
  }else{
   BK.downloadBlob(new Blob([txt],{type:'text/plain;charset=utf-8'}),curName());
   toast('Downloaded a copy ('+curName()+').');
  }
  return true;
 }catch(e){
  if(e&&e.name!=='AbortError')toast('Could not save a copy ('+((e&&e.name)||'error')+').');
  return false;
 }
}

async function downloadCopyTxt(){
 if(locked){toast('Unlock first.');return}
 if(typeof flushLocal==='function')flushLocal();
 try{
  const txt=await makeDataTxt(await buildFullSnapshot(),Date.now());
  BK.downloadBlob(new Blob([txt],{type:'text/plain;charset=utf-8'}),curName());
  toast(PW?'Downloaded encrypted copy ('+curName()+').':'Downloaded copy ('+curName()+', no password).');
 }catch(e){toast('Could not create the data file.')}
}

function downloadBlankOfflineHtml(){
 if(typeof generateUpdatedHtmlString!=='function'){toast('Cannot export blank HTML right now.');return}
 const raw=generateUpdatedHtmlString(BK.EMPTY_DATA);
 BK.downloadBlob(new Blob([raw],{type:'text/html;charset=utf-8'}),'Ataraxia_base.html');
 toast('Downloaded blank offline app (Ataraxia_base.html).');
}

const fmtT=t=>t?new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';
function paintFs(){
 const t=+rd(KFS)||0,bad=fsState==='perm'||fsState==='conflict'||fsState==='err'||(fsState==='nolink'&&!!link.h);
 let s;
 if(!canFS())s='This browser saves by downloading '+curName()+'. Use Chrome or Edge for automatic in-place saving.';
 else if(!link.h)s='No userdata file linked yet. Click Save now (or Load / Import file) to connect '+curName()+'.';
 else s='Linked to '+link.h.name+'.'+(t?' Last saved '+fmtT(t)+'.':'');
 if(fsState==='perm')s+=' Click Save now once after restarting your browser to allow saving again.';
 if(fsState==='conflict')s+=' The file on disk is newer. Click Save now to load it or overwrite it.';
 if(fsState==='err')s+=' The last save failed. Try Choose save file or Download copy (.txt).';
 if(dirtyNow)s+=' You have unsaved changes.';
 const st=G('fs-st');if(st)st.textContent=s;
 const sw=G('fs-auto');if(sw){sw.disabled=!canFS();sw.classList.toggle('on',link.auto&&canFS());sw.setAttribute('aria-checked',String(link.auto&&canFS()))}
 dot.style.display=(dirtyNow||bad)?'block':'none';
 dot.style.background=bad?'#ff453a':'#ff9f0a';
 pill.title=bad?'Save file needs attention — click to save (Ctrl+S)':dirtyNow?'Unsaved changes — click to save (Ctrl+S)':'Saved — click to save again (Ctrl+S)';
}
function paintDirty(){pill.hidden=locked||!getAuth();paintFs()}
function markChanged(){dirtyNow=isDirty();paintDirty()}

async function tickAutoSave(){
 if(locked||!getAuth())return;
 const cur=sig();dirtyNow=cur!==rd(KSIG);
 if(dirtyNow&&link.auto&&link.h&&canFS()&&cur===lastTick&&!saving&&(fsState===''||fsState==='ok')){
  await saveDataFile({auto:true});
 }
 lastTick=cur;paintFs();
}
async function fsAfterUnlock(){
 await loadLink();
 if(link.h&&!await fsPerm(link.h,false))fsState='perm';
 tickAutoSave();
}
setInterval(tickAutoSave,3000);
window.onPersist=()=>{dirtyNow=true;paintFs()};

/* Legacy embedded ATX_USERDATA support if someone opens an older saved HTML copy */
function embedded(){
 const e=G('ATX_USERDATA'),t=e?e.textContent.trim():'';if(!t)return null;
 try{const h=JSON.parse(t);return h&&h.app==='ataraxia-userdata'?{kind:'encrypted',envelope:h,saved:+h.saved||0,source:'embedded'}:null}catch(x){return null}
}

/* ---------- Wiring ---------- */
window.lockClean=c=>{c.classList.remove('unlocked');{const w=c.querySelector('#lk-wall');if(w)w.remove()}c.removeAttribute('style');c.querySelectorAll('[inert]').forEach(n=>n.removeAttribute('inert'));
 ['lk-av','set-av'].forEach(id=>{const n=c.querySelector('#'+id);if(n)n.textContent=''});{const n=c.querySelector('#bk-pill');if(n)n.remove()}
 const k=c.querySelector('#lk-card');if(k){k.dataset.m='login';k.classList.remove('err','busy')}
 const m=c.querySelector('#lk-msg');if(m){m.textContent='';m.className='lk-msg'}
 ['acct-st','fs-st'].forEach(id=>{const n=c.querySelector('#'+id);if(n)n.textContent=''});
 c.querySelectorAll('input').forEach(n=>{n.removeAttribute('value');n.removeAttribute('checked')})};

G('lk-card').addEventListener('submit',attempt);
G('lk-imp').onclick=()=>openAndImport(true,true);
G('lk-impf').onchange=e=>{const f=e.target.files[0];e.target.value='';importFromFileObject(f,null,true)};
G('lk-cancel').onclick=()=>{pendParsed=null;pendHandle=null;setMode(getAuth()?'login':'signup')};
G('lk-show').onclick=()=>{const on=G('lk-pass').type==='password';['lk-pass','lk-pass2'].forEach(id=>G(id).type=on?'text':'password');G('lk-show').textContent=on?'Hide password':'Show password'};
G('av-up').onclick=()=>G('av-file').click();
G('av-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await saveAvatar(await fit(f));toast('Profile picture updated.')}catch(x){toast('That file could not be read as an image.')}};
G('av-rm').onclick=async()=>{await saveAvatar('');toast('Profile picture removed.')};
G('set-lock').onclick=()=>{closeModal('settings-modal');lockNow()};
G('fs-save').onclick=()=>saveDataFile();
G('fs-save-as').onclick=saveCopyAs;
G('fs-as').onclick=()=>saveDataFile({as:true});
G('fs-load').onclick=()=>openAndImport(true,false);
G('fs-auto').onclick=()=>{if(!canFS())return;link.auto=!link.auto;idbSet(FS_DB,FS_ST,'auto',link.auto).catch(()=>{});paintFs();toast(link.auto?'Auto-save on.':'Auto-save off.')};
G('bk-save').onclick=downloadCopyTxt;
G('bk-imp').onclick=()=>G('bk-file').click();
G('bk-file').onchange=e=>{const f=e.target.files[0];e.target.value='';importFromFileObject(f,null,false)};
G('bk-base').onclick=downloadBlankOfflineHtml;
G('st-pwgo').onclick=async()=>{
 const a=getAuth(),o=G('st-pw0').value,n=G('st-pw1').value,n2=G('st-pw2').value;
 if(!a||!(await BK.verif(o,a.s,a.i||BK.ITER)===a.v)){toast('Current password is incorrect.');return}
 if(n!==n2){toast("New passwords don't match.");return}
 const salt=BK.b64(BK.rnd(16));
 wr(AUTH,JSON.stringify({u:a.u,s:salt,i:BK.ITER,v:await BK.verif(n,salt,BK.ITER)}));
 PW=n;['st-pw0','st-pw1','st-pw2'].forEach(i=>G(i).value='');
 rm(KSIG);paintAcct();markChanged();
 // Automatically re-save linked file if permitted so browser & disk passwords never drift
 if(link.h&&canFS()&&await fsPerm(link.h,false)){
  const ok=await saveDataFile({auto:true});
  toast(ok?'Password updated and saved to '+link.h.name+'.':'Password updated. Click Save now to update your file.');
 }else{
  toast('Password updated. Click Save now to update your userdata file.');
 }
};

addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&String(e.key).toLowerCase()==='s'&&!locked){e.preventDefault();saveDataFile()}},true);
addEventListener('storage',paintDirty);
addEventListener('beforeunload',e=>{if(isDirty()){e.preventDefault();e.returnValue=''}});

/* ---------- Boot: auto-unlock blank-password profiles & handle legacy embedded ATX_USERDATA ---------- */
(async()=>{
 await ensureMediaMigrated();
 const a=getAuth(),E=embedded();
 if(E&&(!a||E.saved>(+rd(KFS)||0))){
  setLocked(true);
  await importParsed(E,null,true);
  return;
 }
 if(a){
  // If user chose no password (blank), auto-unlock seamlessly on open!
  try{
   if(await BK.verif('',a.s,a.i||BK.ITER)===a.v){
    PW='';unlock();return;
   }
  }catch(_){}
  setMode('login');setLocked(true);
 }else{
  setMode('signup');setLocked(true);
 }
 paintAcct();paintFs();
})();
})();
