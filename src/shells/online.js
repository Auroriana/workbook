/* Online profile, Firebase Auth + Realtime Database sync, cloud backups, and offline export. */
(function(){
'use strict';
const G=id=>document.getElementById(id);
const BK=window.AtaraxiaBackup;
const KP='ataraxia_stay',KA='ataraxia_avatar',KD='ataraxia_dirty',KS='ataraxia_seen',KL='ataraxia_last',KDATA='paano_ba_yan_data';
const SKIP=new Set(['ataraxia_stay','ataraxia_dirty','ataraxia_seen','ataraxia_last','ataraxia_fx_ok','ataraxia_chats','ataraxia_chat_trash','ataraxia_auth','ataraxia_savedsig','ataraxia_filestamp']);
const API_ORIGIN='https://workbook-nu-ashen.vercel.app';
const CFG={apiKey:"AIzaSyDxEgrANR-Ccbz58hx3JzhLX-rcp2Soe2I",authDomain:"ataraxia-77692.firebaseapp.com",databaseURL:"https://ataraxia-77692-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"ataraxia-77692",storageBucket:"ataraxia-77692.firebasestorage.app",messagingSenderId:"131850691296",appId:"1:131850691296:web:7c4a3ce3660328474e6685"};
const FB='https://www.gstatic.com/firebasejs/10.14.1/';
const DEV=Math.random().toString(36).slice(2,10);
const BLANK=()=>({books:[],chapters:[],pages:[],containers:[],settings:{}});
const srv=()=>Date.now()+(window.__srvSkew||0);
const rd=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const rm=k=>{try{localStorage.removeItem(k)}catch(e){}};
const toast=m=>{if(typeof showToast==='function')showToast(m)};
const PERSON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';
const mail=u=>u+'@ataraxia.app';
const normUser=s=>{s=s.trim().toLowerCase();return /^[a-z0-9_-]{3,24}$/.test(s)?s:''};
const pwCheck=(p,p2)=>p.length<8?'Password must be at least 8 characters':p!==p2?"Passwords don't match":'';
let invKey='',AU=null,DB=null,auth=null,db=null,uid=null,entered=null,name='',mode='login',purpose='signup',busy=false,manual=false,fresh=null,clockTimer=0,offline=false,syncTxt='',softLock=false;
let pushT=0,edits=0,lastSeen=0,pendV=null,applying=false,unsub=null,pendTimer=0;

const te=new TextEncoder();
async function pbkdf(secret,salt){const k=await crypto.subtle.importKey('raw',te.encode(secret),'PBKDF2',false,['deriveBits']);
 return BK.b64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode(salt),iterations:100000},k,256)))}
const fbPass=(u,p)=>pbkdf(p,'ataraxia:'+u);

