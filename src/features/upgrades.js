(function(){
'use strict';
/* ===== Workbook add-ons v2: buttons, backgrounds, docked pill, timer, Excel viewer ===== */
const S=()=>appData.settings||(appData.settings={}),SAVE=()=>persistLocal(),settings=S;
const mk=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const P=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const ic={bg:P('<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="15.5" cy="10" r="1"/>'),min:P('<path d="M6 12h12"/>'),max:P('<path d="M5 9l7 7 7-7"/>'),plus:P('<path d="M12 5v14M5 12h14"/>'),minus:P('<path d="M5 12h14"/>'),search:P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),save:P('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h7V3M8 21v-7h8v7"/>'),link:P('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>'),refresh:P('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'),hand:P('<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2-4a1.5 1.5 0 0 1 2.5-1.5L8 14"/>'),dl:P('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),x:P('<path d="M6 6l12 12M18 6L6 18"/>'),edit:P('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),up:P('<path d="M18 15l-6-6-6 6"/>'),down:P('<path d="M6 9l6 6 6-6"/>'),play:P('<path d="M7 4l13 8-13 8z"/>'),pause:P('<path d="M8 5v14M16 5v14"/>'),stop:P('<rect x="6" y="6" width="12" height="12" rx="1"/>'),vol:P('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>'),layers:P('<path d="M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>'),paint:P('<path d="M19 11l-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2a2 2 0 0 0 2.8 0z"/><path d="M5 2l5 5M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 2-3.5 2-3.5s2 1.9 2 3.5z"/>'),more:P('<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>'),alL:P('<path d="M4 6h16M4 12h10M4 18h14"/>'),alC:P('<path d="M4 6h16M7 12h10M5 18h14"/>'),alR:P('<path d="M4 6h16M10 12h10M6 18h14"/>'),alJ:P('<path d="M4 6h16M4 12h16M4 18h16"/>'),vtT:P('<path d="M4 5h16M12 9v10M8 13l4-4 4 4"/>'),vtM:P('<path d="M4 12h16M12 4v5M9 6l3 3 3-3M12 20v-5M9 18l3-3 3 3"/>'),vtB:P('<path d="M4 19h16M12 15V5M8 11l4 4 4-4"/>'),copy:P('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),eye:P('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),reset:P('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),files:P('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),file:P('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>'),wrap:P('<path d="M3 6h18M3 12h14a3 3 0 1 1 0 6h-4M15 15l-3 3 3 3M3 18h5"/>')};
function B(label,fn,o={}){const b=mk('button','wbb'+(o.cls?' '+o.cls:'')+(label?'':' ico'));b.type='button';if(o.icon)b.insertAdjacentHTML('afterbegin',ic[o.icon]);if(label)b.append(label);b.title=o.title||label||'';b.setAttribute('aria-label',o.title||label||'');if(fn)b.onclick=fn;return b}
const input=(type,value)=>{const n=mk('input','w-input');n.type=type;n.value=value;return n};
const lab=(t,ctrl,cls)=>{const l=mk('label','wb-f'+(cls?' '+cls:''));l.append(mk('span','',t),ctrl);return l};
const sel=(opts,value,fn)=>{const s=mk('select','w-input');opts.forEach(([v,t])=>s.add(new Option(t,v)));s.value=value;s.onchange=()=>fn(s.value);return s};

/* ---------- styles ---------- */
const style=mk('style');style.dataset.wbInjected='1';style.textContent=`
.wbb{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:34px;padding:0 14px;border:1px solid var(--line);border-radius:var(--r0,999px);background:var(--surf);color:var(--txt);font-family:inherit;font-size:13px;font-weight:500;line-height:1;white-space:nowrap;cursor:pointer;flex:none;transition:background .15s,border-color .15s,color .15s,transform .1s}.wbb[hidden]{display:none!important}
.wbb:hover{background:var(--pc);color:var(--on-pc);border-color:transparent}.wbb:active{transform:scale(.96)}
.wbb:focus-visible{outline:2px solid var(--p);outline-offset:2px}.wbb:disabled{opacity:.45;pointer-events:none}
.wbb svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.wbb.ico{width:34px;padding:0}.wbb.sm{height:30px;padding:0 12px;font-size:12.5px}.wbb.sm.ico{width:30px;padding:0}
.wbb.on{background:var(--pc);color:var(--on-pc);border-color:var(--p)}
.wbb.pri{background:var(--p);color:var(--on-p);border-color:transparent}.wbb.pri:hover{background:var(--p);color:var(--on-p);filter:brightness(.92)}
.wbb.bar{background:transparent;border-color:transparent}.wbb.bar:hover{background:var(--pc)}
.wb-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.wb-row.end{justify-content:flex-end}.wb-row.between{justify-content:space-between}
.wb-f{display:grid;gap:4px;font-size:12px;color:var(--mut)}
.wb-back{position:fixed;inset:0;z-index:250;background:rgba(0,0,0,.42);display:grid;place-items:center;padding:12px}
.wb-panel{width:min(560px,94vw);max-height:90vh;overflow:auto;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:var(--r3,28px);padding:22px;display:flex;flex-direction:column;gap:14px;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.wb-panel h3{font-size:17px;font-weight:600}
.wb-prev{height:96px;border-radius:14px;border:1px solid var(--line);flex:none}
.wb-seg{display:flex;gap:6px;flex-wrap:wrap}.wb-form{display:grid;gap:10px}
.wb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px}
.cbox.wb-collapsed{height:42px!important;min-height:42px!important}.wb-collapsed>.cin,.wb-collapsed>.rz{display:none!important}
main.wb-bg #ws,main.wb-bg #chats{background:transparent}
.wb-bg#ws,.wb-bg#chats,.wbx.wb-bg{border-radius:14px}
/* settings: sections never get squashed, tabs wrap instead of being cut off */
.mb>*,.tp>*{flex-shrink:0}.acc,.sec.acc{flex:none;min-height:min-content}
#settings-modal .stabs{flex-wrap:wrap;overflow:visible;row-gap:6px}
#settings-modal .stabs button{padding:0 14px}
/* panels over a background: pill shaped, frosted / blur / solid */
:root{--wb0-txt:var(--txt);--wb0-mut:var(--mut)}
html[data-wbp]{--wbp-sh:0 6px 20px rgba(0,0,0,.10)}
html[data-wbp=frost]{--wbp-bg:color-mix(in srgb,var(--surf) 64%,transparent);--wbp-bd:color-mix(in srgb,var(--line) 55%,transparent);--wbp-bf:blur(14px) saturate(1.5)}
html[data-wbp=blur]{--wbp-bg:color-mix(in srgb,var(--surf) 30%,transparent);--wbp-bd:color-mix(in srgb,#fff 30%,transparent);--wbp-bf:blur(26px) saturate(1.7)}
html[data-wbp=solid]{--wbp-bg:var(--pc);--wbp-bd:color-mix(in srgb,var(--p) 30%,transparent);--wbp-bf:none}
html[data-wbp][data-wba] :is(.hero,.wb-pill,.ph-search,.ph .pt-sub,.wbx-top,.wbx-bar,.wbx-tabs,.wbx-dock),html[data-wbp] .cbox.wb-bg>.cbar{background:var(--wbp-bg);border:1px solid var(--wbp-bd);-webkit-backdrop-filter:var(--wbp-bf);backdrop-filter:var(--wbp-bf);box-shadow:var(--wbp-sh);--txt:var(--wb0-txt);--mut:var(--wb0-mut);color:var(--wb0-txt)}
html[data-wbp=solid][data-wba] :is(.hero,.wb-pill,.ph-search,.ph .pt-sub,.wbx-top,.wbx-bar,.wbx-tabs,.wbx-dock),html[data-wbp=solid] .cbox.wb-bg>.cbar{--txt:var(--on-pc);--mut:color-mix(in srgb,var(--on-pc) 72%,transparent);color:var(--on-pc)}
html[data-wbp=solid][data-wba] :is(.hero,.wbx-top,.wbx-bar) :is(.btn.tone,.btn.out,.wbb:not(.on):not(.pri)),html[data-wbp=solid] .cbox.wb-bg>.cbar .wbb{background:var(--bg);color:var(--on-pc)}
html[data-wbp][data-wba] .hero{border-radius:42px;padding:14px 18px 14px 28px}
/* window bar = one long pill that runs on into the options bar, search = its own circle, Documentation bar = its own small pill */
.wb-pill{display:flex;align-items:center;flex:1 1 auto;min-width:0;gap:12px;flex-wrap:wrap;row-gap:6px}
.ph>.ph-search{margin-right:-12px}
.wb-wins{display:inline-flex;align-items:center;min-width:0;max-width:100%;overflow-x:auto;scrollbar-width:none;flex:0 1 auto}.wb-wins::-webkit-scrollbar{display:none}.wb-wins>.pt{white-space:nowrap}
@media(min-width:601px){.ph .btn{height:34px;padding:0 17px;font-size:13px}.ph .ib{width:32px;height:32px}.chapter-zoom .ib{width:27px;height:30px;font-size:18px}}
@media(max-width:600px){.ph>.ph-search{margin-right:-8px}}
html[data-wbp][data-wba] .ph{padding:12px 0;margin:0;top:0;gap:10px 12px}
html[data-wbp][data-wba] .ph>.ph-search{margin:0;width:42px;height:42px;flex:none;border-radius:50%;display:grid;place-items:center;vertical-align:baseline}
html[data-wbp][data-wba] .ph-search svg{position:static;width:18px;height:18px}
html[data-wbp][data-wba] .wb-pill{border-radius:999px;padding:4px 10px 4px 20px;min-height:42px;gap:8px;flex-wrap:nowrap}
html[data-wbp][data-wba] .ph h2{display:flex;align-items:center;gap:10px;flex-wrap:nowrap;min-width:0}
html[data-wbp][data-wba] .wb-wins .pt-sep{flex:none;margin:0 14px}
html[data-wbp][data-wba] .ph .pt-sub{width:fit-content;max-width:fit-content;padding:7px 20px;margin-top:2px;border-radius:999px}
/* the options bar lives inside that pill, so its buttons lose their own pill */
html[data-wbp][data-wba] .wb-pill :is(#add-board-btn,#add-main-btn,#undo-chat-btn,#undo-last-btn){background:transparent;border-color:transparent;box-shadow:none;color:var(--txt);border-radius:10px}
html[data-wbp][data-wba] .wb-pill :is(#add-board-btn,#add-main-btn,#undo-chat-btn,#undo-last-btn):hover{background:var(--pc);color:var(--on-pc);filter:none}
html[data-wbp][data-wba] .wb-pill #add-main-btn{font-weight:700}
html[data-wbp][data-wba] :is(.wbx-top,.wbx-bar){padding:6px 10px;border-radius:999px}
main.wb-bg .ph{background:transparent}
/* narrow screens: the window bar keeps all its tabs and the options bar wraps under them inside the same pill */
html[data-wbp][data-wba] .wb-pill{flex-wrap:wrap;justify-content:flex-end;border-radius:26px;padding:5px 12px 5px 20px;row-gap:2px}
html[data-wbp][data-wba] .wb-pill{flex:1 1 400px}
@media(max-width:1000px){html[data-wbp][data-wba] .ph h2{font-size:15.5px}html[data-wbp][data-wba] .wb-wins .pt-sep{margin:0 8px}html[data-wbp][data-wba] .wb-pill{padding-left:20px;gap:4px}html[data-wbp][data-wba] .wb-pill .btn{padding:0 9px}.chapter-zoom .ib{width:24px!important}}
html[data-wbp][data-wba] .wb-pill>h2{flex:1 1 auto;min-width:min(100%,max-content)}
html[data-wbp][data-wba] .wb-wins{flex:0 1 auto;max-width:100%}
html[data-wbp][data-wba] .wb-pill:not(.wrapped){border-radius:999px}
/* Excel / TXT toolbars: even padding, corners that do not clip wrapped rows */
html[data-wbp][data-wba] .wbx-bar{padding:5px 16px;border-radius:26px;row-gap:0;align-content:center}html[data-wbp][data-wba] .wbx-bar>*{margin-block:4px}html[data-wbp][data-wba] .wbx-bar>.sp{margin:0;min-height:0;height:0}
html[data-wbp][data-wba] .wbx-top{padding:7px 14px}
html[data-wbp][data-wba] .wbx-bar .wbx-search{flex:1 1 180px;min-width:0}.wbx-search input{width:100%;min-width:0}
/* blur behind a region (strength = the slider in Settings) */
.wb-blur{isolation:isolate}
.wb-blur::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;-webkit-backdrop-filter:blur(var(--wb-bl,14px));backdrop-filter:blur(var(--wb-bl,14px))}
/* Move / edit layout: the working space background is blurred so the grid reads clearly */
body.edit #ws.wb-bg::before{content:"";position:absolute;left:0;top:0;bottom:0;width:max(100%,var(--wsw,100%));z-index:0;pointer-events:none;-webkit-backdrop-filter:blur(var(--wb-bl-e,14px));backdrop-filter:blur(var(--wb-bl-e,14px))}
/* Excel + TXT: own scroll bars, the horizontal one lives at the bottom of the screen */
.wbx{position:relative;gap:10px}
.wbx .wbx-scroll{scrollbar-width:none!important}.wbx .wbx-scroll::-webkit-scrollbar{display:none!important}
.wbx-hbar{display:none;position:relative;flex:none;z-index:4;height:14px;background:var(--surf);border-top:1px solid var(--line);touch-action:none}
.wbx-hthumb,.wbx-vthumb{position:absolute;border-radius:7px;background:var(--p);opacity:.75;cursor:grab}.wbx-hthumb:hover,.wbx-hthumb.on,.wbx-vthumb:hover,.wbx-vthumb.on{opacity:1}
.wbx-hthumb{top:1px;bottom:1px;left:0;min-width:40px}.wbx-vthumb{left:1px;right:1px;top:0;min-height:40px}
.wbx-vbar{position:absolute;width:14px;z-index:5;border-radius:7px;background:color-mix(in srgb,var(--surf) 82%,transparent);touch-action:none}.wbx-vbar[hidden]{display:none}
.wbt-area{flex:1;min-height:0;width:100%;resize:none;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--txt);padding:14px 16px 58px;font:13px/1.6 ui-monospace,Menlo,Consolas,monospace;outline:none;white-space:pre-wrap;overflow-wrap:anywhere}.wbt-area:focus-visible{border-color:var(--p)}
html[data-wbp] .cbox.wb-bg>.cbar{margin:6px 6px 0;padding:5px 6px 5px 14px;border-radius:999px}
html[data-wbp] .cbox.wb-bg.wb-collapsed{height:54px!important;min-height:54px!important}
.cbox.wb-bg .card{--txt:var(--wb0-txt);--mut:var(--wb0-mut);color:var(--wb0-txt)}
/* custom font colour (App background > Edit > Custom font color): window bar, top bar, sidebar and the pages inside boards */
html[data-wbink]{--wb0-txt:var(--wb-ink);--wb0-mut:color-mix(in srgb,var(--wb-ink) 70%,transparent)}
html[data-wbink] :is(header,.side,.ph,.hero,.wb-pill,.pt-sub,.ph-search,.cbox.wb-bg .card){--txt:var(--wb-ink)!important;--mut:color-mix(in srgb,var(--wb-ink) 70%,transparent)!important;color:var(--wb-ink)!important}
html[data-wbink] .side .chip-ch:not(.on),html[data-wbink] header .tab:not(.on){color:var(--wb-ink)}
/* lock screen: the app background picture, blurred */
/* transparent / frosted boards, pages and Documentation chat pages (Settings > Backgrounds). --gl-a = how much of the color stays in Frosted */
html[data-glb=frost] .cbox:not(.wb-bg){background:color-mix(in srgb,var(--cbg,var(--surf)) var(--gl-a,55%),transparent);-webkit-backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5);backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5)}
html[data-glb=clear] .cbox:not(.wb-bg){background:transparent;box-shadow:none}
html[data-glp=frost] .card:not(.imgw):not(.has-ck):not(.ph-drag),html[data-glp=frost] .card.has-ck .ck-front{background:color-mix(in srgb,var(--card) var(--gl-a,55%),transparent);-webkit-backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5);backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5)}
html[data-glp=clear] .card:not(.imgw):not(.has-ck):not(.ph-drag),html[data-glp=clear] .card.has-ck .ck-front{background:transparent;box-shadow:none}
html[data-glc=frost] .cp:not(.has-ck),html[data-glc=frost] .cp .ck-front{background:color-mix(in srgb,var(--card) var(--gl-a,55%),transparent);-webkit-backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5);backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5)}
html[data-glc=clear] .cp:not(.has-ck),html[data-glc=clear] .cp .ck-front{background:transparent;box-shadow:none}
/* the Documentation chat columns themselves (panel, header band, search boxes) */
html[data-glc=frost] .chat{background:color-mix(in srgb,var(--surf) var(--gl-a,55%),transparent);-webkit-backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5);backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5)}
html[data-glc=frost] .chat-h{background:color-mix(in srgb,var(--pc) var(--gl-a,55%),transparent)}
html[data-glc=clear] .chat{background:transparent}
html[data-glc=clear] .chat-h{background:transparent;border-bottom:1px solid var(--line)}
html[data-glc] .chat-s input,html[data-glc] .chat .chat-meta input,html[data-glc] .chat-res{background:color-mix(in srgb,var(--card) 55%,transparent)}
.ck-back{transition:opacity .2s}
/* Documentation History panel: built like a Documentation chat page, so it follows Settings > Documentation chat pages (Normal / Frosted / Clear) */
#menu-hist{width:min(540px,calc(100vw - 24px));max-height:min(74vh,600px);padding:0;overflow:hidden;border-radius:22px;background:var(--surf);border:1px solid var(--line);box-shadow:0 18px 48px rgba(0,0,0,.20)}
#menu-hist.show{display:flex;flex-direction:column}
html[data-glc=frost] #menu-hist{background:color-mix(in srgb,var(--surf) var(--gl-a,55%),transparent);-webkit-backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5);backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.5)}
html[data-glc=clear] #menu-hist{background:color-mix(in srgb,var(--surf) 16%,transparent);-webkit-backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.3);backdrop-filter:blur(var(--wb-bl,14px)) saturate(1.3);box-shadow:0 10px 30px rgba(0,0,0,.14)}
html.lite[data-glc] #menu-hist{background:var(--surf)}
.hx-h{display:flex;align-items:center;gap:9px;flex:none;padding:11px 16px;background:var(--pc);color:var(--on-pc);font-size:15px}
.hx-h b{font-weight:600}
.hx-h svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.hx-h small{margin-left:auto;font-size:12px;opacity:.8}
html[data-glc=frost] .hx-h{background:color-mix(in srgb,var(--pc) var(--gl-a,55%),transparent)}
html[data-glc=clear] .hx-h{background:transparent;color:var(--txt);border-bottom:1px solid var(--line)}
.hx-l{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px 12px;display:flex;flex-direction:column;gap:8px;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.hx-empty{margin:auto;max-width:260px;padding:28px 8px;text-align:center;color:var(--mut);font-size:14px}
.hx-e{flex:none;background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;transition:border-color .15s,box-shadow .15s}
.hx-e:hover{border-color:color-mix(in srgb,var(--p) 45%,var(--line))}
.hx-e.open{border-color:var(--p);box-shadow:0 6px 18px color-mix(in srgb,var(--p) 16%,transparent)}
html[data-glc=frost] .hx-e{background:color-mix(in srgb,var(--card) var(--gl-a,55%),transparent)}
html[data-glc=clear] .hx-e{background:transparent}
.hx-r{display:flex;align-items:center;gap:10px;padding:9px 9px 9px 12px;cursor:pointer;outline:none;user-select:none;-webkit-user-select:none}
.hx-r:hover,.hx-r:focus-visible{background:color-mix(in srgb,var(--pc) 55%,transparent)}
.hx-c{flex:none;width:16px;height:16px;fill:none;stroke:var(--mut);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}
.hx-e.open .hx-c{transform:rotate(90deg);stroke:var(--p)}
.hx-n{flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px;line-height:1.35;color:var(--txt)}
.hx-n b{font-weight:600}.hx-n span{color:var(--mut)}
.hx-t{flex:none;font-size:11.5px;color:var(--mut);padding:2px 9px;border-radius:999px;background:color-mix(in srgb,var(--pc) 60%,transparent);font-variant-numeric:tabular-nums}
.hx-b{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--pc);color:var(--on-pc);transition:background .15s,color .15s,transform .15s}
.hx-b svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.hx-b:hover,.hx-b:focus-visible{background:var(--p);color:var(--on-p);transform:scale(1.07)}
.hx-p{display:grid;gap:4px;max-height:300px;overflow-y:auto;overscroll-behavior:contain;padding:2px 14px 14px;border-top:1px solid var(--line);scrollbar-width:thin;scrollbar-color:var(--line) transparent;animation:hx-in .16s ease-out}
@keyframes hx-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.hx-p h4{margin:10px 0 2px;font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}
.hx-p pre{margin:0;font:inherit;font-size:13.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--txt);background:color-mix(in srgb,var(--surf) 70%,transparent);border:1px solid var(--line);border-radius:12px;padding:9px 12px}
#undo-last-btn{padding-inline:11px}
html[data-glp] .card.has-ck:not(.ck-open) .ck-back,html[data-glc] .cp.has-ck:not(.ck-open) .ck-back{opacity:0}
#lock:has(#lk-wall){background:linear-gradient(rgba(0,0,0,.22),rgba(0,0,0,.34))}
#lk-wall{position:absolute;inset:-60px;z-index:-1;pointer-events:none;background-size:cover;background-position:center;filter:blur(var(--lk-wall-blur,26px)) brightness(.78) saturate(1.2)}

html[data-wbp] .side.wb-bg .chip-ch:not(.on){background:var(--wbp-bg);border:1px solid var(--wbp-bd);-webkit-backdrop-filter:var(--wbp-bf);backdrop-filter:var(--wbp-bf);color:var(--wb0-txt)}
.wb-cbg{display:grid;gap:6px}.wb-cbg .wb-prev{height:72px}
/* docked island = a real pill in the theme colours */
#island-dock{display:inline-flex;align-items:center;justify-content:center;flex:none;height:34px;min-width:92px;padding:0 14px;border:1.5px dashed var(--line);border-radius:999px;color:var(--mut);font-size:11.5px;font-weight:600;user-select:none;transition:border-color .15s,background .15s,color .15s}
#island-dock.hot{border-color:var(--p);background:var(--pc);color:var(--on-pc)}#island-dock.taken{border-color:transparent;pointer-events:none}
#isl-root.wb-docked:not(.srch){position:fixed!important;left:var(--dock-x)!important;top:var(--dock-y)!important;right:auto!important;bottom:auto!important;transform:none!important;translate:none!important;z-index:90;width:var(--dock-w,208px)!important;height:34px!important}
#isl-root.wb-docked:not(.srch) #island{width:100%!important;height:34px!important;overflow:visible!important;transform:none!important;border-radius:999px!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:var(--pc)!important;color:var(--on-pc)!important;border:1px solid color-mix(in srgb,var(--p) 30%,transparent)!important;box-shadow:none!important}
#isl-root.wb-docked:not(.srch) .isl-pill{height:32px!important;padding:0 16px!important;gap:8px;justify-content:center}
#isl-root.wb-docked:not(.srch) .isl-clk{font-size:15px!important}
#isl-root.wb-docked:not(.srch) #isl-plus,#isl-root.wb-docked:not(.srch) .isl-sub,#isl-root.wb-docked:not(.srch) .isl-chats{display:none!important}
#isl-root.wb-docked:not(.srch) #island:not(.open) .isl-bd{display:none!important}
#isl-root.wb-docked:not(.srch) .isl-bd{position:absolute!important;top:calc(100% + 8px)!important;left:0;width:min(400px,92vw);background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 34px rgba(0,0,0,.2)}
/* timer widget */
.wb-timer{display:grid;gap:12px;align-content:start}.wb-timer output{font-size:34px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1}
.wb-timer .wb-row>.w-input{flex:1;min-width:0}
/* Excel viewer */
.wbx{display:flex;flex-direction:column;gap:8px;height:100%;min-height:0;padding:14px 18px}
.wbx[hidden]{display:none}
.wbx-top{display:flex;align-items:center;gap:8px}.wbx-chips{display:flex;gap:6px;overflow-x:auto;flex:1;padding:2px}
.wbx-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.wbx-bar .sp{flex:1}
.wbx-search{display:flex;align-items:center;gap:6px;height:30px;padding:0 6px 0 12px;border:1px solid var(--line);border-radius:var(--r0,999px);background:var(--surf)}
.wbx-search:focus-within{border-color:var(--p)}.wbx-search input{border:0;background:none;outline:none;color:var(--txt);font:inherit;font-size:13px;width:150px}
.wbx-search small{color:var(--mut);font-size:11.5px;min-width:34px;text-align:right}
.wbx-zl{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:30px;padding:0 6px;border-radius:999px;border:0;background:transparent;text-align:center;font-size:12px;font-weight:600;line-height:1;color:var(--mut);cursor:pointer;font-variant-numeric:tabular-nums}.wbx-zl:hover{background:var(--pc);color:var(--on-pc)}
.wbx-sep{width:1px;height:18px;background:var(--line);flex:none;margin:0 2px}
.wbx-zgrp{display:inline-flex;align-items:center;gap:2px;flex:none}
.wbx-edit-grp{display:inline-flex;align-items:center;gap:4px;flex:none}.wbx-edit-grp[hidden]{display:none}
.wbx-save{position:relative}.wbx-save[hidden]{display:none}.wbx-save.dirty::after{content:"";position:absolute;right:3px;top:3px;width:7px;height:7px;border-radius:50%;background:#ff9f0a;box-shadow:0 0 0 1.5px var(--p)}
.wbx-fdot{position:relative}.wbx-fdot i{position:absolute;right:4px;bottom:4px;width:7px;height:7px;border-radius:50%;border:1px solid color-mix(in srgb,var(--txt) 35%,transparent);display:none}
.wbx-fdot.has i{display:block}
.wbx-pop{min-width:160px;padding:6px}
.wbx-dock{position:absolute;left:28px;bottom:50px;z-index:6;display:inline-flex;align-items:center;gap:4px;max-width:calc(100% - 72px);padding:4px 6px;border-radius:999px;border:1px solid var(--line);background:color-mix(in srgb,var(--surf) 88%,transparent);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);box-shadow:0 8px 24px rgba(0,0,0,.16)}
.wbx-dock .wbx-tabs-in{display:flex;align-items:center;gap:3px;overflow-x:auto;scrollbar-width:none;min-width:0}.wbx-dock .wbx-tabs-in::-webkit-scrollbar{display:none}
.wbx-dock .wbb{height:28px;border-color:transparent;background:transparent;color:var(--mut)}.wbx-dock .wbb.ico{width:28px}.wbx-dock .wbb:hover{background:var(--pc);color:var(--on-pc)}.wbx-dock .wbb.on{background:var(--p);color:var(--on-p);border-color:transparent}
.wbx-dock .wbx-fbtn{position:relative;color:var(--txt);background:var(--pc);color:var(--on-pc)}.wbx-dock .wbx-fbtn:hover{background:var(--p);color:var(--on-p)}
.wbx-dock .wbx-fbtn.dirty::after{content:"";position:absolute;right:3px;top:3px;width:6px;height:6px;border-radius:50%;background:#ff9f0a}
.wbx-fmenu{min-width:220px;max-width:min(320px,calc(100vw - 24px))}
.wbx-fmenu .mi{padding:8px 10px;font-size:13px;gap:8px}.wbx-fmenu .mi svg{width:15px;height:15px;flex:none;opacity:.85}
.wbx-fmenu .mi .fn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wbx-fmenu .mi.active{background:var(--pc);color:var(--on-pc);font-weight:600}
.wbx-empty-box{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:var(--mut);text-align:center;padding:32px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.wbx-scroll{padding-bottom:58px}
.wbx-ctx{min-width:248px;padding:6px}
.wbx-ctx-sec{padding:5px 8px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.wbx-ctx-sec>span{font-size:12px;font-weight:600;color:var(--mut);white-space:nowrap}
.wbx-ctx-btns{display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap;justify-content:flex-end}
.wbx-cbtn{width:27px;height:27px;border-radius:8px;border:1px solid var(--line);background:var(--surf);color:var(--txt);display:inline-grid;place-items:center;cursor:pointer;padding:0;transition:background .12s,border-color .12s}
.wbx-cbtn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wbx-cbtn:hover{background:var(--pc);color:var(--on-pc);border-color:transparent}
.wbx-cbtn.on{background:var(--p);color:var(--on-p);border-color:var(--p)}
.wbx-cpill{height:26px;padding:0 9px;border-radius:8px;border:1px solid var(--line);background:var(--surf);color:var(--txt);font-size:11.5px;font-weight:600;cursor:pointer}
.wbx-cpill:hover{background:var(--pc);color:var(--on-pc);border-color:transparent}
.wbx-cpill.on{background:var(--p);color:var(--on-p);border-color:var(--p)}
.wbx-swatches{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:2px 8px 6px}
.wbx-sw{width:20px;height:20px;border-radius:6px;border:1px solid color-mix(in srgb,var(--txt) 22%,transparent);cursor:pointer;padding:0;position:relative;flex:none}
.wbx-sw:hover{transform:scale(1.12)}.wbx-sw.on{outline:2px solid var(--p);outline-offset:1px}
.wbx-sw.custom{background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red);overflow:hidden}
.wbx-sw.custom input{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);opacity:0;cursor:pointer}
.wbx-sw.clear{background:var(--surf);color:var(--mut);display:grid;place-items:center;font-size:11px;font-weight:700}
.wbx-ctx .mi{padding:7px 10px;font-size:13px;gap:9px}
.wbx-ctx .mi svg{width:15px;height:15px;flex:none;opacity:.85}
.wbx-ctx .mi-chk{margin-left:auto;font-size:12px;font-weight:700;color:var(--p)}
.wbx-scroll{flex:1;min-height:0;overflow:auto;border:1px solid var(--line);border-radius:14px;background:var(--card);scrollbar-width:auto;scrollbar-color:var(--p) var(--surf);outline:none}
.wbx-scroll:focus-visible{border-color:var(--p)}.wbx-scroll.hand{cursor:grab}.wbx-scroll.hand.drag{cursor:grabbing;user-select:none}
.wbx-scroll::-webkit-scrollbar{width:16px;height:16px}.wbx-scroll::-webkit-scrollbar-track{background:var(--surf)}
.wbx-scroll::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--p) 55%,transparent);border-radius:999px;border:3px solid var(--surf)}.wbx-scroll::-webkit-scrollbar-thumb:hover{background:var(--p)}
.wbx-grid{border-collapse:separate;border-spacing:0;table-layout:fixed;font-size:calc(var(--z,1)*13px);color:var(--txt)}
.wbx-grid th,.wbx-grid td{padding:0 calc(var(--z,1)*6px);border-right:1px solid var(--line);border-bottom:1px solid var(--line);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;box-sizing:border-box;position:relative}
.wbx-grid thead th{position:sticky;top:0;z-index:3;background:var(--surf);color:var(--mut);font-weight:600}
.wbx-grid tbody th{position:sticky;left:0;z-index:2;background:var(--surf);color:var(--mut);font-weight:500}
.wbx-grid thead th:first-child{left:0;z-index:4}
.wbx-grid tr.sp td{height:auto;padding:0;border:0}
.wbx-grid thead th{height:calc(var(--z,1)*24px)}.wbx-grid td{vertical-align:middle;line-height:1.15}.wbx-grid th{vertical-align:middle;line-height:1.15}.wbx-grid.nogrid td{border-color:transparent}.wbx-grid td.fl{padding:0;border:0;background:none}.wbx-grid th.sel{background:var(--p);color:var(--on-p)}.wbx-grid .rzh{position:absolute;top:0;right:0;bottom:0;width:7px;cursor:col-resize;z-index:5}.wbx-grid .rzv{position:absolute;left:0;right:0;bottom:0;height:6px;cursor:row-resize}.wbx-fill{display:inline-flex;align-items:center;gap:6px}.wbx-fill select{height:30px;max-width:104px;font-size:12.5px}.wbx-fill input{width:30px;height:30px;padding:0;border:1px solid var(--line);border-radius:8px;background:none;cursor:pointer}.wbx-grid .cl{white-space:normal;overflow:hidden;overflow-wrap:anywhere;max-height:calc(var(--z,1)*var(--rh,20px) - 1px)}
.wbx-grid td.num{text-align:right}.wbx-grid td{cursor:cell}
.wbx-grid td.hit{background:color-mix(in srgb,#ffd54a 42%,transparent)!important}
.wbx-grid td.cur{background:color-mix(in srgb,#ffd54a 80%,transparent)!important;color:#111!important;outline:2px solid #e0a100;outline-offset:-2px}
.wbx-grid td.sel{outline:2px solid var(--p);outline-offset:-2px}.wbx-grid td.ed{outline:2px solid var(--p);outline-offset:-2px;background:var(--card);text-overflow:clip;cursor:text}
.wbx-tabs{display:flex;gap:4px;overflow-x:auto;padding:4px;width:fit-content;max-width:100%;flex:none;border:1px solid var(--line);border-radius:999px;background:var(--surf);scrollbar-width:none}.wbx-tabs::-webkit-scrollbar{display:none}
.wbx-tabs .wbb{height:28px;border-color:transparent;background:transparent;color:var(--mut)}.wbx-tabs .wbb:hover{background:var(--pc);color:var(--on-pc)}.wbx-tabs .wbb.on{background:var(--p);color:var(--on-p);border-color:transparent}
.wbx-grid td:not(.ed){-webkit-user-select:none;user-select:none}.wbx-grid td.ed{-webkit-user-select:text;user-select:text}.wbx-status{font-size:12px;color:var(--mut)}.wbx-status.warn{color:#c2410c}
.wbx-empty{color:var(--mut);padding:24px;text-align:center;line-height:1.6}
.wb-cellcard{position:fixed;z-index:260;width:min(520px,92vw);max-height:60vh;overflow:auto;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:var(--r2,20px);padding:16px 18px;box-shadow:0 14px 36px rgba(0,0,0,.25)}
.wb-cellcard .cc{line-height:1.9;white-space:pre-wrap;overflow-wrap:anywhere}
.wb-view{position:fixed;z-index:270;min-width:280px;min-height:150px;max-width:94vw;max-height:86vh;resize:both;overflow:hidden;display:flex;flex-direction:column;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:var(--r2,22px);box-shadow:0 20px 52px rgba(0,0,0,.28),0 0 0 1px color-mix(in srgb,var(--p) 16%,transparent)}
.wb-view[hidden]{display:none!important}
html[data-wbp=frost] .wb-view{background:color-mix(in srgb,var(--card) 92%,transparent);-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4)}
.wb-view header{height:auto;display:flex;align-items:center;gap:8px;padding:9px 10px 9px 14px;cursor:move;user-select:none;-webkit-user-select:none;box-shadow:none;border-bottom:1px solid var(--line);background:var(--pc);color:var(--on-pc);font-size:13px;font-weight:600;flex:none}
.wb-view .wb-v-title{display:flex;align-items:center;gap:7px;flex:1;min-width:0}
.wb-view .wb-v-sheet{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wb-view .wb-v-addr{flex:none;padding:2px 8px;border-radius:999px;background:var(--p);color:var(--on-p);font-size:11px;font-weight:700;letter-spacing:.02em;font-variant-numeric:tabular-nums}
.wb-view .wb-v-meta{flex:none;font-size:11px;font-weight:500;opacity:.75;white-space:nowrap;font-variant-numeric:tabular-nums}
.wb-view header .wbb{width:28px;height:28px;border-color:transparent;background:color-mix(in srgb,var(--on-pc) 10%,transparent);color:var(--on-pc)}
.wb-view header .wbb:hover{background:var(--p);color:var(--on-p)}
.wb-view textarea{flex:1;min-height:0;width:100%;resize:none;border:0;border-radius:0;outline:none;box-shadow:none;background:var(--card);color:var(--txt);padding:14px 16px;font-family:var(--ff,inherit);font-size:14px;line-height:1.6;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.wb-view textarea:focus{border:0;box-shadow:none}
.wb-view textarea[readonly]{background:color-mix(in srgb,var(--surf) 28%,var(--card))}
.wb-view textarea:not([readonly]):focus{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--p) 38%,transparent)}
.wb-view footer{display:flex;align-items:center;gap:8px;padding:9px 12px;border-top:1px solid var(--line);background:var(--surf);flex:none}
.wb-view .wb-v-hint{margin-right:auto;font-size:11.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;document.head.append(style);

/* ---------- sound engine (unchanged) ---------- */
const names=['Marimba steps','Glass ripple','Crystal bells','Orbit','Radar pulse','Retro telephone','Arcade victory','Coin cascade','Space wobble','Robot chatter','Spring boing','Rubber duck','Tiny trumpet','Disco bounce','Pixel sprint','Dream harp','Morning birds','Submarine ping','Laser party','Comedy slide','Soft sunrise','Urgent rhythm'];
window.WorkbookSounds={names:[...names,...Object.keys(window.WB_AUDIO||{})],active:null,play(i=0){this.stop();if(i>=names.length){const a=new Audio(Object.values(WB_AUDIO)[i-names.length]);a.volume=settings().alarmVolume??.6;this.active=a;a.play().catch(()=>showToast('Click the page to enable sound.'));return}AlarmSound.unlock();const c=AlarmSound.ctx;if(!c)return;const start=c.currentTime+.03,duration=3+(i%8),notes=[0,4,7,12,7,4,2,9],voices=[];for(let t=0,n=0;t<duration;t+=.22+(i%3)*.08,n++){const o=c.createOscillator(),g=c.createGain();o.type=['sine','triangle','square'][i%3];const f=180*Math.pow(2,(notes[(n+i)%notes.length]+(i%5)*3)/12);o.frequency.setValueAtTime(f,start+t);if(i%4===0)o.frequency.exponentialRampToValueAtTime(f*1.8,start+t+.15);g.gain.setValueAtTime(.001,start+t);g.gain.exponentialRampToValueAtTime((settings().alarmVolume??.6)*.12,start+t+.02);g.gain.exponentialRampToValueAtTime(.001,start+t+.20);o.connect(g);g.connect(c.destination);o.start(start+t);o.stop(start+t+.21);voices.push(o)}this.active={pause:()=>voices.forEach(o=>{try{o.stop()}catch(_){}})}},stop(){this.active?.pause();this.active=null}};
AlarmSound.beep=function(){WorkbookSounds.play(settings().breakSound||0);return true};
function soundSelect(value,change){const s=document.createElement('select');s.className='w-input';WorkbookSounds.names.forEach((n,i)=>s.add(new Option(n,i)));s.value=value||0;s.onchange=()=>change(+s.value);return s}

/* ---------- backgrounds: colour, gradient, pattern or image for app, sidebar, top bar and boards ---------- */
const patterns=['None','Dots','Offset dots','Rings','Square grid','Slanted lines','Checkerboard','Chevron','Crosshatch','Polka dots','Offset confetti','Fine rings','Graph paper','Steep stripes','Large checkers','Mountain peaks','Diamond mesh','Tiny dots','Double dots','Ripple rings','Fine grid','Horizontal stripes','Mini checkers','Zigzag','Woven mesh','Linear gradient','Radial gradient'];
function texture(v={}){const a=v.color||'#9b8ac4',b=v.base||'#f5f2fa',k=+v.kind||0,z=+(v.size||24)*(1+Math.floor(k/8)*.45);let im='none';if(k===25)im=`linear-gradient(${v.angle||135}deg,${a},${b})`;else if(k===26)im=`radial-gradient(circle,${a},${b})`;else if(k>0){const t=k%8;im=t===1?`radial-gradient(circle,${a} 15%,transparent 17%)`:t===2?`radial-gradient(circle at 0 0,${a} 12%,transparent 14%),radial-gradient(circle at 50% 50%,${a} 12%,transparent 14%)`:t===3?`repeating-radial-gradient(circle,transparent 0 5px,${a} 6px 7px,transparent 8px 12px)`:t===4?`linear-gradient(${a} 1px,transparent 1px),linear-gradient(90deg,${a} 1px,transparent 1px)`:t===5?`repeating-linear-gradient(${k*15}deg,${a} 0 2px,transparent 2px 8px)`:t===6?`conic-gradient(${a} 25%,transparent 0 50%,${a} 0 75%,transparent 0)`:t===7?`linear-gradient(135deg,${a} 25%,transparent 25%),linear-gradient(225deg,${a} 25%,transparent 25%)`:`repeating-linear-gradient(45deg,${a} 0 2px,transparent 2px 10px),repeating-linear-gradient(-45deg,${a} 0 2px,transparent 2px 10px)`}return {backgroundColor:k?b:'',backgroundImage:im,backgroundSize:k>=25?'cover':z+'px '+z+'px'}}
const RESET={backgroundColor:'',backgroundImage:'',backgroundSize:'',backgroundPosition:'',backgroundRepeat:'',backgroundAttachment:''};
function norm(v){if(!v||typeof v!=='object')return null;if(!v.type){const k=+v.kind||0;v.type=!k?'none':k>=25?'gradient':'pattern';if(v.type==='gradient'){v.grad=k===26?'radial':'linear';v.kind=1}}return v}
function bgStyle(v){v=norm(v);if(!v||v.type==='none')return null;
 if(v.type==='color')return{...RESET,backgroundColor:v.base||'#f5f2fa'};
 if(v.type==='gradient')return{...RESET,...texture({...v,kind:v.grad==='radial'?26:25})};
 if(v.type==='pattern')return{...RESET,...texture({...v,kind:+v.kind||1})};
 if(v.type==='image'&&v.image){const d=(+v.dim||0)/100,f=v.fit||'cover',t=f==='tile';return{...RESET,backgroundColor:'#000',backgroundImage:(d?`linear-gradient(rgba(0,0,0,${d}),rgba(0,0,0,${d})),`:'')+`url("${v.image}")`,backgroundSize:(d?'auto,':'')+(t?'auto':f),backgroundPosition:'center',backgroundRepeat:t?'repeat':'no-repeat'}}
 return null}
const lum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return .9;const n=parseInt(m[1],16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
function applyBg(n,v,o){if(!n)return;o=o||{};Object.assign(n.style,RESET);for(const k of['--txt','--mut'])n.style.removeProperty(k);n.style.color='';const s=bgStyle(v);n.classList.toggle('wb-bg',!!s);if(!s)return;Object.assign(n.style,s);if(o.fixed)n.style.backgroundAttachment='fixed';if(o.ink===0)return;
 const t=v.ink&&v.ink!=='auto'?v.ink:v.type==='image'?((+v.dim||0)>=30?'light':''):(lum(v.base)<.5?'light':'dark');
 if(t==='light'){n.style.setProperty('--txt','#f4f1f8');n.style.setProperty('--mut','#d3cddc');n.style.color='#f4f1f8'}else if(t==='dark'){n.style.setProperty('--txt','#1d1b20');n.style.setProperty('--mut','#4a4753');n.style.color='#1d1b20'}}
const jc=o=>JSON.parse(JSON.stringify(o));
/* a board's own background lives in c.wbg. c.bg is the board colour (a hex string), so the two must never share a key */
function migrateBoard(c){if(c.bg&&typeof c.bg==='object'){if(!c.wbg)c.wbg=c.bg;c.bg=''}if(c.texture&&typeof c.texture==='object'){if(!c.wbg)c.wbg=c.texture;delete c.texture}}
/* the app background fills the workspace area down to the bottom of the screen */
function fitWs(){const ws=$('ws'),m=document.querySelector('main');if(!ws||!m)return;ws.style.setProperty('--wsw',ws.scrollWidth+'px');if(!ws.classList.contains('wb-bg')){ws.style.minHeight='';return}const top=ws.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop,pb=parseFloat(getComputedStyle(m).paddingBottom)||0;ws.style.minHeight=Math.max(0,Math.round(m.clientHeight-top-pb))+'px'}
function decorate(){const b=S().bg||(S().bg={});if(S().texture&&!b.app){b.app=S().texture;delete S().texture}
 const A=norm(b.app),on=!!bgStyle(A),scope=S().bgScope||{},bl=S().bgBlur||{},px=S().blurPx==null?14:+S().blurPx||0,
  T=norm(b.top),Sd=norm(b.side),ownT=!!bgStyle(T),ownS=!!bgStyle(Sd),
  showSide=ownS||(on&&scope.side!==false),showTop=ownT||(on&&scope.top!==false),pan=on&&!!scope.panels,F={fixed:1,ink:0};
 /* the workspace area always gets it. Sidebar and top bar get it (blurred) unless switched off. The control panels only when switched on */
 [$('ws'),$('chats'),...document.querySelectorAll('.wbx')].forEach(n=>applyBg(n,on&&!pan?A:null,F));
 applyBg(document.querySelector('main'),pan?A:null,F);
 const side=document.querySelector('.side'),head=document.querySelector('header');
 applyBg(side,showSide?(ownS?Sd:A):null,{fixed:1});applyBg(head,showTop?(ownT?T:A):null,{fixed:1});
 side&&side.classList.toggle('wb-blur',showSide&&px>0&&bl.bars!==false);head&&head.classList.toggle('wb-blur',showTop&&px>0&&bl.bars!==false);
 (appData.containers||[]).forEach(c=>{migrateBoard(c);const n=nodes.get(c.id);if(n)applyBg(n,c.wbg)});
 const R=document.documentElement,ps=S().panelStyle||'frost',boards=(appData.containers||[]).some(c=>c.wbg&&bgStyle(c.wbg));
 R.style.setProperty('--wb-bl',px+'px');R.style.setProperty('--wb-bl-e',Math.max(10,px)+'px');
 {const tc=A&&/^#[0-9a-f]{6}$/i.test(A.textColor||'')?A.textColor:'';if(tc)R.style.setProperty('--wb-ink',tc);else R.style.removeProperty('--wb-ink');R.toggleAttribute('data-wbink',!!tc)}
 {const g=S().glass||{};['b','p','c'].forEach(k=>{if(g[k]==='frost'||g[k]==='clear')R.setAttribute('data-gl'+k,g[k]);else R.removeAttribute('data-gl'+k)});R.style.setProperty('--gl-a',Math.min(90,Math.max(10,+g.amt||55))+'%')}
 {const lk=document.getElementById('lock');if(lk){let w=document.getElementById('lk-wall');const img=A&&A.type==='image'&&A.image?A.image:'';if(img){if(!w){w=document.createElement('div');w.id='lk-wall';lk.prepend(w)}if(w._src!==img){w._src=img;w.style.backgroundImage='url("'+img+'")'}w.style.display=''}else if(w)w.remove()}}
 R.toggleAttribute('data-wba',on);if(ps!=='off'&&(on||boards||ownT||ownS))R.setAttribute('data-wbp',ps);else R.removeAttribute('data-wbp');
 fitWs()}
addEventListener('resize',fitWs);if(window.ResizeObserver)new ResizeObserver(fitWs).observe(document.querySelector('main'));new MutationObserver(fitWs).observe(document.body,{attributes:true,attributeFilter:['class']});
const shrink=async(file,max)=>{if(!file)throw new Error('No image was chosen');
  let src,w,h;
  try{src=await createImageBitmap(file);w=src.width;h=src.height}/* no <img> or blob: URL involved, so it works under strict page policies */
  catch(_){src=await new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=()=>no(Error('Could not read that file'));fr.onload=()=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('This browser cannot open that image format. Try a JPEG, PNG or WebP.'));i.src=fr.result};fr.readAsDataURL(file)});w=src.naturalWidth||src.width;h=src.naturalHeight||src.height}
  if(!w||!h)throw new Error('Could not read that image');
  const r=Math.min(1,max/Math.max(w,h)),c=mk('canvas');c.width=Math.max(1,Math.round(w*r));c.height=Math.max(1,Math.round(h*r));
  c.getContext('2d').drawImage(src,0,0,c.width,c.height);if(src.close)src.close();
  return c.toDataURL('image/jpeg',.82)};
function modal(title,body,actions){const back=mk('div','wb-back'),p=mk('section','wb-panel');p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label',title);const row=mk('div','wb-row end');row.append(...actions.map(a=>a(close)));p.append(mk('h3','',title),body,row);back.append(p);function close(){back.remove();document.removeEventListener('keydown',k,true)}const k=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',k,true);back.addEventListener('mousedown',e=>{if(e.target===back)close()});document.body.append(back);return close}
const DEF={type:'none',base:'#f5f2fa',color:'#9b8ac4',kind:1,size:24,angle:135,grad:'linear',fit:'cover',dim:0,ink:'auto'};
function bgEditor(v,max,extra){
 const prev=mk('div','wb-prev'),tabs=mk('div','wb-seg'),body=mk('div','wb-form'),root=mk('div','wb-form');
 const ctl=(t,type,key,min,mx)=>{const n=input(type,v[key]);if(min!=null){n.min=min;n.max=mx}n.oninput=()=>{v[key]=n.value;applyBg(prev,v)};return lab(t,n)};
 const form=()=>{body.replaceChildren();
  if(v.type==='color')body.append(ctl('Color','color','base'));
  if(v.type==='gradient')body.append(ctl('From','color','color'),ctl('To','color','base'),lab('Shape',sel([['linear','Linear'],['radial','Radial']],v.grad,x=>{v.grad=x;applyBg(prev,v)})),ctl('Angle','range','angle',0,360));
  if(v.type==='pattern'){const g=mk('div','wb-grid');patterns.forEach((n,i)=>{if(i===0||i>=25)return;const b=B(n,()=>{v.kind=i;applyBg(prev,v)},{cls:'sm'});Object.assign(b.style,texture({...v,kind:i,size:24}));b.style.color='#111';g.append(b)});body.append(g,ctl('Pattern color','color','color'),ctl('Background','color','base'),ctl('Pattern size','range','size',8,100))}
  if(v.type==='image'){const f=input('file','');f.accept='image/*';f.onchange=async()=>{if(!f.files[0])return;try{v.image=await shrink(f.files[0],max);applyBg(prev,v)}catch(e){showToast(e.message)}};body.append(lab('Image (shrunk to keep your user data small)',f),lab('Fit',sel([['cover','Fill'],['contain','Fit inside'],['tile','Tile']],v.fit,x=>{v.fit=x;applyBg(prev,v)})),ctl('Darken image','range','dim',0,80))}
  if(v.type!=='none')body.append(lab('Text color on top',sel([['auto','Auto'],['light','Light'],['dark','Dark']],v.ink,x=>{v.ink=x;applyBg(prev,v)})));
  if(extra){const tc=input('color',/^#[0-9a-f]{6}$/i.test(v.textColor||'')?v.textColor:'#f4f1f8'),st=mk('p','hint'),paintTc=()=>{st.textContent=v.textColor?'Using '+v.textColor+'.':'Off: the theme text color is used.'};tc.oninput=()=>{v.textColor=tc.value;paintTc()};paintTc();
   body.append(lab('Custom font color',tc),st,B('Use theme color',()=>{delete v.textColor;paintTc()},{cls:'sm'}),mk('p','hint','Changes the font color of the window bar, top bar, sidebar and the pages inside boards. Press Apply to save it.'))}
  applyBg(prev,v)};
 [['none','None'],['color','Color'],['gradient','Gradient'],['pattern','Pattern'],['image','Image']].forEach(([t,l])=>{const b=B(l,()=>{v.type=t;[...tabs.children].forEach(c=>c.classList.toggle('on',c===b));form()},{cls:'sm'+(v.type===t?' on':'')});tabs.append(b)});
 root.append(prev,tabs,body);form();return root}
function bgDialog(title,get,set,max,extra){const v=Object.assign({},DEF,norm(get())||{}),root=bgEditor(v,max,extra);
  modal(title,root,[c=>B('Cancel',c,{}),c=>B('Apply',()=>{if(v.type!=='image')delete v.image;set(v.type==='none'&&!v.textColor?null:v);SAVE();decorate();c()},{cls:'pri'})])}

/* ---------- settings: backgrounds + alarm sound (moved out of the island) ---------- */
function acc(key,title,sub){const d=mk('details','sec acc');d.dataset.k=key;d.dataset.wbInjected='1';const sum=mk('summary'),t=mk('span','acc-t',title),sm=mk('small','',sub);t.append(sm);sum.append(t);d.append(sum);const b=mk('div','acc-b');b.style.display='grid';b.style.gap='10px';d.append(b);return[d,b]}
{const[d1,b1]=acc('wbbg','Backgrounds','App background, where it shows, blur, and how the panels look on top of it');
 const row=mk('div','wb-row between');row.append(mk('span','','App background'));const ra=mk('span','wb-row');
 ra.append(B('Edit',()=>bgDialog('App background',()=>(S().bg||{}).app,v=>{(S().bg||(S().bg={})).app=v||undefined},1920,true),{cls:'sm'}),B('Clear',()=>{(S().bg||(S().bg={})).app=undefined;SAVE();decorate()},{cls:'sm'}));row.append(ra);b1.append(row);
 b1.append(mk('p','hint','It always fills the working space (the area behind pages and boards). Each board has its own background in Edit board.'));
  const bgRow=(label,key,max)=>{const r=mk('div','wb-row between'),rr=mk('span','wb-row');r.append(mk('span','',label));rr.append(B('Edit',()=>bgDialog(label,()=>(S().bg||{})[key],v=>{(S().bg||(S().bg={}))[key]=v||undefined},max),{cls:'sm'}),B('Clear',()=>{(S().bg||(S().bg={}))[key]=undefined;SAVE();decorate()},{cls:'sm'}));r.append(rr);return r};
  b1.append(bgRow('Top bar background','top',1920),mk('p','hint','Its own color, gradient, pattern or picture behind the books row. Clear it to follow the app background again.'),bgRow('Sidebar background','side',900),mk('p','hint','Its own background behind your chapters. Clear it to follow the app background again.'));
 const flag=(label,hint,get,set)=>{const b=mk('button','snapsw');b.type='button';b.setAttribute('role','switch');b.innerHTML='<span class="tr"></span><span class="lbl"></span>';b.lastChild.textContent=label;const paint=()=>{b.classList.toggle('on',!!get());b.setAttribute('aria-checked',String(!!get()))};b.onclick=()=>{set(!get());SAVE();decorate();paint()};paint();const w=mk('div');w.style.cssText='display:grid;gap:4px;justify-items:start';const p=mk('p','hint',hint);p.style.margin='0 0 6px';w.append(b,p);return w};
 const scp=()=>S().bgScope||(S().bgScope={}),blp=()=>S().bgBlur||(S().bgBlur={});
 b1.append(flag('Show on the sidebar','On by default. The background continues behind your chapters.',()=>scp().side!==false,v=>{scp().side=v}),
  flag('Show on the top bar','On by default. The background continues behind the books row.',()=>scp().top!==false,v=>{scp().top=v}),
  flag('Blur behind the sidebar and top bar','On by default, so the text on them stays easy to read.',()=>blp().bars!==false,v=>{blp().bars=v}),
  flag('Show behind the control panels','Also behind the window bar, search, options bar and Documentation bar, plus the page header.',()=>!!scp().panels,v=>{scp().panels=v}));
 const rg=input('range',S().blurPx==null?14:S().blurPx);rg.min=0;rg.max=40;rg.setAttribute('aria-label','Blur strength');rg.oninput=()=>{S().blurPx=+rg.value;SAVE();decorate()};b1.append(lab('Blur strength (0 turns every blur off)',rg));
 const ps=mk('div','seg'),pw=mk('div','wb-f');
 const paintPs=()=>[...ps.children].forEach(x=>{const on=x.dataset.v===(S().panelStyle||'frost');x.className='btn '+(on?'tone':'out');x.setAttribute('aria-pressed',String(on))});
 [['frost','Frosted'],['blur','Blur'],['solid','Solid'],['off','Plain']].forEach(([k,l])=>{const x=mk('button','btn out',l);x.type='button';x.dataset.v=k;x.onclick=()=>{S().panelStyle=k;SAVE();decorate();paintPs()};ps.append(x)});paintPs();
 pw.append(mk('span','','Pill style over a background'),ps,mk('span','','The window bar (it runs on into the options bar), search circle, Documentation bar, page header and board headers turn into pills. Frosted and Blur see through to the background, Solid uses your theme color like the docked island, Plain keeps the normal look.'));b1.append(pw);
 {const gl=()=>S().glass||(S().glass={}),gw=mk('div','wb-f');
  const glRow=(label,key)=>{const r=mk('div','wb-row between'),sg=mk('div','seg');r.append(mk('span','',label));
   const paint=()=>[...sg.children].forEach(x=>{const on=x.dataset.v===(gl()[key]||'off');x.className='btn '+(on?'tone':'out');x.setAttribute('aria-pressed',String(on))});
   [['off','Normal'],['frost','Frosted'],['clear','Clear']].forEach(([k,l])=>{const x=mk('button','btn out',l);x.type='button';x.dataset.v=k;x.onclick=()=>{gl()[key]=k;SAVE();decorate();paint()};sg.append(x)});paint();r.append(sg);return r};
  const am=input('range',gl().amt==null?55:gl().amt);am.min=10;am.max=90;am.setAttribute('aria-label','Frosted fill');am.oninput=()=>{gl().amt=+am.value;SAVE();decorate()};
  gw.append(mk('span','','Transparent or frosted boards, pages and chats'),glRow('Boards','b'),glRow('Pages and widgets','p'),glRow('Documentation chat pages','c'),lab('Frosted fill (lower = more see-through)',am),mk('span','','Frosted keeps a tinted, blurred glass look (it uses the blur strength above). Clear removes the fill and keeps only the border. A board with its own background picture or color keeps it.'));b1.append(gw)}
 const[d2,b2]=acc('wbalarm','Alarm sound','Break alarm and timer sound');
 const sound=soundSelect(S().breakSound,v=>{S().breakSound=v;SAVE()}),vol=input('range',(S().alarmVolume??.6)*100);vol.min=0;vol.max=100;vol.setAttribute('aria-label','Alarm volume');vol.oninput=()=>{S().alarmVolume=+vol.value/100;SAVE()};
 const r=mk('div','wb-row');r.append(B('Preview',()=>WorkbookSounds.play(S().breakSound||0),{icon:'play',cls:'sm'}),B('Stop',()=>WorkbookSounds.stop(),{icon:'stop',cls:'sm'}));b2.append(lab('Sound',sound),lab('Volume',vol),r);
 const anchor=document.querySelector('details[data-k="custom"]')||document.querySelector('details[data-k="theme"]');if(anchor)anchor.after(d1,d2);else document.querySelector('#settings-modal .acc-b')?.append(d1,d2)}

/* ---------- timer / alarm widget (demand-driven interval) ---------- */
WIDGET_DEFS.timer={title:'Timer / Alarm',w:46,h:56};if(!WIDGET_KEYS.includes('timer'))WIDGET_KEYS.push('timer');
let timerLoopId=0;
function hasActiveTimers(){return appData.pages.some(p=>p.widgetType==='timer'&&p.timer&&(p.timer.end||p.timer.alarm))}
function timerTick(){
 let any=false;const now=Date.now();
 appData.pages.forEach(p=>{
  if(p.widgetType!=='timer'||!p.timer)return;
  const s=p.timer;
  for(const k of['end','alarm']){
   if(s[k]&&s[k]<=now){delete s[k];delete s.remaining;SAVE();WorkbookSounds.play(s.sound);AlarmSound.flash(p.title+' finished');showToast(p.title+' finished')}
  }
  if(s.end||s.alarm)any=true;
 });
 document.querySelectorAll('.wb-timer').forEach(n=>n._timerPaint?.());
 if(!any&&timerLoopId){clearInterval(timerLoopId);timerLoopId=0}
}
function syncTimerLoop(){if(hasActiveTimers()){if(!timerLoopId)timerLoopId=setInterval(timerTick,500)}else if(timerLoopId){clearInterval(timerLoopId);timerLoopId=0}}
const oldWidget=renderWidgetUI;renderWidgetUI=function(ui,p){if(p.widgetType!=='timer')return oldWidget(ui,p);const s=p.timer||(p.timer={seconds:300,sound:0});ui.classList.add('wb-timer');
 const out=mk('output'),minutes=input('number',s.seconds/60),time=input('time',s.clock||'09:00');minutes.min=.05;minutes.step=.05;minutes.setAttribute('aria-label','Countdown minutes');time.setAttribute('aria-label','Alarm time');
 const paint=()=>{const ms=s.end?Math.max(0,s.end-Date.now()):s.remaining??s.seconds*1000;out.textContent=Math.floor(ms/60000)+':'+String(Math.ceil(ms/1000)%60).padStart(2,'0')};
 const r1=mk('div','wb-row');r1.append(minutes,B('Start',()=>{s.seconds=Math.max(3,+minutes.value*60||300);s.end=Date.now()+(s.remaining??s.seconds*1000);delete s.remaining;SAVE();paint();syncTimerLoop()},{icon:'play',cls:'sm pri',title:'Start countdown'}),B('',()=>{if(s.end){s.remaining=Math.max(0,s.end-Date.now());delete s.end;SAVE();paint();syncTimerLoop()}},{icon:'pause',cls:'sm',title:'Pause'}),B('',()=>{delete s.end;delete s.remaining;SAVE();paint();syncTimerLoop()},{icon:'refresh',cls:'sm',title:'Reset'}));
 const r2=mk('div','wb-row');r2.append(time,B('Set alarm',()=>{s.clock=time.value;const[h,m]=s.clock.split(':').map(Number),d=new Date();d.setHours(h,m,0,0);if(+d<=Date.now())d.setDate(d.getDate()+1);s.alarm=+d;SAVE();syncTimerLoop();showToast('Alarm set for '+d.toLocaleString())},{cls:'sm'}),B('',()=>{delete s.alarm;SAVE();syncTimerLoop();showToast('Alarm cancelled')},{icon:'x',cls:'sm',title:'Cancel alarm'}));
 const r3=mk('div','wb-row');r3.append(soundSelect(s.sound,v=>{s.sound=v;SAVE()}),B('',()=>WorkbookSounds.play(s.sound),{icon:'play',cls:'sm',title:'Preview sound'}),B('',()=>WorkbookSounds.stop(),{icon:'stop',cls:'sm',title:'Stop sound'}));
 ui.append(out,lab('Countdown (minutes)',r1),lab('Alarm time',r2),lab('Sound',r3));paint();ui._timerPaint=paint;syncTimerLoop()};
syncTimerLoop();

/* ---------- boards: minimize + background buttons ---------- */
const oldBox=buildBox;buildBox=function(c,p){migrateBoard(c);const n=oldBox(c,p),bar=n.querySelector('.cbar');n.classList.toggle('wb-collapsed',!!c.collapsed);
  if(bar){/* the pencil and the 3 dots live in the right-click menu now (Settings > Page and board menus brings them back) */
   if(!UIP.dots()){bar.querySelector(':scope>button[aria-label="Edit board"]')?.remove();bar.querySelector(':scope>.dd')?.remove()}
   bar.append(B('',()=>{collapseBoard(c,!c.collapsed);SAVE();renderPages()},{icon:c.collapsed?'max':'min',title:c.collapsed?'Expand board':'Minimize board',cls:'sm bar'}))}return n};
/* minimizing a board: everything under it moves up, and other minimized boards slide up into any free space too (not just ones directly under it) */
compactBelow=function(item){/* an item (board, page or widget) got shorter: whatever sits under it in the same area slides up into the freed space, and so do minimized items further down */
 const items=areaItems(item.containerId||'').filter(d=>d.x!==undefined&&d.y!==undefined).sort((a,b)=>a.y-b.y||a.x-b.x),placed=[],affected=new Set([item]);
 const overlapsX=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x,gap=snapOn()?SNAP_GAP:0;
 for(const d of items){
  if(d!==item&&d.y>=item.y&&(d.collapsed||placed.some(p=>affected.has(p)&&overlapsX(p,d)))){
   const floor=placed.filter(p=>overlapsX(p,d)).reduce((y,p)=>Math.max(y,p.y+p.h+gap),PAD);
   if(floor<d.y){d.y=floor;layoutDirty=true;affected.add(d)}
  }
  placed.push(d)
 }};
/* ---------- pages: minimize button, same idea as boards ---------- */
{const st=mk('style');st.dataset.wbInjected='1';st.textContent=`.card.pg-min{overflow:hidden;padding-top:0!important;padding-bottom:0!important;justify-content:center}.card.pg-min>*:not(.ch){display:none!important}.card.pg-min .ch{margin:0;min-height:0}`;document.head.append(st)}
function collapsePage(p,on){const area=()=>areaItems(p.containerId||'');
 if(on){if(!p.collapsed||!(p.expandedHeight>0))p.expandedHeight=p.h;p.collapsed=true;p.h=COLL_PAGE_PX/GRID;try{compactBelow(p)}catch(_){}}
 else{p.collapsed=false;p.h=p.expandedHeight||p.h;delete p.expandedHeight;try{settle(area(),p)}catch(_){}}
 layoutDirty=true}
const oldCard=buildCard;buildCard=function(p){const n=oldCard(p);if(!n||p.isWidget&&p.widgetType==='image')return n;
 n.classList.toggle('pg-min',!!p.collapsed);
 const h=n.querySelector('.ch')||n,tgt=n.querySelector('.ca')||h;
 const b=B('',()=>{collapsePage(p,!p.collapsed);SAVE();renderPages()},{icon:p.collapsed?'max':'min',title:p.collapsed?'Expand page':'Minimize page',cls:'sm bar'});
 b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('dblclick',e=>e.stopPropagation());
 tgt.append(b);return n};
/* the board's background is edited inside the Edit board window, next to its name and colour */
const BGM={v:null,host:null};
{const cmod=$('container-modal');if(cmod){const lb=[...cmod.querySelectorAll('label')].find(l=>l.textContent.trim()==='Background color');if(lb)lb.textContent='Board color';
 BGM.host=mk('div','wb-cbg');BGM.host.dataset.wbInjected='1';const pv=$('cprev');if(pv&&pv.parentElement)pv.parentElement.before(BGM.host);else cmod.querySelector('.mb')?.append(BGM.host)}}
const oldOpenCM=openContainerModal;
openContainerModal=function(c){oldOpenCM(c);if(c)migrateBoard(c);BGM.v=Object.assign({},DEF,norm(c&&c.wbg?jc(c.wbg):null)||{});
 if(BGM.host)BGM.host.replaceChildren(mk('label','','Background'),mk('p','hint','A pattern, gradient or picture behind this board. Leave it on None for the normal board color.'),bgEditor(BGM.v,900))};
saveContainer=function(){const id=$('container-id-input').value,name=$('container-name-input').value.trim()||'Untitled board',w=BGM.v&&BGM.v.type!=='none'?jc(BGM.v):null;if(w&&w.type!=='image')delete w.image;let nid=id;
 if(id){const c=appData.containers.find(k=>k.id===id);if(c){Object.assign(c,{name,border:cm.border,bg:cm.bg});if(w)c.wbg=w;else delete c.wbg}}
 else{nid='k_'+rid();const c={id:nid,chapterId:appData.activeChapterId,name,w:DEF_BW,h:DEF_BH,border:cm.border,bg:cm.bg};if(w)c.wbg=w;appData.containers.push(c)}
 persistLocal();closeModal('container-modal');renderPages();if(!id)revealNode(nid)};

/* ---------- docked island pill ---------- */
const root=$('isl-root'),dock=mk('span');dock.id='island-dock';dock.dataset.wbInjected='1';dock.textContent='Dock island';dock.title='Click here, or drag the island here, to dock it. Double-click the pill to undock';$('edit-toggle').before(dock);
function dockPaint(){const narrow=window.innerWidth<720;const on=!!S().islandDock&&!narrow;dock.hidden=narrow;root.classList.toggle('wb-docked',on);dock.classList.toggle('taken',on);if(on){const w=Math.min(208,Math.max(150,Math.round(window.innerWidth*0.22)));dock.style.width=w+'px';dock.textContent='';const r=dock.getBoundingClientRect();root.style.setProperty('--dock-x',r.left+'px');root.style.setProperty('--dock-y',r.top+(r.height-34)/2+'px')}else{dock.style.width='';dock.textContent='Dock island'}}
let drag=null;const near=(e,pad)=>{const r=dock.getBoundingClientRect();return e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad};
root.addEventListener('pointerdown',e=>{if(!S().islandDock&&e.target.closest('#isl-pill'))drag={x:e.clientX,y:e.clientY,moved:false}},true);
document.addEventListener('pointermove',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true;dock.classList.toggle('hot',drag.moved&&near(e,28))},true);
document.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;dock.classList.remove('hot');if(d.moved&&near(e,28)){S().islandDock=true;SAVE();setTimeout(dockPaint,30)}},true);
root.addEventListener('dblclick',e=>{if(S().islandDock&&e.target.closest('#isl-pill')){S().islandDock=false;SAVE();dockPaint()}});dock.ondblclick=()=>{S().islandDock=false;SAVE();dockPaint()};dock.onclick=()=>{if(!S().islandDock){S().islandDock=true;SAVE();setTimeout(dockPaint,30)}};
addEventListener('resize',dockPaint);if(window.ResizeObserver)new ResizeObserver(dockPaint).observe(document.querySelector('header'));$('edit-toggle').addEventListener('click',()=>setTimeout(dockPaint,60));setTimeout(dockPaint,300);
if(!$('top-save-btn')){const sv=mk('button','ib');sv.type='button';sv.id='top-save-btn';sv.dataset.wbInjected='1';sv.title='Save userdata (Ctrl+S)';sv.setAttribute('aria-label','Save userdata');sv.innerHTML=ic.save;sv.onclick=()=>($('fs-save')||$('bk-save'))?.click();$('edit-toggle').after(sv)}
/* minimized items always follow the current minimized size, so items minimized before the size was changed no longer keep the old height */
function syncCollapsed(){let ch=false;const cid=appData.activeChapterId,fix=(d,px)=>{const h=px/GRID;if(Math.abs((d.h||0)-h)>1e-6){d.h=h;ch=true;return true}return false};
 const moved=[];
 appData.pages.forEach(p=>{if(p.collapsed){if(!(p.expandedHeight>0))p.expandedHeight=p.h;if(fix(p,COLL_PAGE_PX)&&p.chapterId===cid&&p.x!==undefined)moved.push(p)}});
 (appData.containers||[]).forEach(c=>{if(c.collapsed){if(!(c.expandedHeight>0))c.expandedHeight=c.h;if(fix(c,COLL_BOARD_PX)&&c.chapterId===cid&&c.x!==undefined)moved.push(c)}});
 moved.sort((a,b)=>a.y-b.y).forEach(d=>{try{compactBelow(d)}catch(_){}});
 if(ch){layoutDirty=true;persistLocal()}}

/* ---------- cell looks: fills, fonts, borders, row heights and column widths, read from the xlsx XML ---------- */
let wc0=0,wc1=0;const STY=new Map(),xfSt=mk('style');xfSt.dataset.wbInjected='1';const HEX6=/^[0-9A-F]{6}$/,okHex=h=>(typeof h==='string'&&HEX6.test(h)?h:null);const IXP='000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333 000000 FFFFFF'.split(' ');
const at=q=>{const o={};(q||'').replace(/([\w:]+)="([^"]*)"/g,(_,k,v)=>{o[k]=v});return o},hx2=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0'),cidx=L=>{let n=0;for(let i=0;i<L.length;i++)n=n*26+L.charCodeAt(i)-64;return n-1};
const xLum=h=>.299*parseInt(h.slice(0,2),16)+.587*parseInt(h.slice(2,4),16)+.114*parseInt(h.slice(4,6),16),mixc=(a,b,k)=>[0,2,4].map(i=>hx2(parseInt(a.substr(i,2),16)*k+parseInt(b.substr(i,2),16)*(1-k))).join('');
function tint(h,t){let r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let H=0,S=0,L=(mx+mn)/2;if(d){S=L>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H/=6}
 L=t<0?L*(1+t):L*(1-t)+t;const f=(p,q,x)=>{if(x<0)x+=1;if(x>1)x-=1;return x<1/6?p+(q-p)*6*x:x<.5?q:x<2/3?p+(q-p)*(2/3-x)*6:p};let R,G,Bl;if(!S){R=G=Bl=L}else{const q=L<.5?L*(1+S):L+S-L*S,p=2*L-q;R=f(p,q,H+1/3);G=f(p,q,H);Bl=f(p,q,H-1/3)}return hx2(R*255)+hx2(G*255)+hx2(Bl*255)}
function parseSheet(xml,xfs){const o={dr:20,dc:64,ci:[],rows:new Map(),cx:new Map(),cs:[],grid:true};let m=xml.match(/<sheetFormatPr\b([^>]*)\/?>/);if(m){const a=at(m[1]);if(+a.defaultRowHeight)o.dr=+a.defaultRowHeight*4/3;if(+a.defaultColWidth)o.dc=+a.defaultColWidth*7}
 if(/<sheetView\b[^>]*showGridLines="(0|false)"/.test(xml))o.grid=false;
 const cl=(xml.match(/<cols>[\s\S]*?<\/cols>/)||[''])[0],RC=/<col\b([^>]*?)\/?>/g;while(m=RC.exec(cl)){const a=at(m[1]),lo=(+a.min||1)-1,hi=Math.min((+a.max||lo+1)-1,600),hid=a.hidden==='1'||a.hidden==='true',w=a.width!=null?+a.width:null,sx=a.style?+a.style:0;for(let c=lo;c<=hi;c++){o.ci[c]={w,hid};if(sx)o.cs[c]=sx}}
 let any=o.cs.length>0;const RR=/<row\b([^>]*)>/g;while(m=RR.exec(xml)){const a=at(m[1]),r=(+a.r||0)-1;if(r<0)continue;const q={};let u=false;if(a.ht!=null){q.h=+a.ht*4/3;u=true}if(a.hidden==='1'||a.hidden==='true'){q.hid=true;u=true}if((a.customFormat==='1'||a.customFormat==='true')&&+a.s){q.xf=+a.s;u=true;any=true}if(u)o.rows.set(r,q)}
 const R=/<c r="([A-Z]+)(\d+)"([^>]*)>/g;while(m=R.exec(xml)){const k=m[3].indexOf(' s="'),sx=k<0?0:parseInt(m[3].slice(k+4),10);if(sx?((xfs[sx]&&(xfs[sx].c||xfs[sx].w))||any):any)o.cx.set((m[2]-1)*16384+cidx(m[1]),sx)}
 return o}
function parseStyles(book){const F=book.files;if(!F)return null;const get=p=>{const f=F[p]||F['/'+p];if(!f)return'';const c=f.content;return typeof c==='string'?c:new TextDecoder().decode(c)},un=q=>q.replace(/&(amp|lt|gt|quot|apos);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[k]));
 const cs=(get('xl/theme/theme1.xml').match(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/)||[''])[0];
 const th=['lt1','dk1','lt2','dk2','accent1','accent2','accent3','accent4','accent5','accent6','hlink','folHlink'].map(n=>{const m=cs.match(new RegExp('<a:'+n+'>\\s*<a:(?:srgbClr val|sysClr[^>]*?lastClr)="([0-9A-Fa-f]{6})"'));return m?m[1].toUpperCase():null});if(!th[0])th[0]='FFFFFF';if(!th[1])th[1]='000000';
 const sx=xNorm(get('xl/styles.xml')),pal=IXP.slice(),ic=sx.match(/<indexedColors>([\s\S]*?)<\/indexedColors>/);if(ic){let i=0;ic[1].replace(/<rgbColor rgb="([0-9A-Fa-f]{8})"/g,(_,v)=>{pal[i++]=v.slice(2).toUpperCase()})}
 const sec=t=>{const m=sx.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+t+'>'));return m?m[1]:''};
 const C=q=>{const a=at(q);if(a.indexed==='64'||a.auto)return null;let h=null;if(a.rgb)h=a.rgb.slice(-6);else if(a.theme!=null)h=th[+a.theme];else if(a.indexed!=null)h=pal[+a.indexed];if(!h)return null;h=okHex(h.toUpperCase());if(!h)return null;return a.tint?tint(h,+a.tint):h};
 const fl=(b,t)=>{const m=b.match(new RegExp('<'+t+'(\\s[^>]*)?/>'));return !!m&&!/val="(0|false)"/.test(m[1]||'')};
 const fonts=[],fills=[],bds=[];
 sec('fonts').replace(/<font\b[^>]*?(?:\/>|>([\s\S]*?)<\/font>)/g,(_,b)=>{b=b||'';const cm=b.match(/<color\b([^>]*)\/>/),sz=b.match(/<sz val="([\d.]+)"/),u=b.match(/<u(\s[^>]*)?\/>/);fonts.push({b:fl(b,'b'),i:fl(b,'i'),s:fl(b,'strike'),u:!!u&&!/val="none"/.test(u[1]||''),sz:sz?+sz[1]:11,c:cm?C(cm[1]):null});return ''});
 sec('fills').replace(/<fill>([\s\S]*?)<\/fill>/g,(_,b)=>{const p=b.match(/<patternFill\b([^>]*?)\/?>/),fg=b.match(/<fgColor\b([^>]*)\/>/),bg=b.match(/<bgColor\b([^>]*)\/>/);fills.push({pt:p?at(p[1]).patternType:'',fg:fg?C(fg[1]):null,bg:bg?C(bg[1]):null});return ''});
 sec('borders').replace(/<border\b[^>]*?(?:\/>|>([\s\S]*?)<\/border>)/g,(_,b)=>{const o={};(b||'').replace(/<(left|right|top|bottom|start|end)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g,(__,sd,a,inner)=>{const st=at(a).style;if(!st)return '';const cm=(inner||'').match(/<color\b([^>]*)\/>/);o[sd==='start'?'left':sd==='end'?'right':sd]={s:st,c:cm?C(cm[1]):null};return ''});bds.push(o);return ''});
 const bw=q=>/^(medium|mediumDash|mediumDashed|mediumDashDot|mediumDashDotDot|slantDashDot)$/.test(q)?2:q==='thick'||q==='double'?3:1,bst=q=>q==='double'?'double':/dash/i.test(q)?'dashed':/dot|hair/i.test(q)?'dotted':'solid';
 const xfs=[],out=[],base=(fonts[0]&&fonts[0].sz)||11;let styled=false;
 sec('cellXfs').replace(/<xf\b([^>]*?)(?:\/>|>([\s\S]*?)<\/xf>)/g,(_,a,b)=>{a=at(a);const i=xfs.length,f=fonts[+a.fontId||0]||{},fi=fills[+a.fillId||0]||{},bd=bds[+a.borderId||0]||{},al=at(((b||'').match(/<alignment\b([^>]*)\/?>/)||[])[1]);
  let bg=null;if(fi.pt==='solid')bg=fi.fg||fi.bg||'000000';else if(fi.pt&&fi.pt!=='none'&&fi.pt!=='gray125'&&(fi.fg||fi.bg))bg=fi.fg&&fi.bg?mixc(fi.fg,fi.bg,/dark/.test(fi.pt)?.75:fi.pt==='mediumGray'?.5:.3):(fi.fg||fi.bg);
  let c='';if(bg)c+='background:#'+bg+';';const tc=f.c&&f.c!==th[1]?f.c:null;if(tc)c+='color:#'+tc+';';else if(bg)c+='color:'+(xLum(bg)<140?'#fff':'#000')+';';
  if(f.b)c+='font-weight:700;';if(f.i)c+='font-style:italic;';if(f.u||f.s)c+='text-decoration:'+(f.u?'underline':'')+(f.u&&f.s?' ':'')+(f.s?'line-through':'')+';';
  if(f.sz&&Math.abs(f.sz-base)>.4)c+='font-size:calc(var(--z,1)*'+(f.sz*13/base).toFixed(1)+'px);';
  const h=al.horizontal;if(h)c+='text-align:'+(h==='center'||h==='centerContinuous'?'center':h==='right'?'right':h==='justify'?'justify':'left')+';';const v=al.vertical;if(v)c+='vertical-align:'+(v==='top'?'top':v==='bottom'?'bottom':'middle')+';';
  const shd=[];for(const sd of ['right','bottom','left','top']){const d=bd[sd];if(!d)continue;const w=bw(d.s),col=d.c&&d.c!=='000000'?'#'+d.c:'var(--txt)';if(sd==='right'||sd==='bottom')c+='border-'+sd+':'+w+'px '+bst(d.s)+' '+col+';';else shd.push(sd==='left'?'inset '+w+'px 0 0 '+col:'inset 0 '+w+'px 0 '+col)}
  if(shd.length)c+='box-shadow:'+shd.join(',')+';';if(bg){if(!bd.right)c+='border-right-color:#'+bg+';';if(!bd.bottom)c+='border-bottom-color:#'+bg+';'}
  xfs.push({c,w:al.wrapText==='1'||al.wrapText==='true'});if(c){out.push('.wbx-grid td.x'+i+'{'+c+'}');if(i)styled=true}return ''});
 const paths={},tg={};xNorm(get('xl/_rels/workbook.xml.rels')).replace(/<Relationship\b([^>]*?)\/?>/g,(_,a)=>{a=at(a);tg[a.Id]=a.Target;return ''});
 xNorm(get('xl/workbook.xml')).replace(/<sheet\b([^>]*?)\/?>/g,(_,a)=>{a=at(a);const t=tg[a['r:id']];if(t)paths[un(a.name)]=t[0]==='/'?t.slice(1):'xl/'+t;return ''});
 const sh={};for(const nm in paths){let xml=get(paths[nm]);if(xml&&!/<c r="/.test(xml))xml=xNorm(xml);if(xml)sh[nm]=parseSheet(xml,xfs)}
 return{css:out.join('\n'),w:xfs.map(q=>q.w),sh,styled,th}}
const xfAt=(sm,r,c)=>{const v=sm.cx.get(r*16384+c);if(v!==undefined)return v;const ro=sm.rows.get(r);return ro&&ro.xf?ro.xf:sm.cs[c]||0};
const keepLooks=async x=>{const s=STY.get(x.id);return !(s&&s.styled)||await askConfirm('Saving from here rewrites the workbook without its colors, fonts and borders (values, formulas, widths and heights are kept). Save anyway?','Save anyway')};

let selHead='',keepSel=false;
const xNorm=q=>q.replace(/<(\/?)[A-Za-z][\w.-]*:(?=[A-Za-z])/g,'<$1').replace(/(\s[\w:]+)='([^']*)'/g,'$1="$2"');
const sjf=(c,th)=>{const s=c&&c.s;if(!s||s.patternType!=='solid')return null;const g=s.fgColor;if(!g)return null;let h=g.rgb?String(g.rgb).slice(-6).toUpperCase():(g.theme!=null&&th&&th[+g.theme]?th[+g.theme]:null);h=okHex(h);if(!h)return null;return g.tint&&!g.rgb?tint(h,+g.tint):h};
function cellOv(k,r,c,cell,xf){const F=G.ov.f,A=G.ov.a;let fk=G.ovn?(F[k]||F['R'+r]||F['C'+c]):null;if(!fk&&!xf)fk=sjf(cell,G.th);let s=fk?'background:#'+fk+';color:'+(xLum(fk)<140?'#fff':'#000')+';border-color:#'+fk+';':'';cellOv.w=null;
 if(G.ova){const a=A[k],b=A['R'+r],d=A['C'+c];if(a||b||d){const h=(a&&a.h)||(b&&b.h)||(d&&d.h),v=(a&&a.v)||(b&&b.v)||(d&&d.v),w=[a,b,d].find(q=>q&&q.w!=null);if(h)s+='text-align:'+h+';';if(v)s+='vertical-align:'+v+';';if(w)cellOv.w=w.w}}return s}
function applyAlign(kind,val){const x=cur(),o=ovr(x),k=selKey||selHead;if(!k){showToast('Click a cell, a row number or a column letter first.');return}const a=Object.assign({},o.a[k]);if(val==='x')delete a[kind];else a[kind]=kind==='w'?val==='on':val;if(Object.keys(a).length)o.a[k]=a;else delete o.a[k];G.ova=Object.keys(o.a).length;SAVE();draw(true)}

const ovr=x=>{const a=x.ov||(x.ov={});const o=a[x.sheet]||(a[x.sheet]={});o.cw=o.cw||{};o.rh=o.rh||{};o.f=o.f||{};o.a=o.a||{};return o};
function repaint(){const sy=sc.scrollTop,sx=sc.scrollLeft;keepSel=true;paintSheet();keepSel=false;sc.scrollTop=sy;sc.scrollLeft=sx;draw(true);requestAnimationFrame(syncBars)}
function pickHead(k){selHead=k;selKey='';sc.querySelector('td.sel')?.classList.remove('sel');sc.querySelectorAll('th.sel').forEach(n=>n.classList.remove('sel'));if(k[0]==='C')sc.querySelector('thead th[data-c="'+k.slice(1)+'"]')?.classList.add('sel');else draw(true)}
function applyFill(hex){const x=cur(),o=ovr(x),k=selKey||selHead;if(!k){showToast('Click a cell, a row number or a column letter first.');return}if(hex)o.f[k]=hex;else delete o.f[k];G.ovn=Object.keys(o.f).length;SAVE();draw(true);paintEditTools()}
async function resetSheetLayout(){const x=cur();if(!x)return;if(!await askConfirm('Reset every width, height, alignment and color you changed on this sheet back to the Excel file?','Reset'))return;if(x.ov)delete x.ov[x.sheet];SAVE();repaint();paintEditTools()}
const FILL_PAL=['FFF59D','C8E6C9','BBDEFB','F8BBD0','FFE0B2','E1BEE7','E0E0E0','37474F'];
function paintEditTools(){
 const x=cur(),o=x?ovr(x):null,k=selKey||selHead;
 if(editGrp)editGrp.hidden=!editing;
 if(saveBtn)saveBtn.hidden=!(editing||(x&&x.dirty));
 if(fillBtn){
  const curF=(o&&k&&o.f[k])||'';
  fillBtn.classList.toggle('has',!!curF);
  const dot=fillBtn.querySelector('i');
  if(dot)dot.style.background=curF?'#'+curF:'';
 }
}
function openFormatPopover(kind,btn,e){
 e.stopPropagation();
 const wasOpen=$('menu-wbx-cell')?.classList.contains('show')&&$('menu-wbx-cell')._trigger===btn;
 closeMenus();
 if(wasOpen)return;
 let m=$('menu-wbx-cell');
 if(!m){
  m=mk('div','menu wbx-pop');m.id='menu-wbx-cell';m.dataset.wbInjected='1';m.setAttribute('role','menu');
  m.addEventListener('click',ev=>ev.stopPropagation());
  document.body.append(m);
 }
 m._trigger=btn;
 const build=()=>{
  m.replaceChildren();
  const x=cur(),o=x?ovr(x):null,k=selKey||selHead;
  const curA=(o&&k&&o.a[k])||{},curF=(o&&k&&o.f[k])||'';
  const targetLabel=k?(k[0]==='C'?'Column '+XLSX.utils.encode_col(+k.slice(1)):k[0]==='R'?'Row '+(+k.slice(1)+1):'Cell '+XLSX.utils.encode_cell({r:+k.split(':')[0],c:+k.split(':')[1]})):'Select a cell first';
  m.append(mk('div','menu-label',targetLabel));
  if(kind==='align'){
   const bH=mk('div','wbx-ctx-btns');bH.style.padding='4px 6px';
   [['left','alL','Align left'],['center','alC','Align center'],['right','alR','Align right'],['justify','alJ','Justify'],['x','x','Reset alignment']].forEach(([v,icon,tt])=>{
    const b=mk('button','wbx-cbtn'+(v!=='x'&&curA.h===v?' on':''));b.type='button';b.title=tt;b.setAttribute('aria-label',tt);b.innerHTML=ic[icon];
    b.onclick=()=>{applyAlign('h',v);build()};bH.append(b);
   });
   m.append(bH);
  }else if(kind==='vert'){
   const bV=mk('div','wbx-ctx-btns');bV.style.padding='4px 6px';
   [['top','vtT','Align top'],['middle','vtM','Align middle'],['bottom','vtB','Align bottom'],['x','x','Reset vertical align']].forEach(([v,icon,tt])=>{
    const b=mk('button','wbx-cbtn'+(v!=='x'&&curA.v===v?' on':''));b.type='button';b.title=tt;b.setAttribute('aria-label',tt);b.innerHTML=ic[icon];
    b.onclick=()=>{applyAlign('v',v);build()};bV.append(b);
   });
   m.append(bV);
  }else if(kind==='wrap'){
   const bW=mk('div','wbx-ctx-btns');bW.style.padding='4px 6px';
   [['on','Wrap',curA.w===true],['off','Clip',curA.w===false],['x','Auto',curA.w==null]].forEach(([v,lbl,active])=>{
    const b=mk('button','wbx-cpill'+(active?' on':''),lbl);b.type='button';b.onclick=()=>{applyAlign('w',v);build()};bW.append(b);
   });
   m.append(bW);
  }else if(kind==='fill'){
   const sw=mk('div','wbx-swatches');sw.style.maxWidth='236px';
   FILL_PAL.forEach(hex=>{
    const b=mk('button','wbx-sw'+(curF===hex?' on':''));b.type='button';b.style.background='#'+hex;b.title='Fill #'+hex;b.setAttribute('aria-label','Fill color #'+hex);
    b.onclick=()=>{applyFill(hex);build()};sw.append(b);
   });
   const cust=mk('label','wbx-sw custom');cust.title='Custom fill color';
   const ci=mk('input');ci.type='color';ci.value=curF?'#'+curF.toLowerCase():'#fff59d';ci.setAttribute('aria-label','Custom fill color');
   let ft=0;ci.oninput=()=>{cancelAnimationFrame(ft);ft=requestAnimationFrame(()=>applyFill(ci.value.slice(1).toUpperCase()))};
   cust.append(ci);sw.append(cust);
   const clr=mk('button','wbx-sw clear','\u2715');clr.type='button';clr.title='Clear fill';clr.setAttribute('aria-label','Clear fill');
   clr.onclick=()=>{applyFill(null);build()};sw.append(clr);
   m.append(sw);
  }
 };
 build();
 m.classList.add('show');
 btn.setAttribute('aria-expanded','true');
 const r=btn.getBoundingClientRect();
 placeMenu(m,r.left,r.bottom+6);
}
function wireHead(){const x=cur();sc.querySelector('thead').onclick=e=>{const t=e.target.closest('th[data-c]');if(!t||e.target.closest('.rzh'))return;pickHead('C'+t.dataset.c);paintEditTools()};
 sc.querySelector('thead').oncontextmenu=e=>{const t=e.target.closest('th[data-c]');if(!t||e.target.closest('.rzh'))return;e.preventDefault();e.stopPropagation();pickHead('C'+t.dataset.c);paintEditTools()};
 if(sc._rz)return;sc._rz=1;
 sc.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.rzh,.rzv');if(!h||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();const x=cur(),z=zoomOf(x),v=h.classList.contains('rzv'),id=+h.parentNode.dataset[v?'r':'c'],o=ovr(x),start=v?G.rh[G.rp.get(id)]:G.cols[G.cp.get(id)].w,c0=v?e.clientY:e.clientX;let now=start;h.setPointerCapture(e.pointerId);
  const mv=ev=>{now=Math.max(v?4:8,Math.round(start+((v?ev.clientY:ev.clientX)-c0)/z));if(v){const tr=h.closest('tr');tr.style.height='calc(var(--z,1)*'+now+'px)';tr.style.setProperty('--rh',now+'px')}else{sc.querySelector('colgroup').children[G.cp.get(id)+1].style.width='calc(var(--z,1)*'+now+'px)';sc.querySelector('table').style.width='calc(var(--z,1)*'+(HEAD+G.sum+now-start)+'px)'}};
  const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);if(now!==start){(v?o.rh:o.cw)[id]=now;SAVE();repaint()}};h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)},true);
 sc.addEventListener('dblclick',e=>{const h=e.target.closest&&e.target.closest('.rzh,.rzv');if(!h)return;const v=h.classList.contains('rzv'),o=ovr(cur());delete (v?o.rh:o.cw)[+h.parentNode.dataset[v?'r':'c']];SAVE();repaint()})}
/* ---------- Excel viewer ---------- */
const files=()=>appData.excelFiles||(appData.excelFiles=[]),books=new Map(),idx=new Map();files().forEach(x=>{delete x.book});
const db=()=>new Promise((ok,no)=>{const q=indexedDB.open('workbook-linked-files',1);q.onupgradeneeded=()=>q.result.createObjectStore('files');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
async function kv(key,val,del){const d=await db();return new Promise((ok,no)=>{const w=del||val!==undefined,t=d.transaction('files',w?'readwrite':'readonly'),s=t.objectStore('files'),r=del?s.delete(key):val!==undefined?s.put(val,key):s.get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);t.oncomplete=()=>d.close()})}
(async()=>{for(const x of files()){try{const ix=await kv('idx:'+x.id);if(ix)idx.set(x.id,ix)}catch(_){}}})();
const panel=mk('section','wbx');panel.dataset.wbInjected='1';panel.hidden=true;$('ws').parentElement.append(panel);
let selected='',visible=false,editing=false,hand=false,query='',all=false,matches=[],mi=-1,pending=null,sc=null,G=null,w0=-1,w1=-1,selKey='',curKey='',matchSet=new Set(),stat=null,cnt=null,zl=null,tabsEl=null,reidx=0,panBtn=null,editBtn=null,saveBtn=null,editGrp=null,fillBtn=null,filesBtn=null,tFilesBtn=null,tSaveBtn=null,activeView=null;
let hideTxt=()=>{},txtOn=false;const cur=()=>files().find(x=>x.id===selected),zoomOf=x=>(x.zoom||100)/100,ROW=24,HEAD=48,HH=24;
const tab=mk('span','pt');tab.id='pt-excel';tab.dataset.wbInjected='1';tab.textContent='Excel';tab.setAttribute('role','button');tab.tabIndex=0;tab.title='Your linked Excel files';tab.onclick=()=>open();tab.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};{const xs=mk('span','pt-sep');xs.dataset.wbInjected='1';xs.setAttribute('aria-hidden','true');$('pt-docs').after(xs,tab)}
function syncCellView(){
 if(!activeView)return;
 const x=cur(),show=visible&&!!x&&activeView.xlId===x.id&&activeView.sheet===x.sheet&&document.documentElement.classList.contains('unlocked');
 activeView.pop.hidden=!show;
 if(show){
  if(!selKey&&!selHead){selKey=activeView.r+':'+activeView.c;draw(true);paintEditTools()}
  activeView.syncMode();
  const r=activeView.pop.getBoundingClientRect();
  if(r.width&&r.height){
   const nx=Math.max(8,Math.min(r.left,innerWidth-r.width-8)),ny=Math.max(8,Math.min(r.top,innerHeight-r.height-8));
   if(nx!==r.left)activeView.pop.style.left=nx+'px';
   if(ny!==r.top)activeView.pop.style.top=ny+'px';
  }
 }
}
function closeCellView(){if(activeView){activeView.pop.remove();activeView=null}}
window.addEventListener('app-locked',()=>{if(activeView)activeView.pop.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activeView&&!activeView.pop.hidden&&!document.querySelector('.ov.open,.menu.show')){e.preventDefault();e.stopPropagation();closeCellView()}});
function hide(){visible=false;panel.hidden=true;tab.classList.remove('on');syncCellView();hideTxt();syncBars()}
const origRenderPages=renderPages;
renderPages=function(){hide();syncCollapsed();origRenderPages();decorate();dockPaint();syncTimerLoop()};
['pt-ws','pt-tools','pt-docs'].forEach(id=>{$(id)?.addEventListener('click',()=>{if(visible||txtOn){renderPages();renderHero()}},true);$(id)?.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&(visible||txtOn)){renderPages();renderHero()}},true)});
function buildIndex(book){const out=[];for(const s of book.SheetNames){const ws=book.Sheets[s];for(const a in ws){if(a[0]==='!')continue;const c=ws[a],t=String(c.w??c.v??'');if(t){out.push([s,a,t]);if(out.length>250000)return out}}}return out}
function reindex(x){const book=books.get(x.id);if(!book)return;const ix=buildIndex(book);idx.set(x.id,ix);kv('idx:'+x.id,ix).catch(()=>{})}
async function load(file,h,x){const book=XLSX.read(await file.arrayBuffer(),{type:'array',cellStyles:true,cellFormula:true,bookFiles:true});x=x||{id:'xl-'+Date.now().toString(36)};Object.assign(x,{name:file.name,modified:file.lastModified,size:file.size,dirty:false,conflict:false,sheets:book.SheetNames.slice()});if(!book.SheetNames.includes(x.sheet))x.sheet=book.SheetNames[0];if(!x.zoom)x.zoom=100;books.set(x.id,book);try{const ps=parseStyles(book);if(ps)STY.set(x.id,ps);else STY.delete(x.id)}catch(e){STY.delete(x.id)}delete book.files;delete book.keys;setTimeout(()=>reindex(x),700);if(!files().includes(x))files().push(x);if(h)await kv(x.id,h);SAVE();return x}
async function ensure(x,gesture){if(!x)return false;if(books.has(x.id))return true;if(x.book){books.set(x.id,x.book);if(!x.sheets)x.sheets=x.book.SheetNames.slice();if(!x.sheet)x.sheet=x.sheets[0];reindex(x);delete x.book;return true}try{const h=await kv(x.id);if(!h)return false;let p=await h.queryPermission({mode:'read'});if(p!=='granted'&&gesture)p=await h.requestPermission({mode:'read'});if(p!=='granted')return false;await load(await h.getFile(),h,x);return true}catch(_){return false}}
const XT={description:'Excel workbook',accept:{'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx']}};
async function choose(x){try{if(window.showOpenFilePicker){const hs=await showOpenFilePicker({types:[XT],multiple:!x});let y;for(const h of hs){if(!x){const dup=await sameFile(files(),h);if(dup){y=dup;continue}}y=await load(await h.getFile(),h,x)}if(y){selected=y.id;skeleton()}}else{const n=mk('input');n.type='file';n.accept='.xlsx';n.multiple=!x;n.onchange=async()=>{try{let y;for(const f of n.files)y=await load(f,null,x);if(y){selected=y.id;skeleton()}}catch(e){showToast('Could not open Excel: '+e.message)}};n.click()}}catch(e){if(e.name!=='AbortError')showToast('Could not link Excel: '+e.message)}}
const dlBlob=(bytes,name)=>{const a=mk('a');a.href=URL.createObjectURL(new Blob([bytes]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
async function save(x){try{if(!await keepLooks(x))return;let h=await kv(x.id).catch(()=>null);if(h&&await h.queryPermission({mode:'readwrite'})!=='granted'&&await h.requestPermission({mode:'readwrite'})!=='granted')throw Error('File permission is needed');
 if(h){const f=await h.getFile();if(f.lastModified!==x.modified||f.size!==x.size){x.conflict=true;status();showToast('The file changed outside the app. Reload it or save a copy.');return}}
 const bytes=XLSX.write(books.get(x.id),{type:'array',bookType:'xlsx',cellStyles:true});
 if(!h&&window.showSaveFilePicker){h=await showSaveFilePicker({suggestedName:x.name,types:[XT]});await kv(x.id,h)}
 if(h){const w=await h.createWritable();await w.write(bytes);await w.close();const f=await h.getFile();x.modified=f.lastModified;x.size=f.size}else dlBlob(bytes,x.name);
 x.dirty=false;SAVE();status();skeletonChips();showToast('Workbook saved')}catch(e){if(e.name!=='AbortError')showToast('Excel save failed: '+e.message)}}
async function reload(x,gesture){try{const h=await kv(x.id);if(!h)return choose(x);if(await h.requestPermission({mode:'read'})!=='granted')return;const sy=sc?.scrollTop||0,sx=sc?.scrollLeft||0;await load(await h.getFile(),h,x);skeleton();if(sc){sc.scrollTop=sy;sc.scrollLeft=sx}}catch(_){showToast('Reconnect the Excel file.');choose(x)}}
function status(){if(!stat)return;const x=cur();if(saveBtn){saveBtn.classList.toggle('dirty',!!(x&&x.dirty));saveBtn.hidden=!(editing||(x&&x.dirty))}stat.className='wbx-status'+(x?.conflict?' warn':'');stat.textContent=!x?'':x.conflict?'The file changed outside the app. Reload discards your edits here; Save a copy keeps them.':x.dirty?'Unsaved edits. Formulas recalculate when the file is opened in Excel.':editing?'Editing: double-click or press Enter to edit; right-click any cell to view or edit full text.':'Read-only. Double-click a cell to copy; right-click any cell to view full text.'}
function setExcelPan(on){hand=!!on;if(panBtn){panBtn.classList.toggle('on',hand);panBtn.setAttribute('aria-pressed',String(hand))}if(sc)sc.classList.toggle('hand',hand)}
function setExcelEdit(on){editing=!!on;if(!editing&&hand)setExcelPan(false);if(!editing)closeMenus();if(editBtn){editBtn.classList.toggle('on',editing);editBtn.setAttribute('aria-pressed',String(editing));const tt=editing?'Finish editing (currently in edit mode)':'Edit cells & formatting';editBtn.title=tt;editBtn.setAttribute('aria-label',tt)}if(G&&sc){const sy=sc.scrollTop,sx=sc.scrollLeft;keepSel=true;paintSheet();keepSel=false;sc.scrollTop=sy;sc.scrollLeft=sx;draw(true)}paintEditTools();if(activeView)activeView.syncMode();status()}
async function sameFile(list,h){for(const f of list){try{const o=await kv(f.id);if(o&&o.isSameEntry&&await o.isSameEntry(h))return f}catch(_){}}return null}
/* a small right-click menu for the Excel and TXT file chips */
function fileMenu(e,items,trigger){e.preventDefault();e.stopPropagation();const wasOpen=trigger&&$('menu-wbx')?.classList.contains('show')&&$('menu-wbx')._trigger===trigger;closeMenus();if(wasOpen)return;let m=$('menu-wbx');if(!m){m=mk('div','menu');m.id='menu-wbx';m.dataset.wbInjected='1';m.setAttribute('role','menu');document.body.append(m)}m._trigger=trigger||null;m.replaceChildren();items.forEach(([label,fn,danger])=>{const b=mk('button','mi'+(danger?' del':''),label);b.type='button';b.setAttribute('role','menuitem');b.onclick=()=>{closeMenus();fn()};m.append(b)});m.classList.add('show');if(trigger)trigger.setAttribute('aria-expanded','true');placeMenu(m,e.clientX,e.clientY)}
async function removeFile(x){if(!await askConfirm('Remove '+x.name+' from this list? The file on disk is not touched.','Remove'))return;if(activeView&&activeView.xlId===x.id)closeCellView();files().splice(files().indexOf(x),1);books.delete(x.id);STY.delete(x.id);idx.delete(x.id);kv(x.id,undefined,true).catch(()=>{});kv('idx:'+x.id,undefined,true).catch(()=>{});selected=files()[0]?.id||'';SAVE();skeleton()}
function skeletonChips(){
 if(!filesBtn)return;
 const x=cur(),anyDirty=files().some(f=>f.dirty);
 filesBtn.classList.toggle('dirty',anyDirty);
 filesBtn.title=(x?'Excel: '+x.name:'Excel files')+' — click to switch or link (right-click a file to delete)';
}
function placeMenuAbove(m,btn){
 const r=btn.getBoundingClientRect();
 m.classList.add('show');
 const mh=m.offsetHeight||180;
 const top=r.top-mh-6>=8?r.top-mh-6:r.bottom+6;
 placeMenu(m,r.left,top);
}
function openFilesPopup(kind,btn,e){
 e.preventDefault();e.stopPropagation();
 const wasOpen=$('menu-wbx-files')?.classList.contains('show')&&$('menu-wbx-files')._trigger===btn;
 closeMenus();
 if(wasOpen)return;
 let m=$('menu-wbx-files');
 if(!m){m=mk('div','menu wbx-fmenu');m.id='menu-wbx-files';m.dataset.wbInjected='1';m.setAttribute('role','menu');document.body.append(m)}
 m._trigger=btn;m.replaceChildren();
 const isXl=kind==='excel',list=isXl?files():tfiles(),selId=isXl?selected:tSel;
 m.append(mk('div','menu-label',isXl?'Excel spreadsheets (right-click to manage)':'TXT files (right-click to manage)'));
 list.forEach(f=>{
  const b=mk('button','mi'+(f.id===selId?' active':''));b.type='button';b.setAttribute('role','menuitem');
  b.insertAdjacentHTML('beforeend',isXl?ic.files:ic.file);
  const fn=mk('span','fn',f.name+(f.dirty?' \u2022':''));b.append(fn);
  if(f.id===selId){const ck=mk('span','mi-chk','\u2713');b.append(ck)}
  b.title=f.name+' (click to open, right-click to reload or delete)';
  b.onclick=async()=>{
   closeMenus();
   if(isXl){selected=f.id;await ensure(f,true);skeleton()}
   else{tSel=f.id;await tensure(f,true);tskeleton()}
  };
  b.oncontextmenu=ev=>{
   fileMenu(ev,[
    ['Open',async()=>{if(isXl){selected=f.id;await ensure(f,true);skeleton()}else{tSel=f.id;await tensure(f,true);tskeleton()}}],
    ['Reload from disk',()=>{if(isXl){selected=f.id;reload(f)}else{tSel=f.id;treload(f)}}],
    ['Delete from list',()=>{if(isXl)removeFile(f);else tremove(f)},true]
   ]);
  };
  m.append(b);
 });
 if(list.length)m.append(mk('div','menu-sep'));
 const addB=mk('button','mi');addB.type='button';addB.setAttribute('role','menuitem');
 addB.insertAdjacentHTML('beforeend',ic.link);
 addB.append(document.createTextNode(isXl?'Link Excel files':'Open TXT files'));
 addB.onclick=()=>{closeMenus();if(isXl)choose();else tchoose()};
 m.append(addB);
 btn.setAttribute('aria-expanded','true');
 placeMenuAbove(m,btn);
}
function model(x){const ws=books.get(x.id).Sheets[x.sheet],ref=XLSX.utils.decode_range(ws['!ref']||'A1:A1'),nR=Math.min(ref.e.r+1+(editing?20:0),200000),nC=Math.min(ref.e.c+1+(editing?4:0),400),rows=[],rh=[],cols=[],left=[],cp=new Map(),rp=new Map(),rm=ws['!rows']||[],cm=ws['!cols']||[],st=STY.get(x.id),sm=st&&st.sh[x.sheet];const o=ovr(x);let sum=0,ty=0;const top=[0];
 for(let c=0;c<nC;c++){let w,hid;if(sm){const q=sm.ci[c];hid=q&&q.hid;w=q&&q.w!=null?q.w*7:sm.dc}else{const m=cm[c];hid=m&&m.hidden;w=m?.wpx||(m?.wch?m.wch*7+5:m?.width?m.width*7+5:72)}if(o.cw[c]!=null)w=o.cw[c];if(hid)continue;w=Math.max(6,Math.round(w));cp.set(c,cols.length);cols.push({c,w,l:XLSX.utils.encode_col(c)});left.push(sum);sum+=w}
 for(let r=0;r<nR;r++){let h,hid;if(sm){const q=sm.rows.get(r);hid=q&&q.hid;h=q&&q.h!=null?q.h:sm.dr}else{hid=rm[r]&&rm[r].hidden;h=ROW}if(o.rh[r]!=null)h=o.rh[r];h=Math.round(h*100)/100;if(hid||!h)continue;rp.set(r,rows.length);rows.push(r);rh.push(h);ty+=h;top.push(ty)}
 const org=new Map(),cov=new Set();for(const m of ws['!merges']||[]){if(m.e.r-m.s.r>3000||m.e.c-m.s.c>400)continue;org.set(m.s.r+':'+m.s.c,{rs:m.e.r-m.s.r+1,cs:m.e.c-m.s.c+1});for(let r=m.s.r;r<=m.e.r;r++)for(let c=m.s.c;c<=m.e.c;c++)if(r!==m.s.r||c!==m.s.c)cov.add(r+':'+c)}
 const mg=[];for(const m of ws['!merges']||[]){const a=rp.get(m.s.r),b=rp.get(m.e.r),c=cp.get(m.s.c),d=cp.get(m.e.c);if(a!=null&&b!=null&&c!=null&&d!=null)mg.push([a,b,c,d])}
 return{ov:o,ovn:Object.keys(o.f).length,ova:Object.keys(o.a).length,th:st&&st.th,ws,rows,rh,top,cols,left,edge:left.concat([sum]),mg,sum,cp,rp,org,cov,grid:!sm||sm.grid,xf:sm?(r,c)=>xfAt(sm,r,c):()=>0,xw:st?st.w:[]}}
const shown=c=>!c?'':editing?(c.f?'='+c.f:String(c.v??'')):String(c.w??c.v??(c.f?'='+c.f:''));
function draw(force){if(!G||!sc)return;const x=cur(),z=zoomOf(x),n=G.rows.length,nc=G.cols.length,T=G.top,E=G.edge,y0=Math.max(0,sc.scrollTop/z-HH),y1=y0+sc.clientHeight/z,x0=Math.max(0,sc.scrollLeft/z-HEAD),x1=x0+sc.clientWidth/z;
 if(!force&&w0>=0&&(w0===0||y0>=T[w0]+250)&&(w1===n||y1<=T[w1]-250)&&(wc0===0||x0>=E[wc0]+300)&&(wc1===nc||x1<=E[wc1]-300))return;
 const bs=(A,m,v)=>{let a=0,b=m;while(a<b){const k=(a+b)>>1;if(A[k+1]<=v)a=k+1;else b=k}return a};
 let a=bs(T,n,y0-500),b=Math.min(n,bs(T,n,y1+500)+1),ca=bs(E,nc,x0-700),cb=Math.min(nc,bs(E,nc,x1+700)+1);
 for(const m of G.mg){if(m[1]>=a&&m[0]<b&&m[3]>=ca&&m[2]<cb){a=Math.min(a,m[0]);b=Math.max(b,Math.min(n,m[1]+1));ca=Math.min(ca,m[2]);cb=Math.max(cb,Math.min(nc,m[3]+1))}}
 w0=a;w1=b;wc0=ca;wc1=cb;
 const tb=sc.querySelector('tbody'),sp=k=>k>0?'<tr class="sp" style="height:calc(var(--z,1)*'+k+'px)"><td colspan="'+(nc+1)+'"></td></tr>':'',lf=ca?'<td class="fl" colspan="'+ca+'"></td>':'',rt=cb<nc?'<td class="fl" colspan="'+(nc-cb)+'"></td>':'',hasM=G.cov.size>0,lk=hasM||G.org.size>0||matchSet.size>0||!!curKey||!!selKey||G.ovn>0||G.ova>0;let h=sp(T[a]);
 for(let i=a;i<b;i++){const r=G.rows[i],rh=G.rh[i];h+='<tr style="height:calc(var(--z,1)*'+rh+'px);--rh:'+rh+'px"><th data-r="'+r+'"'+(selHead==='R'+r?' class="sel"':'')+'>'+(r+1)+'<i class="rzv"></i></th>'+lf;
  for(let j=ca;j<cb;j++){const col=G.cols[j],c=col.c,k=lk?r+':'+c:'';if(hasM&&G.cov.has(k))continue;const cell=G.ws[col.l+(r+1)],m=G.org.size?G.org.get(k):null,xf=G.xf(r,c),cl=(xf?'x'+xf+' ':'')+(cell&&cell.t==='n'?'num ':'')+(lk&&matchSet.has(k)?'hit ':'')+(curKey&&k===curKey?'cur ':'')+(selKey&&k===selKey?'sel':''),t=cell?esc(shown(cell)):'',os=(G.ovn||G.ova||!xf)?cellOv(k,r,c,cell,xf):(cellOv.w=null,''),wr=cellOv.w!=null?cellOv.w:true;h+='<td data-r="'+r+'" data-c="'+c+'"'+(cl?' class="'+cl.trim()+'"':'')+(os?' style="'+os+'"':'')+(m?' rowspan="'+m.rs+'" colspan="'+m.cs+'"':'')+'>'+(wr&&t?'<div class="cl">'+t+'</div>':t)+'</td>'}
  h+=rt+'</tr>'}
 tb.innerHTML=h+sp(T[n]-T[b])}
function setZoom(v){const x=cur();x.zoom=Math.max(40,Math.min(250,Math.round(v/10)*10));sc.style.setProperty('--z',zoomOf(x));if(zl)zl.textContent=x.zoom+'%';SAVE();draw(true);requestAnimationFrame(syncBars)}
function goTo(a,flash){const x=cur(),d=XLSX.utils.decode_cell(a),ri=G.rp.get(d.r),ci=G.cp.get(d.c);if(ri==null||ci==null)return;const z=zoomOf(x);sc.scrollTop=Math.max(0,(HH+G.top[ri])*z-sc.clientHeight/2);sc.scrollLeft=Math.max(0,(HEAD+G.left[ci])*z-sc.clientWidth/2+G.cols[ci].w*z/2);if(flash)curKey=d.r+':'+d.c;draw(true)}
function runSearch(jump){const x=cur();matches=[];mi=-1;const words=query.toLowerCase().split(/\s+/).filter(Boolean);curKey='';
 if(x&&words.length)for(const[s,a,t]of idx.get(x.id)||[]){if(!all&&s!==x.sheet)continue;const l=t.toLowerCase();if(words.every(w=>l.includes(w))){matches.push({s,a});if(matches.length>=3000)break}}
 matchSet=new Set();if(x)for(const m of matches)if(m.s===x.sheet){const d=XLSX.utils.decode_cell(m.a);matchSet.add(d.r+':'+d.c)}
 if(cnt)cnt.textContent=query?(matches.length>=3000?'3000+':matches.length+' found'):'';if(jump&&matches.length)step(1);else draw(true)}
function step(d){if(!matches.length)return;mi=(mi+d+matches.length)%matches.length;const m=matches[mi],x=cur();if(m.s!==x.sheet){x.sheet=m.s;paintSheet();}const dd=XLSX.utils.decode_cell(m.a);curKey=dd.r+':'+dd.c;goTo(m.a,true);if(cnt)cnt.textContent=(mi+1)+'/'+matches.length}
function paintSheet(){const x=cur();G=model(x);w0=w1=-1;if(!keepSel){selKey='';selHead=''}xfSt.textContent=(STY.get(x.id)||{}).css||'';document.head.append(xfSt);const z=zoomOf(x);sc.style.setProperty('--z',z);
 sc.innerHTML='<table class="wbx-grid'+(G.grid?'':' nogrid')+'" style="width:calc(var(--z,1)*'+(HEAD+G.sum)+'px)"><colgroup><col style="width:calc(var(--z,1)*'+HEAD+'px)">'+G.cols.map(c=>'<col style="width:calc(var(--z,1)*'+c.w+'px)">').join('')+'</colgroup><thead><tr><th></th>'+G.cols.map(c=>'<th data-c="'+c.c+'"'+(selHead==='C'+c.c?' class="sel"':'')+'>'+c.l+'<i class="rzh"></i></th>').join('')+'</tr></thead><tbody></tbody></table>';
 tabsEl.replaceChildren(...(x.sheets||[]).map(s=>B(s,()=>{x.sheet=s;SAVE();paintSheet();runSearch(false)},{cls:'sm'+(s===x.sheet?' on':'')})));
 const ws=G.ws;wireHead();sc.querySelector('tbody').onclick=e=>{const rth=e.target.closest('th[data-r]');if(rth&&!e.target.closest('.rzv')){pickHead('R'+rth.dataset.r);paintEditTools();return}const td=e.target.closest('td[data-r]');if(!td)return;sc.querySelector('td.sel')?.classList.remove('sel');td.classList.add('sel');selKey=td.dataset.r+':'+td.dataset.c;if(selHead){selHead='';sc.querySelectorAll('th.sel').forEach(n=>n.classList.remove('sel'))}paintEditTools()};
 sc.querySelector('tbody').ondblclick=e=>{const td=e.target.closest('td[data-r]');if(!td)return;if(editing)startEdit(td);else{try{getSelection().removeAllRanges()}catch(_){}cellCopy(td,txtOf(td))}};
 sc.querySelector('tbody').onmousedown=e=>{if(!editing&&e.detail>1&&e.target.closest('td[data-r]'))e.preventDefault()};
 sc.querySelector('tbody').oncontextmenu=e=>{
  const td=e.target.closest('td[data-r]');if(!td)return;
  e.preventDefault();e.stopPropagation();
  sc.querySelector('td.sel')?.classList.remove('sel');td.classList.add('sel');selKey=td.dataset.r+':'+td.dataset.c;
  if(selHead){selHead='';sc.querySelectorAll('th.sel').forEach(n=>n.classList.remove('sel'))}
  paintEditTools();
  cellView(td);
 };
 sc.querySelector('tbody').onkeydown=e=>{const td=e.target.closest('td.ed');if(!td)return;if(e.key==='Enter'){e.preventDefault();td.blur()}else if(e.key==='Escape'){e.preventDefault();td.dataset.cancel='1';td.blur()}};
 sc.querySelector('tbody').addEventListener('focusout',e=>{const td=e.target.closest&&e.target.closest('td.ed');if(td)commit(td)});
 draw(true);syncCellView();requestAnimationFrame(syncBars)}
const addrOf=td=>XLSX.utils.encode_cell({r:+td.dataset.r,c:+td.dataset.c}),txtOf=td=>shown(G.ws[addrOf(td)]);
function startEdit(td){td.contentEditable='true';td.classList.add('ed');td.textContent=txtOf(td);td.focus();const r=document.createRange();r.selectNodeContents(td);const s=getSelection();s.removeAllRanges();s.addRange(r)}
function commit(td){const x=cur(),a=addrOf(td),ws=G.ws,old=txtOf(td),v=td.textContent;td.contentEditable='false';td.classList.remove('ed');if(td.dataset.cancel||v===old){td.textContent=old;delete td.dataset.cancel;return}
 if(!v)delete ws[a];else if(v[0]==='=')ws[a]={t:'n',f:v.slice(1)};else{const n=v.trim()!==''&&isFinite(+v);ws[a]={...(ws[a]||{}),t:n?'n':'s',v:n?+v:v};delete ws[a].w;delete ws[a].f}
 const ref=XLSX.utils.decode_range(ws['!ref']||'A1'),r=+td.dataset.r,c=+td.dataset.c;ref.e.r=Math.max(ref.e.r,r);ref.e.c=Math.max(ref.e.c,c);ws['!ref']=XLSX.utils.encode_range(ref);
 x.dirty=true;SAVE();status();skeletonChips();clearTimeout(reidx);reidx=setTimeout(()=>{reindex(x);runSearch(false)},600)}
let fakeN=0;
function cellCopy(td,text){const src={id:'xl_cell_'+(++fakeN),title:'Cell',content:text,chapterId:'__xl__'};try{varVals[src.id]={}}catch(_){}
 if(!scanVars(text).length){copyHit(src,td);return}
 document.querySelectorAll('.wb-cellcard').forEach(n=>n.remove());const pop=mk('div','wb-cellcard'),cc=mk('div','cc');pop.append(cc);buildSpiel(cc,src);document.querySelector('main').append(pop);
 const r=td.getBoundingClientRect();pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-8))+'px';pop.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-pop.offsetHeight-8))+'px';
 const vars=()=>[...pop.querySelectorAll('.var[contenteditable]')].filter(v=>!(v.dataset.optdef&&!v.classList.contains('filled')));
 const close=()=>{pop.remove();document.removeEventListener('mousedown',out,true);try{delete varVals[src.id]}catch(_){}},out=e=>{if(!pop.contains(e.target))close()};
 pop.addEventListener('keydown',e=>{const v=e.target.closest&&e.target.closest('.var');if(e.key==='Escape'){e.stopPropagation();close();return}if(!v||e.key!=='Enter')return;e.preventDefault();e.stopPropagation();if(e.repeat)return;const vs=vars(),i=vs.indexOf(v);if(i>=0&&i<vs.length-1){vs[i+1].focus();return}v.blur();copyHit(src,pop);setTimeout(close,900)},true);
 setTimeout(()=>document.addEventListener('mousedown',out,true),0);const vs=vars();if(vs.length)vs[0].focus()}
function writeCellVal(xlId,sheet,r,c,addr,v){
 const x=files().find(f=>f.id===xlId),book=books.get(xlId),ws=book&&book.Sheets[sheet];
 if(!x||!ws)return;
 if(!v)delete ws[addr];
 else if(v[0]==='=')ws[addr]={t:'n',f:v.slice(1)};
 else{const n=v.trim()!==''&&isFinite(+v);ws[addr]={...(ws[addr]||{}),t:n?'n':'s',v:n?+v:v};delete ws[addr].w;delete ws[addr].f}
 const ref=XLSX.utils.decode_range(ws['!ref']||'A1');
 ref.e.r=Math.max(ref.e.r,r);ref.e.c=Math.max(ref.e.c,c);
 ws['!ref']=XLSX.utils.encode_range(ref);
 x.dirty=true;SAVE();if(cur()===x){draw(true);status();skeletonChips()}
 clearTimeout(reidx);reidx=setTimeout(()=>{reindex(x);if(cur()===x)runSearch(false)},600);
}
function cellView(td){
 closeCellView();
 const r0=+td.dataset.r,c0=+td.dataset.c,a=addrOf(td),x=cur(),sheet=x.sheet,xlId=x.id,txt=txtOf(td);
 const pop=mk('section','wb-view');pop.dataset.wbInjected='1';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Cell '+a);
 const hd=mk('header'),titleBox=mk('div','wb-v-title'),shSpan=mk('span','wb-v-sheet',sheet),addrPill=mk('span','wb-v-addr',a),meta=mk('small','wb-v-meta');
 titleBox.append(shSpan,addrPill);
 hd.append(titleBox,meta,B('',()=>closeCellView(),{icon:'x',cls:'sm',title:'Close (Esc)'}));
 const ta=mk('textarea');ta.value=txt;ta.spellcheck=false;ta.setAttribute('aria-label','Cell '+a+' content');
 const paintMeta=()=>{const s=ta.value,lines=s?s.split('\n').length:0;meta.textContent=s.length?(s.length+' chars'+(lines>1?' \u00b7 '+lines+' lines':'')):'Empty'};
 paintMeta();
 const ft=mk('footer'),hint=mk('span','wb-v-hint');
 const cp=B('Copy all',()=>{
  const sel=ta.selectionStart!==ta.selectionEnd?ta.value.slice(ta.selectionStart,ta.selectionEnd):ta.value;
  copyText(sel,'Copied cell '+a+'.');
 },{icon:'copy',cls:'sm pri'});
 const syncSel=()=>{const hasSel=ta.selectionStart!==ta.selectionEnd;cp.lastChild.textContent=hasSel?'Copy selection':'Copy all'};
 ta.addEventListener('select',syncSel);ta.addEventListener('click',syncSel);ta.addEventListener('keyup',syncSel);
 ta.addEventListener('input',paintMeta);
 const applyBtn=B('Apply',()=>{writeCellVal(xlId,sheet,r0,c0,a,ta.value);closeCellView()},{cls:'sm pri'});
 const syncMode=()=>{
  ta.readOnly=!editing;
  applyBtn.hidden=!editing;
  cp.classList.toggle('pri',!editing);
  hint.textContent=editing?'Ctrl+Enter to apply \u00b7 Esc to close':'Drag header to move \u00b7 Esc to close';
 };
 syncMode();
 ft.append(hint,cp,applyBtn);
 pop.append(hd,ta,ft);
 /* size cleanly to the text with comfortable breathing room */
 const cv=document.createElement('canvas').getContext('2d');cv.font='14px "Segoe UI",system-ui,sans-serif';
 const maxW=Math.min(620,innerWidth-24),longest=Math.max(0,...txt.split('\n').map(l=>cv.measureText(l).width)),w=Math.round(Math.max(320,Math.min(maxW,longest+64)));
 Object.assign(pop.style,{width:w+'px',height:'auto',visibility:'hidden',left:'0px',top:'0px'});document.body.append(pop);
 ta.style.flex='none';ta.style.height='1px';const need=ta.scrollHeight;ta.style.flex='';ta.style.height='';
 const h=Math.round(Math.min(Math.round(innerHeight*.76),Math.max(176,need+hd.offsetHeight+ft.offsetHeight+6)));pop.style.height=h+'px';pop.style.visibility='';
 const rect=td.getBoundingClientRect();let left=Math.max(12,Math.min(rect.left,innerWidth-w-12)),top=rect.bottom+8;if(top+h>innerHeight-12){top=rect.top-h-8;if(top<12)top=Math.max(12,innerHeight-h-12)}
 pop.style.left=left+'px';pop.style.top=top+'px';
 if(pop.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const dx=rect.left+rect.width/2-(left+w/2),dy=rect.top+rect.height/2-(top+h/2),sx=Math.max(.08,Math.min(1,rect.width/w)),sy=Math.max(.06,Math.min(1,rect.height/h));pop.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:.15},{transform:'none',opacity:1}],{duration:210,easing:'cubic-bezier(.2,.85,.25,1)'})}
 let d=null;
 hd.onpointerdown=e=>{if(e.target.closest('button'))return;const q=pop.getBoundingClientRect();d={x:e.clientX-q.left,y:e.clientY-q.top};hd.setPointerCapture(e.pointerId)};
 hd.onpointermove=e=>{if(d){const q=pop.getBoundingClientRect();pop.style.left=Math.max(8,Math.min(innerWidth-q.width-8,e.clientX-d.x))+'px';pop.style.top=Math.max(8,Math.min(innerHeight-q.height-8,e.clientY-d.y))+'px'}};
 hd.onpointerup=hd.onpointercancel=()=>{d=null};
 pop.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeCellView()}
  else if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&editing){e.preventDefault();writeCellVal(xlId,sheet,r0,c0,a,ta.value);closeCellView()}
 });
 activeView={pop,xlId,sheet,r:r0,c:c0,addr:a,syncMode};
 ta.focus();
}
function skeleton(){panel.replaceChildren();const x=cur();sc=null;G=null;panBtn=null;editBtn=null;saveBtn=null;editGrp=null;fillBtn=null;filesBtn=null;tabsEl=null;stat=null;
 if(!x){
  syncCellView();
  const emp=mk('div','wbx-empty-box');
  emp.append(mk('p','','No Excel files linked yet.'),B('Link Excel files',()=>choose(),{icon:'link',cls:'pri'}));
  panel.append(emp);fitPanel(panel);return;
 }
 const dock=mk('div','wbx-dock');
 filesBtn=B('',e=>openFilesPopup('excel',filesBtn,e),{icon:'files',cls:'sm wbx-fbtn',title:'Excel: '+x.name+' — click to switch or link (right-click a file to delete)'});
 filesBtn.id='excel-files-btn';filesBtn.setAttribute('aria-haspopup','menu');filesBtn.setAttribute('aria-expanded','false');
 skeletonChips();
 if(!books.has(x.id)){
  syncCellView();
  const emp=mk('div','wbx-empty-box');
  emp.append(mk('p','',x.name+' needs permission after a browser restart.'),B('Reconnect '+x.name,async()=>{if(await ensure(x,true))skeleton();else choose(x)},{icon:'refresh',cls:'pri'}));
  dock.append(filesBtn);
  panel.append(emp,dock);fitPanel(panel);return;
 }
 const bar=mk('div','wbx-bar'),sb=mk('label','wbx-search'),qi=mk('input');qi.type='search';qi.placeholder='Search '+x.name+'…';qi.value=query;qi.setAttribute('aria-label','Search in workbook');cnt=mk('small');sb.insertAdjacentHTML('afterbegin',ic.search);sb.firstChild.style.cssText='width:15px;height:15px;fill:none;stroke:var(--mut);stroke-width:2';sb.append(qi,cnt);
 let t=0;qi.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{query=qi.value;runSearch(true)},160)};qi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();step(e.shiftKey?-1:1)}};
 const allB=B('',()=>{all=!all;allB.classList.toggle('on',all);allB.setAttribute('aria-pressed',String(all));allB.title=all?'Searching all sheets (click for current sheet only)':'Search current sheet only (click for all sheets)';runSearch(false)},{icon:'layers',cls:'sm'+(all?' on':''),title:all?'Searching all sheets (click for current sheet only)':'Search all sheets'});
 allB.setAttribute('aria-pressed',String(all));
 zl=mk('button','wbx-zl',(x.zoom||100)+'%');zl.type='button';zl.title='Click to reset zoom to 100%';zl.setAttribute('aria-label','Reset zoom to 100%');zl.onclick=()=>setZoom(100);
 const zgrp=mk('span','wbx-zgrp');zgrp.append(B('',()=>setZoom(zoomOf(x)*100-10),{icon:'minus',cls:'sm',title:'Zoom out'}),zl,B('',()=>setZoom(zoomOf(x)*100+10),{icon:'plus',cls:'sm',title:'Zoom in'}));
 /* Edit-mode-only controls next to zoom: Pan, Align, Vertical, Wrap, Fill/Clear color, Reset layout */
 editGrp=mk('span','wbx-edit-grp');editGrp.id='excel-edit-tools';editGrp.hidden=!editing;
 panBtn=B('',()=>setExcelPan(!hand),{icon:'hand',cls:'sm'+(hand?' on':''),title:'Pan mode — drag to scroll (or hold middle mouse)'});
 panBtn.setAttribute('aria-pressed',String(hand));
 const alignBtn=B('',e=>openFormatPopover('align',alignBtn,e),{icon:'alL',cls:'sm',title:'Horizontal alignment'});
 alignBtn.setAttribute('aria-haspopup','menu');alignBtn.setAttribute('aria-expanded','false');
 const vertBtn=B('',e=>openFormatPopover('vert',vertBtn,e),{icon:'vtM',cls:'sm',title:'Vertical alignment'});
 vertBtn.setAttribute('aria-haspopup','menu');vertBtn.setAttribute('aria-expanded','false');
 const wrapBtn=B('',e=>openFormatPopover('wrap',wrapBtn,e),{icon:'wrap',cls:'sm',title:'Text wrapping'});
 wrapBtn.setAttribute('aria-haspopup','menu');wrapBtn.setAttribute('aria-expanded','false');
 fillBtn=B('',e=>openFormatPopover('fill',fillBtn,e),{icon:'paint',cls:'sm wbx-fdot',title:'Cell fill color & clear fill'});
 fillBtn.append(mk('i'));fillBtn.setAttribute('aria-haspopup','menu');fillBtn.setAttribute('aria-expanded','false');
 const resetBtn=B('',()=>resetSheetLayout(),{icon:'reset',cls:'sm',title:'Reset sheet layout (widths, heights, alignment & colors)'});
 editGrp.append(mk('span','wbx-sep'),panBtn,alignBtn,vertBtn,wrapBtn,fillBtn,resetBtn);
 editBtn=B('',()=>setExcelEdit(!editing),{icon:'edit',cls:'sm'+(editing?' on':''),title:editing?'Finish editing (currently in edit mode)':'Edit cells & formatting'});
 editBtn.id='excel-edit-toggle';editBtn.setAttribute('aria-pressed',String(editing));
 saveBtn=B('',()=>save(x),{icon:'save',cls:'sm pri wbx-save'+(x.dirty?' dirty':''),title:'Save workbook to disk'});
 saveBtn.hidden=!(editing||x.dirty);
 const moreBtn=B('',e=>{e.stopPropagation();const r=moreBtn.getBoundingClientRect();fileMenu({preventDefault(){},stopPropagation(){},clientX:r.left,clientY:r.bottom+6},[
  ['Link Excel files',()=>choose()],
  ['Reload from disk',()=>reload(x)],
  ['Save a copy (.xlsx)',async()=>{if(!await keepLooks(x))return;dlBlob(XLSX.write(books.get(x.id),{type:'array',bookType:'xlsx'}),x.name.replace(/\.xlsx$/i,'-copy.xlsx'))}],
  ['Unlink file',()=>removeFile(x),true]
 ],moreBtn)},{icon:'more',cls:'sm',title:'More workbook actions'});
 moreBtn.id='excel-more-btn';moreBtn.setAttribute('aria-haspopup','menu');moreBtn.setAttribute('aria-expanded','false');
 bar.append(sb,B('',()=>step(-1),{icon:'up',cls:'sm',title:'Previous match'}),B('',()=>step(1),{icon:'down',cls:'sm',title:'Next match'}),allB,mk('span','sp'),zgrp,editGrp,mk('span','wbx-sep'),editBtn,saveBtn,moreBtn);
 sc=mk('div','wbx-scroll'+(hand?' hand':''));sc.tabIndex=0;sc.setAttribute('aria-label','Spreadsheet');
 tabsEl=mk('div','wbx-tabs-in');
 dock.append(filesBtn,mk('span','wbx-sep'),tabsEl);
 stat=mk('div','wbx-status');panel.append(bar,sc,dock,stat,vb);fitPanel(panel);
 let sf=0;sc.addEventListener('scroll',()=>{if(sf)return;sf=requestAnimationFrame(()=>{sf=0;draw(false);syncBars()})},{passive:true});sc.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();setZoom(zoomOf(x)*100+(e.deltaY<0?10:-10))},{passive:false});
 let pn=null;sc.addEventListener('pointerdown',e=>{if(!((hand&&e.button===0)||e.button===1))return;e.preventDefault();pn={x:e.clientX,y:e.clientY,l:sc.scrollLeft,t:sc.scrollTop};sc.classList.add('drag');sc.setPointerCapture(e.pointerId)});sc.addEventListener('pointermove',e=>{if(pn){sc.scrollLeft=pn.l-(e.clientX-pn.x);sc.scrollTop=pn.t-(e.clientY-pn.y)}});const up=()=>{pn=null;sc.classList.remove('drag')};sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
 paintSheet();status();if(query)runSearch(false);if(pending){const a=pending;pending=null;setTimeout(()=>{sc&&goTo(a,true);if(G){const d=XLSX.utils.decode_cell(a);selKey=d.r+':'+d.c;curKey=selKey;draw(true)}},30)}}
async function open(hit){hideTxt();visible=true;panel.hidden=false;['ws','chats','ws-empty'].forEach(i=>{const n=$(i);if(n)n.hidden=true});tab.classList.add('on');['pt-ws','pt-tools','pt-docs'].forEach(i=>$(i)?.classList.remove('on'));if(hit?.id)selected=hit.id;selected=selected||files()[0]?.id||'';const x=cur();if(x&&hit?.sheet)x.sheet=hit.sheet;pending=hit?.cell||null;await ensure(x,true);skeleton()}
async function poll(){if(poll.busy)return;poll.busy=true;try{for(const x of files()){try{const h=await kv(x.id);if(!h||await h.queryPermission({mode:'read'})!=='granted')continue;const f=await h.getFile();if(books.has(x.id)&&f.lastModified===x.modified&&f.size===x.size)continue;if(x.dirty){if(!x.conflict){x.conflict=true;if(visible)status()}continue}const sy=sc?.scrollTop||0,sx=sc?.scrollLeft||0;await load(f,h,x);if(visible&&x.id===selected){skeleton();if(sc){sc.scrollTop=sy;sc.scrollLeft=sx}}}catch(_){}}}finally{poll.busy=false}}
/* ---------- scroll bars for the Excel viewer: vertical on the right, horizontal at the bottom of the screen ---------- */
const hbX=mk('div','wbx-hbar'),hthX=mk('div','wbx-hthumb'),vb=mk('div','wbx-vbar'),vth=mk('div','wbx-vthumb');hbX.dataset.wbInjected='1';hbX.append(hthX);vb.append(vth);vb.hidden=true;document.querySelector('.mcol').append(hbX);
function fitPanel(p){const m=document.querySelector('main');if(!m||p.hidden)return;const top=p.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop,pb=parseFloat(getComputedStyle(m).paddingBottom)||0;p.style.height=Math.max(320,Math.round(m.clientHeight-top-pb))+'px'}
function syncBars(){if(!visible||!sc||!sc.isConnected){hbX.style.display='none';vb.hidden=true;return}
 const sw=sc.scrollWidth,cw=sc.clientWidth,sh=sc.scrollHeight,ch=sc.clientHeight;
 if(sw>cw+1){hbX.style.display='block';const tw=hbX.clientWidth-2,tl=Math.max(40,tw*cw/sw);hthX.style.width=tl+'px';hthX.style.left=(sc.scrollLeft/(sw-cw))*(tw-tl)+'px'}else hbX.style.display='none';
 if(sh>ch+1){vb.hidden=false;vb.style.top=sc.offsetTop+'px';vb.style.height=ch+'px';vb.style.left=(sc.offsetLeft+sc.clientWidth-16)+'px';const th=vb.clientHeight-2,tl=Math.max(40,th*ch/sh);vth.style.height=tl+'px';vth.style.top=(sc.scrollTop/(sh-ch))*(th-tl)+'px'}else vb.hidden=true}
function dragThumb(thumb,vert){thumb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();thumb.setPointerCapture(e.pointerId);thumb.classList.add('on');
 const p0=vert?e.clientY:e.clientX,s0=vert?sc.scrollTop:sc.scrollLeft,track=(vert?thumb.parentNode.clientHeight:thumb.parentNode.clientWidth)-2,tl=vert?thumb.offsetHeight:thumb.offsetWidth,range=vert?sc.scrollHeight-sc.clientHeight:sc.scrollWidth-sc.clientWidth;
 const mv=ev=>{const v=s0+((vert?ev.clientY:ev.clientX)-p0)/Math.max(1,track-tl)*range;if(vert)sc.scrollTop=v;else sc.scrollLeft=v};
 const up=()=>{thumb.classList.remove('on');thumb.removeEventListener('pointermove',mv);thumb.removeEventListener('pointerup',up);thumb.removeEventListener('pointercancel',up)};thumb.addEventListener('pointermove',mv);thumb.addEventListener('pointerup',up);thumb.addEventListener('pointercancel',up)})}
dragThumb(hthX,false);dragThumb(vth,true);
hbX.addEventListener('pointerdown',e=>{if(e.target!==hbX||!sc)return;const r=hthX.getBoundingClientRect();sc.scrollBy({left:(e.clientX<r.left?-1:1)*sc.clientWidth*.8,behavior:'smooth'})});
vb.addEventListener('pointerdown',e=>{if(e.target!==vb||!sc)return;const r=vth.getBoundingClientRect();sc.scrollBy({top:(e.clientY<r.top?-1:1)*sc.clientHeight*.8,behavior:'smooth'})});
const refit=()=>{if(!panel.hidden)fitPanel(panel);if(!tpanel.hidden)fitPanel(tpanel);syncBars();syncCellView()};addEventListener('resize',refit);if(window.ResizeObserver)new ResizeObserver(refit).observe(document.querySelector('main'));

/* ---------- TXT viewer: link one or many text files, read, search, edit and save them ---------- */
const tfiles=()=>appData.txtFiles||(appData.txtFiles=[]),tbook=new Map();
let tSel='',tEdit=false,tQuery='',tHits=[],tHi=-1,tTa=null,tStat=null,tCnt=null;
const tpanel=mk('section','wbx wbt');tpanel.dataset.wbInjected='1';tpanel.hidden=true;$('ws').parentElement.append(tpanel);
const ttab=mk('span','pt');ttab.id='pt-txt';ttab.dataset.wbInjected='1';ttab.textContent='TXT';ttab.setAttribute('role','button');ttab.tabIndex=0;ttab.title='Your linked text files';ttab.onclick=()=>topen();ttab.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();topen()}};
{const xs=mk('span','pt-sep');xs.dataset.wbInjected='1';xs.setAttribute('aria-hidden','true');tab.after(xs,ttab)}
hideTxt=()=>{txtOn=false;tpanel.hidden=true;ttab.classList.remove('on')};
/* the window bar: one pill for Workspace | Tools | Documentation | Excel | TXT, with the search icon kept outside it */
{const h2=$('pt-ws').parentElement;if(h2&&!$('wb-wins')){const w=mk('div','wb-wins');w.id='wb-wins';$('pt-ws').before(w);[...h2.querySelectorAll('.pt,.pt-sep')].forEach(n=>w.append(n))}}
{const ph=document.querySelector('.ph'),h2=$('pt-ws').closest('h2'),sr=$('ph-search');if(ph&&h2&&!$('wb-pill')){const pill=mk('div','wb-pill');pill.id='wb-pill';ph.insertBefore(pill,h2);if(sr)ph.insertBefore(sr,pill);pill.append(h2);['paste-main-btn','dl-tools-btn','dl-docs-btn','undo-chat-btn','undo-last-btn','chapter-zoom','add-board-btn','add-main-btn'].forEach(id=>{const n=$(id);if(n)pill.append(n)})}}
{const fitPill=()=>{const pl=$('wb-pill');if(!pl)return;const k=[...pl.children].map(c=>c.offsetTop);pl.classList.toggle('wrapped',k.some(t=>Math.abs(t-k[0])>8))};addEventListener('resize',fitPill);if(window.ResizeObserver&&$('wb-pill'))new ResizeObserver(fitPill).observe($('wb-pill'));setTimeout(fitPill,300);window.__fitPill=fitPill}
const tcur=()=>tfiles().find(x=>x.id===tSel),TT={description:'Text file',accept:{'text/plain':['.txt','.text','.log','.md']}};
async function tload(file,h,x){const text=await file.text();x=x||{id:'tx-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)};Object.assign(x,{name:file.name,modified:file.lastModified,size:file.size,dirty:false,conflict:false});if(!x.zoom)x.zoom=100;tbook.set(x.id,text);if(!tfiles().includes(x))tfiles().push(x);if(h)await kv(x.id,h);SAVE();return x}
async function tensure(x,gesture){if(!x)return false;if(tbook.has(x.id))return true;try{const h=await kv(x.id);if(!h)return false;let p=await h.queryPermission({mode:'read'});if(p!=='granted'&&gesture)p=await h.requestPermission({mode:'read'});if(p!=='granted')return false;await tload(await h.getFile(),h,x);return true}catch(_){return false}}
async function tchoose(x){try{if(window.showOpenFilePicker){const hs=await showOpenFilePicker({types:[TT],multiple:!x});let y;for(const h of hs){if(!x){const dup=await sameFile(tfiles(),h);if(dup){y=dup;continue}}y=await tload(await h.getFile(),h,x)}if(y){tSel=y.id;tskeleton()}}else{const n=mk('input');n.type='file';n.accept='.txt,.text,.log,.md,text/plain';n.multiple=!x;n.onchange=async()=>{try{let y;for(const f of n.files)y=await tload(f,null,x);if(y){tSel=y.id;tskeleton()}}catch(e){showToast('Could not open the text file: '+e.message)}};n.click()}}catch(e){if(e.name!=='AbortError')showToast('Could not open the text file: '+e.message)}}
async function tsave(x){try{let h=await kv(x.id).catch(()=>null);if(h&&await h.queryPermission({mode:'readwrite'})!=='granted'&&await h.requestPermission({mode:'readwrite'})!=='granted')throw Error('File permission is needed');
 if(h){const f=await h.getFile();if(f.lastModified!==x.modified||f.size!==x.size){x.conflict=true;tstatus();showToast('The file changed outside the app. Reload it or save a copy.');return}}
 const text=tbook.get(x.id)||'';if(!h&&window.showSaveFilePicker){h=await showSaveFilePicker({suggestedName:x.name,types:[TT]});await kv(x.id,h)}
 if(h){const w=await h.createWritable();await w.write(text);await w.close();const f=await h.getFile();x.modified=f.lastModified;x.size=f.size}else dlBlob(text,x.name);
 x.dirty=false;SAVE();tstatus();tchips();showToast('Text file saved')}catch(e){if(e.name!=='AbortError')showToast('Save failed: '+e.message)}}
async function treload(x){try{if(x.dirty&&!await askConfirm('Reload '+x.name+' from disk? Your unsaved edits here are discarded.','Reload'))return;const h=await kv(x.id);if(!h)return tchoose(x);if(await h.requestPermission({mode:'read'})!=='granted')return;tbook.delete(x.id);await tload(await h.getFile(),h,x);tskeleton()}catch(_){showToast('Reconnect the text file.');tchoose(x)}}
async function tremove(x){if(!await askConfirm('Remove '+x.name+' from this list? The file on disk is not touched.','Remove'))return;tfiles().splice(tfiles().indexOf(x),1);tbook.delete(x.id);kv(x.id,undefined,true).catch(()=>{});tSel=tfiles()[0]?.id||'';SAVE();tskeleton()}
function tstatus(){if(!tStat)return;const x=tcur();if(tSaveBtn)tSaveBtn.classList.toggle('dirty',!!(x&&x.dirty));tStat.className='wbx-status'+(x&&x.conflict?' warn':'');tStat.textContent=!x?'':x.conflict?'The file changed outside the app. Reload discards your edits here; Save a copy keeps them.':x.dirty?'Unsaved edits.':tEdit?'Editing. Ctrl+S saves.':'Read-only. Select text and use Copy, or press Edit to change the file.'}
function tchips(){
 if(!tFilesBtn)return;
 const x=tcur(),anyDirty=tfiles().some(f=>f.dirty);
 tFilesBtn.classList.toggle('dirty',anyDirty);
 tFilesBtn.title=(x?'TXT: '+x.name:'TXT files')+' — click to switch or open (right-click a file to delete)';
}
function tskeleton(){tpanel.replaceChildren();const x=tcur();tTa=null;tStat=null;tFilesBtn=null;tSaveBtn=null;
 if(!x){
  const emp=mk('div','wbx-empty-box');
  emp.append(mk('p','','No TXT files open yet.'),B('Open TXT files',()=>tchoose(),{icon:'link',cls:'pri'}));
  tpanel.append(emp);fitPanel(tpanel);return;
 }
 const dock=mk('div','wbx-dock');
 tFilesBtn=B('',e=>openFilesPopup('txt',tFilesBtn,e),{icon:'file',cls:'sm wbx-fbtn',title:'TXT: '+x.name+' — click to switch or open (right-click a file to delete)'});
 tFilesBtn.id='txt-files-btn';tFilesBtn.setAttribute('aria-haspopup','menu');tFilesBtn.setAttribute('aria-expanded','false');
 tchips();
 if(!tbook.has(x.id)){
  const emp=mk('div','wbx-empty-box');
  emp.append(mk('p','',x.name+' needs permission after a browser restart.'),B('Reconnect '+x.name,async()=>{if(await tensure(x,true))tskeleton();else tchoose(x)},{icon:'refresh',cls:'pri'}));
  dock.append(tFilesBtn);
  tpanel.append(emp,dock);fitPanel(tpanel);return;
 }
 const bar=mk('div','wbx-bar wbt-bar'),sb=mk('label','wbx-search'),qi=mk('input');qi.type='search';qi.placeholder='Search '+x.name+'…';qi.value=tQuery;qi.setAttribute('aria-label','Search in file');tCnt=mk('small');sb.insertAdjacentHTML('afterbegin',ic.search);sb.firstChild.style.cssText='width:15px;height:15px;fill:none;stroke:var(--mut);stroke-width:2';sb.append(qi,tCnt);
 const ta=mk('textarea','wbt-area');tTa=ta;ta.value=tbook.get(x.id);ta.readOnly=!tEdit;ta.spellcheck=false;ta.style.fontSize=(13*(x.zoom||100)/100)+'px';ta.setAttribute('aria-label',x.name);
 const find=()=>{const q=tQuery.toLowerCase(),s=ta.value.toLowerCase();tHits=[];tHi=-1;if(q){let i=s.indexOf(q);while(i>=0&&tHits.length<5000){tHits.push(i);i=s.indexOf(q,i+q.length)}}tCnt.textContent=tQuery?tHits.length+' found':''};
 const step=d=>{if(!tHits.length)return;tHi=(tHi+d+tHits.length)%tHits.length;const i=tHits[tHi],line=ta.value.slice(0,i).split('\n').length-1;ta.focus();ta.setSelectionRange(i,i+tQuery.length);ta.scrollTop=Math.max(0,line*(parseFloat(getComputedStyle(ta).lineHeight)||20)-ta.clientHeight/2);tCnt.textContent=(tHi+1)+'/'+tHits.length};
 let tm=0;qi.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{tQuery=qi.value;find()},160)};qi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(qi.value!==tQuery){tQuery=qi.value;find()}step(e.shiftKey?-1:1)}};
 const setTZoom=v=>{x.zoom=Math.max(50,Math.min(250,Math.round(v/10)*10));ta.style.fontSize=(13*x.zoom/100)+'px';zl.textContent=x.zoom+'%';SAVE()};
 const zl=mk('button','wbx-zl',(x.zoom||100)+'%');zl.type='button';zl.title='Click to reset text size to 100%';zl.setAttribute('aria-label','Reset text size to 100%');zl.onclick=()=>setTZoom(100);
 const zgrp=mk('span','wbx-zgrp');zgrp.append(B('',()=>setTZoom((x.zoom||100)-10),{icon:'minus',cls:'sm',title:'Smaller text'}),zl,B('',()=>setTZoom((x.zoom||100)+10),{icon:'plus',cls:'sm',title:'Bigger text'}));
 const cp=B('',()=>copyText(ta.selectionStart!==ta.selectionEnd?ta.value.slice(ta.selectionStart,ta.selectionEnd):ta.value),{icon:'copy',cls:'sm',title:'Copy all'});
 const lab2=()=>{const tt=ta.selectionStart!==ta.selectionEnd?'Copy selection':'Copy all';cp.title=tt;cp.setAttribute('aria-label',tt)};ta.addEventListener('select',lab2);ta.addEventListener('click',lab2);ta.addEventListener('keyup',lab2);
 const eb=B('',()=>{tEdit=!tEdit;ta.readOnly=!tEdit;eb.classList.toggle('on',tEdit);eb.setAttribute('aria-pressed',String(tEdit));const tt=tEdit?'Finish editing':'Edit file';eb.title=tt;eb.setAttribute('aria-label',tt);tstatus()},{icon:'edit',cls:'sm'+(tEdit?' on':''),title:tEdit?'Finish editing':'Edit file'});
 eb.setAttribute('aria-pressed',String(tEdit));
 tSaveBtn=B('',()=>tsave(x),{icon:'save',cls:'sm pri wbx-save'+(x.dirty?' dirty':''),title:'Save text file (Ctrl+S)'});
 const tMore=B('',e=>{e.stopPropagation();const r=tMore.getBoundingClientRect();fileMenu({preventDefault(){},stopPropagation(){},clientX:r.left,clientY:r.bottom+6},[
  ['Open TXT files',()=>tchoose()],
  ['Reload from disk',()=>treload(x)],
  ['Save a copy',()=>dlBlob(ta.value,x.name.replace(/(\.[^.]*)?$/,'-copy$1'))],
  ['Unlink file',()=>tremove(x),true]
 ],tMore)},{icon:'more',cls:'sm',title:'More file actions'});
 tMore.id='txt-more-btn';tMore.setAttribute('aria-haspopup','menu');tMore.setAttribute('aria-expanded','false');
 bar.append(sb,B('',()=>step(-1),{icon:'up',cls:'sm',title:'Previous match'}),B('',()=>step(1),{icon:'down',cls:'sm',title:'Next match'}),mk('span','sp'),zgrp,mk('span','wbx-sep'),cp,eb,mk('span','wbx-sep'),tSaveBtn,tMore);
 dock.append(tFilesBtn);
 tStat=mk('div','wbx-status');tpanel.append(bar,ta,dock,tStat);
 ta.addEventListener('input',()=>{tbook.set(x.id,ta.value);x.dirty=true;tstatus();tchips();find();clearTimeout(ta._s);ta._s=setTimeout(SAVE,600)});
 ta.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&tEdit){e.preventDefault();tsave(x)}});
 find();tstatus();fitPanel(tpanel)}
async function topen(){hide();txtOn=true;tpanel.hidden=false;['ws','chats','ws-empty'].forEach(i=>{const n=$(i);if(n)n.hidden=true});ttab.classList.add('on');['pt-ws','pt-tools','pt-docs'].forEach(i=>$(i)?.classList.remove('on'));tSel=tSel||tfiles()[0]?.id||'';await tensure(tcur(),true);tskeleton()}
window.WorkbookExcel={open,getBook:id=>books.get(id),search(q){const words=q.toLowerCase().split(/\s+/).filter(Boolean),out=[];if(!words.length)return out;for(const x of files()){if(x.book&&!books.has(x.id)){books.set(x.id,x.book);if(!x.sheets)x.sheets=x.book.SheetNames.slice();if(!x.sheet)x.sheet=x.sheets[0];reindex(x);delete x.book}for(const[s,a,t]of idx.get(x.id)||[]){const title=x.name+' · '+s+' · '+a;if(words.every(w=>(title+' '+t).toLowerCase().includes(w))){out.push({id:x.id,sheet:s,cell:a,title,body:t});if(out.length>=500)return out}}for(const s of x.sheets||[])if(words.every(w=>(x.name+' '+s).toLowerCase().includes(w)))out.push({id:x.id,sheet:s,cell:'A1',title:x.name+' · '+s,body:'Open worksheet'})}return out}};
setInterval(()=>{if(!document.hidden&&(visible||txtOn))poll()},8000);addEventListener('focus',()=>{if(visible||txtOn)poll()});
window.WorkbookFeatureRefresh=()=>{decorate();dockPaint()};renderPages();
})();
