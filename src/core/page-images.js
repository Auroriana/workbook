window.PageImages=(()=>{
 const IS_OFFLINE=window.__ATARAXIA_MODE__==='offline';
 const $=id=>document.getElementById(id);
 const request=body=>(IS_OFFLINE?window.localMedia:window.serverRequest)('media',body);
 let draft=null,uploading=false,editorGeneration=0,epoch=0;
 const cache=new Map();
 const info=text=>{const el=$('page-image-status');if(el)el.textContent=text};
 const CAP=IS_OFFLINE?25*1024*1024:5*1024*1024;
 const CAP_LABEL=IS_OFFLINE?'25 MB':'5 MB';
 const MANAGE_LABEL=IS_OFFLINE?'Manage saved images':'Manage images';
 let used=null;
 const fmtSize=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(0,Math.round(n/1024))+' KB';
 function paintUsage(){const ring=$('page-image-ring'),b=$('page-image-manage');if(!ring||!b)return;
  if(used==null){ring.removeAttribute('data-level');ring.style.setProperty('--left','0');b.title=MANAGE_LABEL;b.setAttribute('aria-label',MANAGE_LABEL);return}
  const left=Math.max(0,CAP-used),pct=Math.min(100,left/CAP*100),t=fmtSize(left)+' of '+CAP_LABEL+' left';
  ring.style.setProperty('--left',pct.toFixed(1));ring.dataset.level=pct<=10?'low':pct<=20?'warn':'ok';
  b.title=MANAGE_LABEL+' · '+t;b.setAttribute('aria-label',MANAGE_LABEL+'. '+t)}
 async function refreshUsage(){try{const r=await request({action:'list'});used=r.images.reduce((n,i)=>n+(+i.size||0),0);paintUsage()}catch(e){}}
 const KEY_RE=IS_OFFLINE?/^(?:[a-f0-9]{64}\/[a-f0-9]{48}|img_[A-Za-z0-9]{4,40})$/:/^[a-f0-9]{64}\/[a-f0-9]{48}$/;
 function props(p){const i=p?.image;return i&&KEY_RE.test(i.key)?{image:{key:i.key,position:i.position==='above'?'above':'below',alt:String(i.alt||'').slice(0,200)}}:{}}
 function syncPos(){const b=$('page-image-pos-btn'),s=$('page-image-position');if(!b||!s)return;const v=s.value==='above'?'above':'below',t=v==='above'?'Image above text':'Image below text';b.dataset.pos=v;b.title=t+' (click to switch)';b.setAttribute('aria-label',t+'. Click to switch.')}
 function edit(p){editorGeneration++;draft=props(p).image||null;{const d=$('page-img-sec');if(d)d.open=!!draft}$('page-image-file').value='';$('page-image-position').value=draft?.position||'below';$('page-image-alt').value=draft?.alt||'';syncPos();$('page-image-preview').replaceChildren();info(draft?'Image attached.':'No image attached.');if(draft)mount($('page-image-preview'),{image:draft});}
 function value(){return draft?{...draft,position:$('page-image-position').value,alt:$('page-image-alt').value.trim().slice(0,200)}:null}
 async function url(key){
  if(cache.has(key))return cache.get(key);const gen=epoch;
  const promise=request({action:'get',key}).then(r=>{if(gen!==epoch)throw new Error('Session changed.');const bytes=Uint8Array.from(atob(r.data),c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));}).catch(e=>{cache.delete(key);throw e});cache.set(key,promise);
  if(cache.size>24){const first=cache.keys().next().value;cache.get(first).then(URL.revokeObjectURL,()=>{});cache.delete(first)}return promise;
 }
 const pending=new Map();
 const observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;const load=pending.get(e.target);observer.unobserve(e.target);pending.delete(e.target);load?.();}});
 new MutationObserver(()=>{for(const fig of pending.keys())if(!fig.isConnected){observer.unobserve(fig);pending.delete(fig)}}).observe(document.body,{childList:true,subtree:true});
 function mount(box,p){const image=props(p).image;if(!image)return;const fig=document.createElement('figure');fig.className='page-image-box';const img=document.createElement('img');img.alt=image.alt||'Page image';img.loading='lazy';img.decoding='async';const zoom=document.createElement('button');zoom.type='button';zoom.className='page-img-zoom';zoom.hidden=true;zoom.title='Enlarge image';zoom.setAttribute('aria-label','Enlarge image');zoom.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';zoom.onclick=e=>{e.preventDefault();e.stopPropagation();enlarge(img,zoom,image.alt)};img.addEventListener('load',()=>{zoom.hidden=false});fig.append(img,zoom);if(image.position==='above')box.prepend(fig);else box.append(fig);
  pending.set(fig,()=>url(image.key).then(u=>{if(img.isConnected)img.src=u}).catch(e=>{if(!fig.isConnected)return;const b=document.createElement('button');b.className='btn out sm';b.type='button';b.textContent='Load image';b.title=String(e.message||e);b.onclick=()=>{cache.delete(image.key);url(image.key).then(u=>{img.src=u;b.remove()}).catch(e=>showToast(String(e.message||e)))};fig.append(b)}));observer.observe(fig);
 }
 let lb=null,lbFrom=null,lbImg=null,lbPct=null,lbZ=1,lbX=0,lbY=0,lbDragged=false;
 const LB_MAX=8,lbPtrs=new Map();let lbPinch=null;
 const lbClamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function lbApply(anim){
  if(!lbImg)return;
  if(lbZ<=1.001){lbZ=1;lbX=0;lbY=0}else{
   const lx=lbImg.offsetWidth*lbZ/2+lb.clientWidth/2-60,ly=lbImg.offsetHeight*lbZ/2+lb.clientHeight/2-60;
   lbX=lbClamp(lbX,-lx,lx);lbY=lbClamp(lbY,-ly,ly)}
  lbImg.style.transition=anim?'transform .18s ease':'none';
  lbImg.style.transform=lbZ===1&&!lbX&&!lbY?'':'translate('+lbX+'px,'+lbY+'px) scale('+lbZ+')';
  lb.classList.toggle('lb-zoomed',lbZ>1);
  if(lbPct)lbPct.textContent=Math.round(lbZ*100)+'%';
 }
 function lbZoomAt(newZ,cx,cy,anim){
  newZ=lbClamp(newZ,1,LB_MAX);
  const r=lb.getBoundingClientRect(),px=cx-(r.left+r.width/2),py=cy-(r.top+r.height/2),k=newZ/lbZ;
  lbX=px-(px-lbX)*k;lbY=py-(py-lbY)*k;lbZ=newZ;lbApply(anim);
 }
 function lbZoomMid(factor){const r=lb.getBoundingClientRect();lbZoomAt(lbZ*factor,r.left+r.width/2,r.top+r.height/2,true)}
 function lbReset(){lbZ=1;lbX=0;lbY=0;lbPtrs.clear();lbPinch=null;lbApply(false)}
 const lbKey=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();lbClose()}
  else if(e.key==='Tab'){e.preventDefault();lb?.querySelector('.lb-x').focus({preventScroll:true})}
  else if(e.ctrlKey||e.metaKey||e.altKey){return}
  else if(e.key==='+'||e.key==='='){e.preventDefault();e.stopPropagation();lbZoomMid(1.4)}
  else if(e.key==='-'||e.key==='_'){e.preventDefault();e.stopPropagation();lbZoomMid(1/1.4)}
  else if(e.key==='0'){e.preventDefault();e.stopPropagation();lbZ=1;lbApply(true)}
  else if(lbZ>1&&e.key.startsWith('Arrow')){e.preventDefault();e.stopPropagation();const s=80;
   if(e.key==='ArrowLeft')lbX+=s;else if(e.key==='ArrowRight')lbX-=s;else if(e.key==='ArrowUp')lbY+=s;else lbY-=s;lbApply(true)}
 };
 function lbBuild(){
  lb=document.createElement('div');lb.id='img-lightbox';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Enlarged image');
  const big=document.createElement('img'),x=document.createElement('button'),bar=document.createElement('div');
  big.draggable=false;lbImg=big;
  x.type='button';x.className='lb-x';x.setAttribute('aria-label','Close image');x.textContent='×';
  bar.className='lb-bar';
  const mk=(txt,label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.setAttribute('aria-label',label);b.addEventListener('click',e=>{e.stopPropagation();fn()});return b};
  lbPct=mk('100%','Reset zoom',()=>{lbZ=1;lbApply(true)});lbPct.className='lb-pct';
  bar.append(mk('−','Zoom out',()=>lbZoomMid(1/1.4)),lbPct,mk('+','Zoom in',()=>lbZoomMid(1.4)));
  const cap=document.createElement('div');cap.className='lb-cap';cap.hidden=true;lb.append(big,x,bar,cap);
  x.addEventListener('click',e=>{e.stopPropagation();lbClose()});
  lb.addEventListener('click',e=>{
   if(lbDragged){lbDragged=false;return}
   const r=lbImg.getBoundingClientRect(),onImg=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
   if(!onImg&&!e.target.closest('.lb-bar,.lb-x,.lb-cap'))lbClose()});
  lb.addEventListener('wheel',e=>{
   e.preventDefault();
   let d=e.deltaY;if(e.deltaMode===1)d*=16;else if(e.deltaMode===2)d*=lb.clientHeight;
   d=lbClamp(d,-240,240);
   lbZoomAt(lbZ*Math.exp(-d*(e.ctrlKey?.01:.0018)),e.clientX,e.clientY,false);
  },{passive:false});
  lb.addEventListener('dblclick',e=>{
   if(e.target.closest('.lb-bar,.lb-x,.lb-cap'))return;
   e.preventDefault();lbDragged=false;
   if(lbZ>1.01){lbZ=1;lbApply(true)}else lbZoomAt(2.5,e.clientX,e.clientY,true);
  });
  lb.addEventListener('pointerdown',e=>{
   if(e.target.closest('.lb-bar,.lb-x,.lb-cap'))return;
   if(e.pointerType==='mouse'&&e.button!==0)return;
   lbPtrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   try{lb.setPointerCapture(e.pointerId)}catch(_){}
   if(lbPtrs.size===2){const [a,b]=[...lbPtrs.values()];lbPinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:lbZ}}
   if(lbPtrs.size===1)lbDragged=false;
  });
  lb.addEventListener('pointermove',e=>{
   const p=lbPtrs.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(lbPtrs.size===2&&lbPinch){
    const o=[...lbPtrs.entries()].find(([id])=>id!==e.pointerId)[1];
    const oldMx=(p.x+o.x)/2,oldMy=(p.y+o.y)/2;p.x=e.clientX;p.y=e.clientY;
    const mx=(p.x+o.x)/2,my=(p.y+o.y)/2,d=Math.hypot(p.x-o.x,p.y-o.y)||1;
    lbX+=mx-oldMx;lbY+=my-oldMy;lbDragged=true;
    lbZoomAt(lbPinch.z*d/lbPinch.d,mx,my,false);
   }else if(lbPtrs.size===1){
    p.x=e.clientX;p.y=e.clientY;
    if(lbZ>1){if(Math.abs(dx)+Math.abs(dy)>0){lbX+=dx;lbY+=dy;lbDragged=lbDragged||Math.hypot(dx,dy)>0;lbApply(false)}}
   }
  });
  const up=e=>{
   if(!lbPtrs.delete(e.pointerId))return;
   try{lb.releasePointerCapture(e.pointerId)}catch(_){}
   if(lbPtrs.size<2)lbPinch=null;
   if(lbZ<=1)lbApply(true);
  };
  lb.addEventListener('pointerup',up);lb.addEventListener('pointercancel',up);
  document.body.append(lb);
 }
 function lbClose(){if(!lb||lb.hidden)return;lb.hidden=true;lb.querySelector('img').removeAttribute('src');lbReset();document.removeEventListener('keydown',lbKey,true);const f=lbFrom;lbFrom=null;if(f&&f.isConnected)f.focus({preventScroll:true})}
 function enlarge(img,from,desc){
  if(!img.src)return;
  if(!lb)lbBuild();
  {const cap=lb.querySelector('.lb-cap'),t=String(desc||'').trim();cap.textContent=t;cap.hidden=!t;lb.classList.toggle('lb-has-cap',!!t)}
  const big=lb.querySelector('img');lbReset();lbDragged=false;big.alt=img.alt||'Page image';big.src=img.src;lbFrom=from;lb.hidden=false;document.addEventListener('keydown',lbKey,true);lb.querySelector('.lb-x').focus({preventScroll:true});
 }
 async function compress(file,lenient){
  if(lenient?file.size>40*1024*1024:(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024))throw new Error(lenient?'Choose an image under 40 MB.':'Choose a JPEG, PNG or WebP under 12 MB.');
  let bitmap;
  try{bitmap=await createImageBitmap(file)}catch(e){
   if(!lenient)throw e;
   bitmap=await new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);res(i)};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Your browser cannot read this image format. Try a JPEG, PNG or WebP.'))};i.src=u});
  }
  try{
   let w=bitmap.width||bitmap.naturalWidth,h=bitmap.height||bitmap.naturalHeight;
   if(!w||!h)throw new Error('Could not read this image.');
   if(w*h>40000000){
    if(!lenient)throw new Error('Choose an image under 40 megapixels.');
    const k=Math.sqrt(25000000/(w*h));
    try{const small=await createImageBitmap(file,{resizeWidth:Math.round(w*k),resizeHeight:Math.round(h*k),resizeQuality:'medium'});bitmap.close?.();bitmap=small;w=small.width;h=small.height}catch(e){throw new Error('This image is too large to process. Choose a smaller one.')}
   }
   const sizes=lenient?[1600,1280,1024,800,640]:[1600],qs=lenient?[.88,.78,.68,.58,.45]:[.88,.78,.68,.58];
   let blob=null;
   for(const m of sizes){
    const scale=Math.min(1,m/w,m/h),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    for(const q of qs){blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',q));if(blob&&blob.size<=300*1024)break}
    if(blob&&blob.size<=300*1024)break;
   }
   if(!blob||blob.size>300*1024)throw new Error('This image is too detailed to compress clearly under 300 KB. Crop it or select a smaller image.');
   return blob;
  }finally{bitmap.close?.()}
 }
 const toB64=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(blob)});
 async function encode(file){return toB64(await compress(file,false))}
 async function attach(f){if(!f||uploading)return;const gen=editorGeneration;uploading=true;info(IS_OFFLINE?'Compressing and saving…':'Compressing and uploading…');try{const data=await encode(f),r=await request({action:'upload',data,name:f.name});if(gen!==editorGeneration)return;draft={key:r.key,position:$('page-image-position').value,alt:$('page-image-alt').value};$('page-image-preview').replaceChildren();mount($('page-image-preview'),{image:draft});info((IS_OFFLINE?'Saved · ':'Uploaded · ')+Math.ceil(r.size/1024)+' KB. Save the page to attach it.');refreshUsage();}catch(e){if(gen===editorGeneration)info(String(e.message||e));}finally{uploading=false;$('page-image-file').value=''}}
 $('page-image-file').onchange=()=>attach($('page-image-file').files[0]);
 const shot=b=>new File([b],'Screenshot '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false}).replace(':','-'),{type:b.type});
 document.addEventListener('paste',e=>{if(!$('page-modal').classList.contains('open'))return;const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));if(!f)return;e.preventDefault();e.stopPropagation();attach(shot(f))},true);
 $('page-image-paste').onclick=async()=>{try{for(const it of await navigator.clipboard.read()){const t=it.types.find(x=>x.startsWith('image/'));if(t)return attach(shot(await it.getType(t)))}info('No image on the clipboard. Press Win + Shift + S, select an area, then try again.')}catch(e){info('The browser blocked clipboard access. Press Ctrl + V here instead.')}};
 $('page-image-pos-btn').onclick=()=>{const s=$('page-image-position');s.value=s.value==='above'?'below':'above';syncPos()};syncPos();
 $('page-image-remove').onclick=()=>{draft=null;$('page-image-preview').replaceChildren();info('Image detached. Save the page to keep this change.');};
 $('page-image-manage').onclick=async()=>{const list=$('page-image-library');list.replaceChildren();try{const r=await request({action:'list'});used=r.images.reduce((n,i)=>n+(+i.size||0),0);paintUsage();info(Math.ceil(used/1024)+' KB of '+CAP_LABEL+' used.'+(IS_OFFLINE?'':' Deleting affects all shared copies.'));for(const i of r.images){const row=document.createElement('div'),label=document.createElement('span'),b=document.createElement('button');row.className='seg';label.textContent=i.name+' · '+Math.ceil(i.size/1024)+' KB';b.type='button';b.className='btn out sm';b.textContent='Delete image';b.onclick=async()=>{const prompt=IS_OFFLINE?'Delete "'+i.name+'" from local storage? Pages using it will lose the image.':'Delete "'+i.name+'" from the server? Every page and shared copy using this image will lose it. This can\'t be undone.';if(!await askConfirm(prompt,'Delete image','Delete image'))return;try{await request({action:'delete',key:i.key});cache.get(i.key)?.then(URL.revokeObjectURL,()=>{});cache.delete(i.key);if(draft?.key===i.key){draft=null;$('page-image-preview').replaceChildren()}window.dispatchEvent(new CustomEvent('page-image-deleted',{detail:{key:i.key}}));row.remove();refreshUsage();info('Image deleted.');}catch(e){info(String(e.message||e))}};row.append(label,b);list.append(row)}}catch(e){info(String(e.message||e))}};
 window.addEventListener('app-locked',()=>{used=null;paintUsage();epoch++;editorGeneration++;for(const v of cache.values())v.then(URL.revokeObjectURL,()=>{});cache.clear();draft=null;$('page-image-preview').replaceChildren();$('page-image-library').replaceChildren();lbClose();document.querySelectorAll('.page-image-box img').forEach(i=>i.removeAttribute('src'));document.querySelectorAll('.page-img-zoom').forEach(b=>{b.hidden=true});});
 async function upload(f){const blob=await compress(f,true),r=await request({action:'upload',data:await toB64(blob),name:f.name});refreshUsage();return {...r,thumb:URL.createObjectURL(blob)}}
 return {edit,value,mount,props,upload,enlarge,refreshUsage,get uploading(){return uploading}};
})();
renderPages();