async function api(path,body){
 const origin=location.protocol==='file:'?API_ORIGIN:'';
 if(!origin&&location.protocol==='file:')throw 'Set API_ORIGIN to your Vercel URL to connect from disk';
 let r;try{r=await fetch(origin+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}catch(e){throw 'No connection to the server'}
 let d={};try{d=await r.json()}catch(e){}
 if(!r.ok)throw d.error||('Server error ('+r.status+')');return d;
}

window.serverRequest=async(path,body={})=>{
 if(!document.documentElement.classList.contains('unlocked')||!auth?.currentUser)throw new Error('Sign in online to use cloud images and sync.');
 return api(path,{...body,token:await auth.currentUser.getIdToken()});
};
window.__MEDIA_BACKEND__={
 request:body=>window.serverRequest('media',body&&body.action==='store'?Object.assign({},body,{action:'upload'}):body),
 cap:5*1024*1024,capLabel:'5 MB',manageLabel:'Manage images',
 keyRe:/^[a-f0-9]{64}\/[a-f0-9]{48}$/,
 savingMsg:'Compressing and uploading…',savedPrefix:'Uploaded · ',
 usageNote:' Deleting affects all shared copies.',
 deletePrompt:name=>'Delete "'+name+'" from the server? Every page and shared copy using this image will lose it. This can\'t be undone.'
};

/* ---------- login screen ---------- */
const DEFMSG={login:'Log in to your account',key:'Enter the master key to continue',signup:'Create your account',reset:'Reset your password with the master key'};
function msg(t,bad){const m=G('lk-msg');m.textContent=t;m.classList.toggle('bad',!!bad)}
function tickClock(){const d=new Date();G('lk-clock').textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}).replace(/\s?[ap]\.?m\.?$/i,'');G('lk-date').textContent=d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})}
function setLocked(on){
 if(on)window.dispatchEvent(new Event('app-locked'));
 document.documentElement.classList.toggle('unlocked',!on);
 [...document.body.children].forEach(n=>{if(n.id!=='lock'&&n.tagName!=='SCRIPT')n.toggleAttribute('inert',on)});
 clearInterval(clockTimer);
 if(on){tickClock();clockTimer=setInterval(tickClock,5000)}else if(document.activeElement)document.activeElement.blur();
}
function setMode(m,p){mode=m;if(p)purpose=p;G('lk-card').dataset.m=m;
 G('lk-pass').placeholder=m==='reset'?'New password (8+ chars)':'Password';
 G('lk-pass').autocomplete=m==='login'?'current-password':'new-password';
 ['lk-pass','lk-pass2','lk-key','lk-rc'].forEach(id=>G(id).value='');
 if(m==='login'&&!G('lk-user').value)G('lk-user').value=rd(KL)||'';
 msg(DEFMSG[m]||'');paint();
 setTimeout(()=>{(m==='key'?G('lk-key'):(m==='login'&&G('lk-user').value)?G('lk-pass'):G('lk-user')).focus()},60);
}
function fail(t){msg(t,true);const c=G('lk-card');c.classList.remove('err');void c.offsetWidth;c.classList.add('err');['lk-pass','lk-pass2','lk-key','lk-rc'].forEach(id=>G(id).value='')}
function errText(x){if(typeof x==='string')return x;const c=(x&&x.code)||'',t=(x&&x.message)||'';
 if(c==='auth/email-already-in-use')return 'That username is already taken';
 if(/auth\/(invalid-credential|wrong-password|user-not-found|invalid-login-credentials|invalid-email)/.test(c))return 'Incorrect username or password';
 if(c==='auth/too-many-requests')return 'Too many attempts. Try again in a few minutes';
 if(c==='auth/network-request-failed')return 'No connection. Check your internet';
 if(c==='auth/operation-not-allowed')return 'Email/Password sign-in is not enabled in Firebase yet';
 if(/PERMISSION_DENIED/i.test(c+t))return 'The database rules blocked this. Publish the rules from the guide';
 return 'Something went wrong ('+(c||t||'unknown')+')';
}
async function setPersist(){const st=G('lk-stay').checked;wr(KP,st?'1':'0');try{await AU.setPersistence(auth,st?AU.browserLocalPersistence:AU.browserSessionPersistence)}catch(e){}}
const needNet=()=>{if(!auth)throw 'Still connecting. Try again in a moment'};
async function doKey(){const k=G('lk-key').value;if(!k)throw 'Enter the master key';msg('Checking…');await api('key',{key:k});invKey=k;setMode('signup')}
async function doLogin(){needNet();const u=G('lk-user').value.trim().toLowerCase(),p=G('lk-pass').value;if(!u||!p)throw 'Enter your username and password';
 manual=true;msg('Signing in…');const fp=await fbPass(u,p);await setPersist();const c=await AU.signInWithEmailAndPassword(auth,mail(u),fp);await enter(c.user)}
