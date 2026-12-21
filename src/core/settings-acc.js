(function(){const K='ataraxia_isl_disp',R=document.documentElement;
 const get=()=>{try{const v=localStorage.getItem(K);return v==='mini'||v==='hidden'?v:'full'}catch(e){return'full'}};
 const paint=()=>{const v=get();if(v==='full')R.removeAttribute('data-isld');else R.setAttribute('data-isld',v);document.querySelectorAll('#isl-disp button').forEach(b=>{const on=b.dataset.v===v;b.className='btn '+(on?'tone':'out');b.setAttribute('aria-pressed',String(on))})};
 const set=v=>{try{localStorage.setItem(K,v)}catch(e){}paint();showToast({full:'Island shown.',mini:'Island is a clock circle.',hidden:'Island hidden. It keeps running. Press Alt+I to bring it back.'}[v])};
 document.querySelectorAll('#isl-disp button').forEach(b=>b.onclick=()=>set(b.dataset.v));paint();
 addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.code==='KeyI'&&R.classList.contains('unlocked')){e.preventDefault();const v=get();set(v==='full'?'mini':v==='mini'?'hidden':'full')}})})();
/* Settings sections remember whether you left them open (this device only) */
(function(){const K='ataraxia_set_open';let m={};try{m=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
document.querySelectorAll('#settings-modal details.acc').forEach(d=>{const k=d.dataset.k;if(k in m)d.open=!!m[k];
 d.addEventListener('toggle',()=>{m[k]=d.open;try{localStorage.setItem(K,JSON.stringify(m))}catch(e){}})})})();
