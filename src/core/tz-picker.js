/* searchable time zone picker for the Schedule Import widget and the island's schedule paste boxes: type "GMT+6", "UTC+5:30", "Dhaka", "EST"... */
(function(){
const SI=window.ScheduleImporter;if(!SI||!SI.TZ)return;
const SEL='select.w-tz,#isl-ptz,#pv-ptz',mk=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
let pop,inp,list,sel=null,items=[],cur=0,hay=null;
function prep(){if(hay)return;hay=new Map();const nm=(id,k)=>{try{return new Intl.DateTimeFormat('en-US',{timeZone:id,timeZoneName:k}).formatToParts(new Date()).find(x=>x.type==='timeZoneName').value}catch(e){return''}};
 SI.TZ.forEach(t=>hay.set(t.id,(t.id.replace(/_/g,' ')+' '+t.id+' '+t.label+' '+nm(t.id,'short')+' '+nm(t.id,'long')).toLowerCase()))}
function match(q){q=q.toLowerCase().replace(/[\u2212\u2013]/g,'-').replace(/\b(?:utc|gmt)\s*(?=[+-]\d)/g,'').trim();
 const toks=q.split(/\s+/).filter(Boolean);if(!toks.length)return SI.TZ;const offs=[],txt=[];
 toks.forEach(t=>{const m=/^([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(t);if(m)offs.push((m[1]==='-'?-1:1)*(+m[2]*60+(+m[3]||0)));else txt.push(t)});
 return SI.TZ.filter(t=>offs.every(o=>t.off===o)&&txt.every(w=>hay.get(t.id).includes(w)))}
function paint(){const q=inp.value;items=match(q);list.textContent='';
 if(!items.length){const n=mk('div','tzp-n');n.textContent='No time zone matches “'+q.trim()+'”.';list.append(n);cur=-1;return}
 const v=sel&&sel.value;cur=q.trim()?0:Math.max(0,items.findIndex(t=>t.id===v));
 items.forEach((t,i)=>{const b=mk('button','tzp-i'+(i===cur?' cur':'')+(t.id===v?' on':'')),a=mk('b'),s=mk('small');b.type='button';a.textContent=t.short||t.label;s.textContent=(t.short||'').includes(t.id.replace(/_/g,' '))?'':t.id;b.append(a,s);b.onclick=()=>pick(t);list.append(b)});
 const c=list.querySelector('.cur');if(c)c.scrollIntoView({block:'nearest'})}
function mv(d){if(!items.length)return;const bs=list.children;if(bs[cur])bs[cur].classList.remove('cur');cur=(cur+d+items.length)%items.length;bs[cur].classList.add('cur');bs[cur].scrollIntoView({block:'nearest'})}
function close(back){if(!pop||pop.hidden)return;pop.hidden=true;if(back&&sel&&sel.isConnected)sel.focus({preventScroll:true})}
function pick(t){if(!t||!sel)return;const s=sel.isConnected?sel:(sel.id&&document.getElementById(sel.id))||sel;
 if(![...s.options].some(o=>o.value===t.id))s.add(new Option(t.short||t.label,t.id));s.value=t.id;close(true);s.dispatchEvent(new Event('change',{bubbles:true}))}
function build(){pop=mk('div');pop.id='tzp';pop.hidden=true;inp=mk('input');inp.type='text';inp.placeholder='Search time zones (GMT+6, Dhaka, EST…)';inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('aria-label','Search time zones');
 list=mk('div','tzp-l');pop.append(inp,list);document.body.append(pop);
 pop.addEventListener('click',e=>e.stopPropagation());inp.addEventListener('input',paint);
 inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();mv(e.key==='ArrowDown'?1:-1)}else if(e.key==='Enter'){e.preventDefault();pick(items[cur])}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}});
 document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target))close()},true);
 addEventListener('resize',()=>close());addEventListener('scroll',e=>{if(!pop.hidden&&!pop.contains(e.target))close()},true)}
function open(s){if(!pop)build();prep();sel=s;inp.value='';const r=s.getBoundingClientRect();pop.style.width=Math.min(Math.max(r.width,320),innerWidth-16)+'px';pop.hidden=false;paint();
 const h=pop.offsetHeight;let t=r.bottom+6;if(t+h>innerHeight-8)t=Math.max(8,r.top-h-6);
 pop.style.left=Math.min(Math.max(8,r.left),innerWidth-pop.offsetWidth-8)+'px';pop.style.top=t+'px';inp.focus({preventScroll:true})}
document.addEventListener('mousedown',e=>{const s=e.target.closest&&e.target.closest(SEL);if(s){e.preventDefault();open(s)}},true);
document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.matches&&t.matches(SEL)&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();open(t)}},true);
})();