async function doSignup(){needNet();const u=normUser(G('lk-user').value),p=G('lk-pass').value,bad=pwCheck(p,G('lk-pass2').value);
 if(!u)throw 'Username: 3 to 24 characters, letters, numbers, _ or -';if(bad)throw bad;if(!invKey)throw 'Enter the master key first';
 manual=true;msg('Creating account…');const keep=G('lk-keep').checked,fp=await fbPass(u,p);
 await api('signup',{key:invKey,username:u,password:fp});invKey='';
 await setPersist();const c=await AU.signInWithEmailAndPassword(auth,mail(u),fp);fresh={keep};try{await enter(c.user)}catch(e){setLocked(false)}}
async function doReset(){needNet();const u=normUser(G('lk-user').value),rc=G('lk-rc').value,p=G('lk-pass').value,bad=pwCheck(p,G('lk-pass2').value);
 if(!u)throw 'Enter the username of the account';if(!rc.trim())throw 'Enter the master key';if(bad)throw bad;
 manual=true;msg('Resetting…');const fp=await fbPass(u,p);
 await api('reset',{username:u,key:rc,password:fp});
 await setPersist();const c=await AU.signInWithEmailAndPassword(auth,mail(u),fp);toast('Password updated.');fresh={keep:false};try{await enter(c.user)}catch(e){setLocked(false)}}
async function attempt(e){e.preventDefault();if(busy)return;busy=true;G('lk-card').classList.add('busy');
 try{await({login:doLogin,key:doKey,signup:doSignup,reset:doReset})[mode]()}
 catch(x){fail(errText(x))}
 finally{busy=false;manual=false;fresh=null;G('lk-card').classList.remove('busy')}}

/* ---------- avatar ---------- */
function avatar(){const a=rd(KA);return typeof a==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(a)?a:''}
function setAv(id,a){const e=G(id);if(!e)return;e.textContent='';if(a){const i=new Image();i.alt='';i.src=a;e.appendChild(i)}else e.innerHTML=PERSON}
function paint(){const a=avatar(),u=G('lk-user').value.trim().toLowerCase();setAv('set-av',a);setAv('lk-av',(!u||u===rd(KL))?a:'')}
function fit(file){return new Promise((res,rej)=>{
 if(!file||!/^image\//.test(file.type))return rej();
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{try{const S=256,m=Math.min(img.naturalWidth,img.naturalHeight);if(!m)throw 0;
  const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S,S);
  x.drawImage(img,(img.naturalWidth-m)/2,(img.naturalHeight-m)/2,m,m,0,0,S,S);res(c.toDataURL('image/jpeg',.82))}catch(e){rej()}finally{URL.revokeObjectURL(url)}};
 img.onerror=()=>{URL.revokeObjectURL(url);rej()};img.src=url})}
async function saveAvatar(d){if(!wr(KA,d)){toast('Could not store the picture (browser storage is full or blocked).');return}paint();
 if(uid){try{if(d)await DB.set(uref('avatar'),d);else await DB.remove(uref('avatar'))}catch(e){toast('Saved here, but it could not be uploaded yet.')}}}
window.setAvatar=saveAvatar;

/* ---------- sync (Realtime Database) ---------- */
const uref=p=>DB.ref(db,'ataraxia/users/'+uid+(p?'/'+p:''));
const calm=()=>!document.querySelector('.ov.open,.menu.show')&&!ps&&!editMode&&!editingTarget(document.activeElement);
function paintInd(){let t='';
 if(uid&&!/^(Synced|Syncing|Waiting)/.test(syncTxt))t=/^Offline/.test(syncTxt)?'Sync: offline':'Sync: will retry';
 if(window.SmartScheduleManager)SmartScheduleManager.syncNote(t)}
