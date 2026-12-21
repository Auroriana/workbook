(function(){
const box=document.getElementById('books');let sup=false;
box.addEventListener('click',e=>{if(sup){e.stopPropagation();e.preventDefault()}},true);
box.addEventListener('pointerdown',e=>{
 if(e.button>0||e.pointerType==='touch'||appData.books.length<2)return;
 const tab=e.target.closest('.tab');if(!tab||e.target.closest('button.ib'))return;
 const x0=e.clientX;let on=false,grab=0;
 const place=x=>{const r=box.getBoundingClientRect();
  if(x<r.left+36)box.scrollLeft-=12;else if(x>r.right-36)box.scrollLeft+=12;
  const w=tab.getBoundingClientRect().width,ctr=x-grab+w/2,
   t=[...box.querySelectorAll('.tab')].filter(n=>n!==tab).find(n=>{const q=n.getBoundingClientRect();return q.left+q.width/2>ctr});
  if(t){if(tab.nextElementSibling!==t)box.insertBefore(tab,t)}else if(box.lastElementChild!==tab)box.append(tab);
  tab.style.transform='none';tab.style.transform='translateX('+(x-grab-tab.getBoundingClientRect().left)+'px)'};
 const mv=ev=>{if(!on){if(Math.abs(ev.clientX-x0)<6)return;on=true;grab=x0-tab.getBoundingClientRect().left;
   tab.classList.add('drag');box.classList.add('dragging');try{tab.setPointerCapture(e.pointerId)}catch(_){}}
  place(ev.clientX)};
 const end=()=>{tab.removeEventListener('pointermove',mv);tab.removeEventListener('pointerup',end);tab.removeEventListener('pointercancel',end);
  document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',end);
  if(!on)return;sup=true;setTimeout(()=>{sup=false},60);
  tab.classList.remove('drag');box.classList.remove('dragging');tab.style.transform='';
  const ids=[...box.querySelectorAll('.tab')].map(n=>n.dataset.id),cur=appData.books.map(b=>b.id);
  if(ids.join()!==cur.join()){const m=new Map(appData.books.map(b=>[b.id,b]));appData.books=ids.map(i=>m.get(i)).filter(Boolean);persistLocal();showToast('Book moved.')}
  renderBooks()};
 document.addEventListener('pointermove',mv);document.addEventListener('pointerup',end);tab.addEventListener('pointercancel',end)});
box.addEventListener('keydown',e=>{if(!e.altKey||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
 const tab=e.target.closest('.tab');if(!tab)return;e.preventDefault();
 const id=tab.dataset.id;if(moveBookTo(id,bookIdx(id)+(e.key==='ArrowLeft'?-1:1))){const n=box.querySelector('.tab[data-id="'+id+'"] .tab-btn')||box.querySelector('.tab[data-id="'+id+'"]');if(n)n.focus()}});
})();