function paintAcct(){paintInd();G('acct-st').textContent=uid?'Signed in as '+name+'. '+syncTxt:offline?'Offline mode. Changes are saved on this device only.':'Not signed in.';G('logout').hidden=!uid}
function setSync(t){syncTxt=t;paintAcct()}
function adopt(o,keep){if(!validAppData(o))throw new Error('Invalid workspace data');applying=true;try{
 const sig=p=>JSON.stringify([p.variants&&p.variants.length?p.variants.map(v=>v.content):p.content,p.activeVariant||0]),was=new Map(appData.pages.map(p=>[p.id,sig(p)]));
 if(!keep){_undo.length=0;paintUndo();appClipboard=null}
 load(o);
 const is=new Map(appData.pages.map(p=>[p.id,sig(p)])),gone=id=>!keep||!is.has(id)||was.get(id)!==is.get(id);
 Object.keys(varVals).filter(id=>!chats.some(c=>c.pages.some(p=>p.id===id))).forEach(id=>{if(gone(id))delete varVals[id]});
 Object.keys(variantVals).forEach(id=>{if(gone(id))delete variantVals[id]});
 persistView();flushLocal();applyTheme();applySiteName(true);renderAll()}finally{applying=false}}
window.adoptData=adopt;
function keepView(o){if(typeof appData!=='object'||!appData)return;const bs=o.books||[],cs=o.chapters||[],ab=appData.activeBookId,ac=appData.activeChapterId;
 if(!bs.some(b=>b.id===ab))return;o.activeBookId=ab;
 if(ac===TOOLS_ID||isDoc(ac)||cs.some(c=>c.id===ac&&c.bookId===ab))o.activeChapterId=ac;else{const f=cs.find(c=>c.bookId===ab);o.activeChapterId=f?f.id:''}}
function apply(v){try{const o=JSON.parse(v.data);keepView(o);adopt(o,true)}catch(e){return}lastSeen=v.updatedAt||srv();rm(KD);if(typeof v.avatar==='string'){wr(KA,v.avatar);paint()}}
function flushPending(){if(!pendV)return;if(rd(KD)===uid){pendV=null;clearTimeout(pendTimer);pendTimer=0;return}if(calm()){const v=pendV;pendV=null;clearTimeout(pendTimer);pendTimer=0;apply(v)}else if(!pendTimer){pendTimer=setTimeout(()=>{pendTimer=0;flushPending()},2500)}}
['focusout','pointerup'].forEach(ev=>document.addEventListener(ev,()=>{if(pendV)setTimeout(flushPending,120)},true));
async function push(){clearTimeout(pushT);if(!uid)return;const at=edits,ts=srv();lastSeen=ts;setSync('Syncing…');
 try{const str=JSON.stringify(appData);await DB.update(uref(),{data:str,updatedAt:ts,dev:DEV});if(edits===at)rm(KD);setSync('Synced');bkTick(str)}
 catch(e){setSync('Could not sync yet. Will retry.');if(/PERMISSION/i.test((e.code||'')+(e.message||'')))toast('Sync was blocked by your Firebase database rules.');pushT=setTimeout(push,15000)}}
async function reconcile(){const v=(await DB.get(uref())).val()||{};
 if(rd(KD)===uid){await push();return}
 if(v.data){if((v.updatedAt||0)>lastSeen)apply(v);wr(KA,typeof v.avatar==='string'?v.avatar:'');paint();setSync('Synced');return}
 if(!(fresh&&fresh.keep)){adopt(BLANK());wr(KA,'')}
 await push();if(avatar())await DB.set(uref('avatar'),avatar())}
async function pull(){try{const v=(await DB.get(uref())).val();if(!v||!v.data||(v.updatedAt||0)<=lastSeen)return;if(calm())apply(v);else{pendV=v;flushPending()}}catch(e){}}
function listen(){if(unsub)unsub();unsub=DB.onValue(uref('updatedAt'),s=>{const ts=s.val();if(ts&&ts>lastSeen&&rd(KD)!==uid)pull()})}
function unsoft(){softLock=false;G('lk-card').classList.remove('soft');G('lk-user').readOnly=false}
function lockNow(){if(!uid||softLock)return;document.querySelectorAll('.ov.open').forEach(o=>o.classList.remove('open'));if(typeof closeMenus==='function')closeMenus();
 softLock=true;G('lk-card').classList.add('soft');setMode('login');G('lk-user').value=name;G('lk-user').readOnly=true;paint();setLocked(true);msg('Locked. Enter your password to continue.');setTimeout(()=>G('lk-pass').focus(),80)}
window.lockNow=lockNow;
async function enter(user){if(entered===user.uid){unsoft();setLocked(false);return}entered=user.uid;
 uid=user.uid;name=(user.email||'').split('@')[0];wr(KS,'1');wr(KL,name);lastSeen=0;setSync('Syncing…');msg('Syncing…');
 await skewInit();try{await reconcile()}catch(e){setSync('Offline. Will sync when you are back online.')}
 listen();brkListen();
 paint();paintAcct();setLocked(false)}
async function logout(){if(!uid)return;if(rd(KD)===uid)await push();
 if(rd(KD)===uid){toast('Your latest changes have not synced yet. Check your connection first.');return}
 try{await AU.signOut(auth)}catch(e){}
 window.__noFlush=true;rm(KDATA);rm(KD);location.reload()}

/* ---------- break / shift sync ---------- */
const brkRef=()=>uref('brk');let brkUnsub=null,brkErr=false;
function brkFail(e){if(/PERMISSION/i.test(((e&&e.code)||'')+((e&&e.message)||''))&&!brkErr){brkErr=true;toast('Break sync was blocked by your Firebase database rules. Allow the "brk" child under your user.');if(window.SmartScheduleManager)SmartScheduleManager.syncNote('Break sync blocked by database rules')}}
function brkPush(s){if(!uid||!DB)return;
 try{DB.set(brkRef(),JSON.parse(JSON.stringify({shiftStart:s.shiftStart||0,tagged:s.tagged||null,done:s.done||[],t:s.t||(Date.now()+(window.__srvSkew||0)),dev:DEV}))).catch(brkFail)}catch(e){brkFail(e)}}
window.onBreakState=brkPush;
function brkHandle(r){const M=window.SmartScheduleManager;if(!M)return;const L=M.loadState();
 if(!r){if(L.shiftStart||L.tagged)M.pushState();return}
 if(M.legacy&&L.tagged&&!r.tagged&&r.dev!==DEV&&Date.now()<(+L.tagged.returnBy||+L.tagged.end||0)+30*60000){
  L.t=Math.max(+r.t||0,L.t||0)+1;M.legacy=false;M.saveState(true);M.pushState();return}
 if(+r.t>(L.t||0))M.applyRemote(r);
 else if((L.t||0)>+r.t&&r.dev!==DEV)M.pushState()}
let skewUnsub=null;
function skewInit(){return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};setTimeout(fin,2500);
 try{if(skewUnsub)skewUnsub();skewUnsub=DB.onValue(DB.ref(db,'.info/serverTimeOffset'),s=>{window.__srvSkew=+s.val()||0;fin()})}catch(e){fin()}})}
function brkListen(){if(brkUnsub)brkUnsub();if(skewUnsub)skewUnsub();
 try{skewUnsub=DB.onValue(DB.ref(db,'.info/serverTimeOffset'),s=>{window.__srvSkew=+s.val()||0})}catch(e){}
 brkUnsub=DB.onValue(brkRef(),s=>brkHandle(s.val()),brkFail)}
function brkRefresh(){if(uid&&DB)DB.get(brkRef()).then(s=>brkHandle(s.val())).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)brkRefresh()});addEventListener('online',brkRefresh);

/* ---------- rolling cloud backups ---------- */
const BK_KEEP=5,BK_EVERY=6*3600*1000;let bkM=null,bkBusy=false;
async function bkLoad(){const v=(await DB.get(uref('backups'))).val()||{},ks=Object.keys(v).sort(),l=ks.length?v[ks[ks.length-1]]:null;bkM={uid,keys:ks,at:l?+l.at||0:0,last:l&&typeof l.data==='string'?l.data:''}}
async function bkTick(str){if(!uid||!DB||bkBusy||str.length>3e6)return;bkBusy=true;
 try{if(!bkM||bkM.uid!==uid)await bkLoad();const now=srv();if(bkM.at&&now-bkM.at<BK_EVERY)return;if(bkM.last===str)return;
  const k=String(now);await DB.set(uref('backups/'+k),{at:now,dev:DEV,data:str});bkM.keys.push(k);bkM.at=now;bkM.last=str;
  while(bkM.keys.length>BK_KEEP)await DB.remove(uref('backups/'+bkM.keys.shift()))}catch(e){bkM=null}finally{bkBusy=false}}
window.ataraxiaBackups={async list(){if(!uid||!DB)throw 'Sign in to use backups.';const v=(await DB.get(uref('backups'))).val()||{};return Object.keys(v).sort().reverse().map(k=>({key:k,at:+v[k].at||+k,dev:v[k].dev||''}))},
 async get(k){if(!uid||!DB)throw 'Sign in to use backups.';const v=(await DB.get(uref('backups/'+k))).val();if(!v||typeof v.data!=='string')throw 'That backup is gone.';return JSON.parse(v.data)}};
window.onPersist=()=>{if(uid&&!applying){edits++;wr(KD,uid);setSync('Waiting to sync…');clearTimeout(pushT);pushT=setTimeout(push,1500)}};
addEventListener('beforeunload',e=>{if(uid&&rd(KD)===uid){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&uid&&rd(KD)===uid)push()});
addEventListener('online',()=>{if(uid&&rd(KD)===uid)push()});

/* ---------- Offline export (.txt + standalone offline HTML) & Universal Import ---------- */
let dataHandle=null;
const dataDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('ataraxia-live-data',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function idbRead(key){const d=await dataDB();return new Promise((ok,no)=>{const t=d.transaction('files');const q=t.objectStore('files').get(key);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);t.oncomplete=()=>d.close()})}
async function idbWrite(key,val){const d=await dataDB();return new Promise((ok,no)=>{const t=d.transaction('files','readwrite');t.objectStore('files').put(val,key);t.oncomplete=()=>{d.close();ok()};t.onerror=()=>{d.close();no(t.error)}})}

async function saveLocalTxt(opts){
 const asCopy=!!(opts&&opts.asCopy);
 const p1=G('bk-pw1').value,p2=G('bk-pw2').value;
 if(p1!==p2){toast("The file passwords don't match.");return}
 if(typeof flushLocal==='function')flushLocal();
 const store={};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^ataraxia_[a-z0-9_]{1,60}$/.test(k)&&!SKIP.has(k))store[k]=localStorage.getItem(k)}
 try{
  let target=null;
  if(window.showSaveFilePicker){
   if(asCopy){
    target=await showSaveFilePicker({id:'ataraxia-userdata-saveas',suggestedName:'Ataraxia_userdata.txt',types:[{description:'User data',accept:{'text/plain':['.txt']}}]});
    if(/\.html?$/i.test(target.name)){toast('Pick a .txt file (like Ataraxia_userdata.txt), not an .html file.');return}
   }else{
    if(!dataHandle)dataHandle=await idbRead('userdata').catch(()=>null);
    if(dataHandle&&await dataHandle.queryPermission({mode:'readwrite'})!=='granted'&&await dataHandle.requestPermission({mode:'readwrite'})!=='granted')return;
    if(!dataHandle){
     dataHandle=await showSaveFilePicker({id:'ataraxia-userdata-save',suggestedName:'Ataraxia_userdata.txt',types:[{description:'User data',accept:{'text/plain':['.txt']}}]});
     await idbWrite('userdata',dataHandle).catch(()=>{});
    }
    target=dataHandle;
   }
  }
  const user=(rd(KL)||'user').slice(0,40),salt=BK.b64(BK.rnd(16)),stamp=Date.now();
  const authObj={u:user,s:salt,i:BK.ITER,v:await BK.verif(p1,salt,BK.ITER)};
  const txt=await BK.encryptEnvelope({user,auth:authObj,appData,store},p1,stamp,BK.ITER);
  const blob=new Blob([txt],{type:'text/plain;charset=utf-8'});
  if(target){const w=await target.createWritable();try{await w.write(blob);await w.close()}catch(e){try{await w.abort()}catch(_){}throw e}}
  else BK.downloadBlob(blob,'Ataraxia_userdata.txt');
  G('bk-pw1').value='';G('bk-pw2').value='';G('bk-show').checked=false;G('bk-pw1').type=G('bk-pw2').type='password';
  const fname=target?target.name:'Ataraxia_userdata.txt';
  toast(asCopy?'Saved a copy to '+fname+'.':(p1?'Saved '+fname+' (password protected).':'Saved '+fname+' (no password — loads in one click offline).'));
 }catch(e){if(e&&e.name!=='AbortError')toast('Could not create the data file.')}
}

async function downloadBaseHtml(){
 const url=(location.protocol==='file:'?API_ORIGIN:'')+'/local.html';
 try{
  const r=await fetch(url,{cache:'no-cache'});
  if(!r.ok)throw new Error('HTTP '+r.status);
  const html=await r.text();
  if(!html.includes('<!DOCTYPE html>')&&!html.includes('<!doctype html>'))throw new Error('Invalid offline HTML');
  BK.downloadBlob(new Blob([html],{type:'text/html;charset=utf-8'}),'Ataraxia_base.html');
  toast('Downloaded standalone offline app (Ataraxia_base.html).');
 }catch(e){
  toast('Could not download the offline HTML. Make sure you are connected to the website.');
 }
}

function applyImportedData(d,av){
 try{
  adopt(d);
  persistLocal();
  if(av)saveAvatar(av);
  toast('Import successful!');
 }catch(e){toast('Could not import that file.')}
}

function finishImport(d,av){
 let L=null;try{L=typeof appData!=='undefined'&&validAppData(appData)?appData:null}catch(e){}
 const D=L?BK.diffData(L,d):null;
 if(BK.hasDiff(D)){
  BK.openReviewDialog({
   D,
   onImport:keep=>applyImportedData(BK.mergeKeep(d,L,keep),av)
  });
 }else applyImportedData(d,av);
}

window.restoreBackup=async()=>{
 const bkApi=window.ataraxiaBackups;
 if(!bkApi){toast('Sign in on the live site to use backups.');return}
 let list;try{list=await bkApi.list()}catch(e){toast(typeof e==='string'?e:'Could not load backups.');return}
 const {mb,mf,close}=BK.openDialog({
  title:'Restore from backup',
  subtitle:'Pick a backup. You will review any changes before anything is replaced.',
  width:'520px'
 });
 if(!list.length){const p=document.createElement('p');p.className='hint';p.textContent='No backups yet. One is saved automatically after edits (at most every 6 hours, keeping the last 5).';mb.append(p)}
 list.forEach(b=>{
  const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)';
  const dt=document.createElement('span');dt.textContent=new Date(b.at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
  const go=BK.mkBtn('Restore','tone');go.classList.add('sm');
  go.onclick=async()=>{go.disabled=true;try{const d=await bkApi.get(b.key);if(!validAppData(d))throw 'That backup is not valid.';close();finishImport(d,'')}catch(e){go.disabled=false;toast(typeof e==='string'?e:'Could not load that backup.')}};
  row.append(dt,go);mb.append(row);
 });
 const cl=BK.mkBtn('Close','out');cl.onclick=()=>close('close');mf.append(cl);
};

window.importAppData=function(event){
 const file=event.target.files[0];event.target.value='';if(!file)return;
 if(file.size>40*1048576){toast('That file is too large.');return}
 const r=new FileReader();
 r.onload=async()=>{
  let parsed;
  try{parsed=BK.parseAnyBackupText(String(r.result||''))}
  catch(e){toast('That file is not a valid Ataraxia data file (.txt, .json, or legacy .html).');return}
  if(parsed.kind==='plain'){finishImport(parsed.appData,parsed.avatar);return}
  const auto=await BK.tryAutoDecrypt(parsed.envelope);
  if(auto.ok){
   const o=auto.payload;
   if(!o||!validAppData(o.appData)){toast('That data file is damaged or invalid.');return}
   const av=(o.store&&typeof o.store.ataraxia_avatar==='string'&&o.store.ataraxia_avatar)||'';
   finishImport(o.appData,av);
   return;
  }
  BK.openPasswordDialog({
   title:'Enter file password',
   subtitle:'Use the password this file was saved with (the file password or offline password, not your online account password).',
   onSubmit:async pw=>{
    const o=await BK.decryptEnvelope(parsed.envelope,pw);
    if(!o||!validAppData(o.appData))throw 'That is not a valid Ataraxia data file.';
    const av=(o.store&&typeof o.store.ataraxia_avatar==='string'&&o.store.ataraxia_avatar)||'';
    finishImport(o.appData,av);
   }
  });
 };
 r.readAsText(file);
};

/* ---------- wiring ---------- */
window.lockClean=c=>{c.classList.remove('unlocked');{const w=c.querySelector('#lk-wall');if(w)w.remove()}c.querySelectorAll('[inert]').forEach(n=>n.removeAttribute('inert'));
 ['lk-av','set-av'].forEach(id=>{const n=c.querySelector('#'+id);if(n)n.textContent=''});
 const k=c.querySelector('#lk-card');if(k){k.dataset.m='login';k.classList.remove('err','busy','soft')}
 const m=c.querySelector('#lk-msg');if(m){m.textContent='';m.className='lk-msg'}
 ['acct-st'].forEach(id=>{const n=c.querySelector('#'+id);if(n)n.textContent=''});
 c.querySelectorAll('#lk-card input').forEach(n=>{n.removeAttribute('value');n.removeAttribute('checked')})};
G('lk-card').addEventListener('submit',attempt);
G('lk-card').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;unsoft();const[m,p]=b.dataset.go.split(':');setMode(m,p)});
G('lk-switch').onclick=()=>{unsoft();G('lk-user').value='';setMode('login')};
G('lk-user').addEventListener('input',paint);
G('lk-off').onclick=()=>{paintAcct();setLocked(false)};
G('av-up').onclick=()=>G('av-file').click();
G('av-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{await saveAvatar(await fit(f));toast('Profile picture updated.')}catch(x){toast('That file could not be read as an image.')}};
G('av-rm').onclick=async()=>{await saveAvatar('');toast('Profile picture removed.')};
G('set-lock').onclick=()=>{closeModal('settings-modal');lockNow()};
G('logout').onclick=()=>{if(typeof closeModal==='function')closeModal('settings-modal');logout()};
G('bk-save').onclick=()=>saveLocalTxt();
G('bk-save-as').onclick=()=>saveLocalTxt({asCopy:true});
G('bk-base').onclick=downloadBaseHtml;
G('bk-show').onchange=e=>{['bk-pw1','bk-pw2'].forEach(id=>G(id).type=e.target.checked?'text':'password')};

G('lk-stay').checked=rd(KP)==='1';setMode(rd(KS)?'login':'key','signup');setLocked(true);paintAcct();
(async()=>{
 try{const[fa,au,dbm]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-auth.js'),import(FB+'firebase-database.js')]);
  const app=fa.initializeApp(CFG);AU=au;DB=dbm;auth=au.getAuth(app);db=dbm.getDatabase(app)}
 catch(e){offline=true;msg("Can't reach Firebase. You can still keep working offline on this device.",true);G('lk-off').hidden=false;return}
 AU.onAuthStateChanged(auth,u=>{if(manual||softLock)return;if(u){if(rd(KP)===null){AU.signOut(auth).catch(()=>{});return}enter(u).catch(()=>setLocked(false))}else if(uid){uid=null;entered=null;if(brkUnsub){brkUnsub();brkUnsub=null}paintAcct();setLocked(true)}});
})();
})();
