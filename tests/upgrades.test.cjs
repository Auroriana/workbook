const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

let server,browser,origin;
before(async()=>{
 const html=fs.readFileSync(path.join(__dirname,'..',process.env.WORKBOOK_HTML||'index.html'));
 server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end(html)});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
});
after(async()=>{await browser?.close();await new Promise(resolve=>server?.close(resolve))});

async function app(t,options={}){
 const context=await browser.newContext({viewport:{width:1440,height:1000},...options});
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 // Exercise offline editing without loading production Firebase or touching real accounts.
 await page.route('https://**/*',r=>r.abort());
 await page.goto(origin);
 if(await page.locator('#lk-off').count())await page.locator('#lk-off').click();
 else{await page.locator('#lk-pass').fill('test-password');await page.locator('#lk-pass2').fill('test-password');await page.locator('#lk-pass2').press('Enter')}
 await page.waitForFunction(()=>document.documentElement.classList.contains('unlocked'));
 await page.locator('#lock').waitFor({state:'hidden'});
 t.after(async()=>{await context.close();assert.deepEqual(errors,[],'No uncaught browser errors')});
 return page;
}

test('workbook upgrades integrate timer, board backgrounds, Excel search, and mixed ordering',async t=>{
 const p=await app(t);
 assert.equal(await p.evaluate(()=>WorkbookSounds.names.length),25);
 assert.equal(await p.evaluate(()=>WorkbookSounds.names.includes('Ako Ang Bagyo')),true);
 await p.evaluate(()=>{addWidget('timer')});
 assert.equal(await p.locator('.wb-timer').count(),1);
 await p.locator('.wb-timer').getByRole('button',{name:'Start countdown',exact:true}).click();
 assert.ok(await p.evaluate(()=>appData.pages.find(p=>p.widgetType==='timer').timer.end>Date.now()));
 await p.evaluate(()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Searchable pineapple',42]]),'Budget');appData.excelFiles=[{id:'test-xlsx',name:'Budget.xlsx',book:wb,sheet:'Budget'}];WorkbookExcel.open({id:'test-xlsx'})});
 await p.locator('#excel-edit-toggle').click();
 const cellB1=p.locator('td[data-r="0"][data-c="1"]');
 await cellB1.dblclick();
 await cellB1.fill('55');
 await cellB1.press('Enter');
 assert.equal(await p.evaluate(()=>WorkbookExcel.getBook('test-xlsx').Sheets.Budget.B1.v),55);
 await p.evaluate(()=>openSearch());await p.locator('#isl-q').fill('pineapple');
 await p.locator('.isl-hit').first().click();
 assert.equal(await p.locator('.wbx').first().isVisible(),true);
 assert.equal(await p.locator('td[data-r="0"][data-c="0"]').innerText(),'Searchable pineapple');
 await p.locator('#pt-tools').click();assert.equal(await p.locator('.wbx').first().isVisible(),false);
 await p.evaluate(()=>{closeTools();renderPages();appData.folders.push({id:'mixed-folder',bookId:appData.activeBookId,parentId:'',name:'Mixed folder'});renderChapters()});
 const grip=await p.locator('.fld-row[data-fid="mixed-folder"] .cgrip').boundingBox(),row=await p.locator('#chs > .chip-ch').first().boundingBox();await p.mouse.move(grip.x+grip.width/2,grip.y+grip.height/2);await p.mouse.down();await p.mouse.move(row.x+row.width/2,row.y+row.height-2,{steps:12});await p.mouse.up();
 const order=await p.locator('#chs > .fld,#chs > .chip-ch').evaluateAll(ns=>ns.map(n=>n.dataset.id||n.firstElementChild.dataset.fid));assert.ok(order.indexOf('mixed-folder')>0);
 await p.evaluate(()=>{const c=curChap();appData.containers.push({id:'collapse-test',chapterId:c.id,name:'Collapse test',x:1,y:1,w:80,h:60});renderPages()});
 const board=p.locator('[data-cid="collapse-test"]');
 await board.getByRole('button',{name:'Minimize board',exact:true}).click();
 assert.ok(await board.evaluate(n=>n.classList.contains('wb-collapsed')));
 assert.equal(await board.locator('.cgrip').count(),1);
 await p.evaluate(()=>setEdit(true));const old=await p.evaluate(()=>{const c=appData.containers.find(c=>c.id==='collapse-test');return {x:c.x,y:c.y}}),gr=await board.locator('.cgrip').boundingBox();await p.mouse.move(gr.x+gr.width/2,gr.y+gr.height/2);await p.mouse.down();await p.mouse.move(gr.x+gr.width/2+100,gr.y+gr.height/2+90,{steps:12});await p.mouse.up();assert.ok(await p.evaluate(o=>{const c=appData.containers.find(c=>c.id==='collapse-test');return c.x!==o.x||c.y!==o.y},old));await p.evaluate(()=>setEdit(false));
 await p.evaluate(()=>{openContainerModal(appData.containers.find(c=>c.id==='collapse-test'))});
 await p.locator('#container-modal').getByRole('button',{name:'Gradient',exact:true}).click();
 await p.locator('#container-modal').getByRole('button',{name:'Radial gradient',exact:true}).click();
 await p.locator('#container-modal').getByRole('button',{name:'Save',exact:true}).click();
 assert.match(await board.evaluate(n=>n.style.backgroundImage),/radial-gradient/);
});

test('collapsed board geometry closes gaps, restores height and displaces only its visible size',async t=>{
 const p=await app(t);
 const result=await p.evaluate(()=>{
  const cid=appData.activeChapterId;appData.pages=appData.pages.filter(p=>p.chapterId!==cid);appData.containers=appData.containers.filter(c=>c.chapterId!==cid);
  const a={id:'geom-a',chapterId:cid,name:'A',x:2,y:2,w:70,h:50},b={id:'geom-b',chapterId:cid,name:'B',x:2,y:54,w:70,h:50},c={id:'geom-c',chapterId:cid,name:'C',x:2,y:106,w:70,h:50},other={id:'geom-side',chapterId:cid,name:'Other lane',x:100,y:54,w:40,h:50};appData.containers.push(a,b,c,other);renderPages();
  collapseBoard(a,true);renderPages();const collapsed={h:a.h,stored:a.expandedHeight,b:b.y,c:c.y,other:other.y};
  collapseBoard(a,false);renderPages();const expanded={h:a.h,b:b.y,c:c.y};
  collapseBoard(a,true);renderPages();const target=b.y;placeItem(a,{x:b.x,y:target,w:a.w,h:a.h},'',false);renderPages();const delta=b.y-target,height=a.h;persistLocal();flushLocal();load();renderPages();const reloaded=appData.containers.find(x=>x.id==='geom-a');return {collapsed,expanded,delta,height,reloadedHeight:reloaded.h,expandedHeight:reloaded.expandedHeight};
 });
 assert.deepEqual(result.collapsed,{h:5.25,stored:50,b:9.25,c:61.25,other:54});assert.deepEqual(result.expanded,{h:50,b:54,c:106});assert.equal(result.delta,7.25);assert.equal(result.height,5.25);assert.equal(result.reloadedHeight,5.25);assert.equal(result.expandedHeight,50);
});

test('Excel starts read-only, double-click copies and edit mode gates changes',async t=>{
 const p=await app(t);
 await p.evaluate(()=>{const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['Copy this',10]]),'Sheet1');appData.excelFiles=[{id:'readonly',name:'Read.xlsx',book,sheet:'Sheet1'}];WorkbookExcel.open({id:'readonly'});window.copiedCell=null;copyText=async text=>{window.copiedCell=text;return true}});
 const cell=p.locator('td[data-r="0"][data-c="0"]');
 await cell.dblclick();
 assert.equal(await p.evaluate(()=>copiedCell),'Copy this');
 await p.locator('#excel-edit-toggle').click();
 await cell.dblclick();
 assert.equal(await cell.getAttribute('contenteditable'),'true');
 await cell.fill('Changed');
 await cell.press('Enter');
 await p.locator('#excel-edit-toggle').click();
 assert.equal(await p.evaluate(()=>WorkbookExcel.getBook('readonly').Sheets.Sheet1.A1.v),'Changed');
 await cell.dblclick();
 assert.equal(await p.evaluate(()=>copiedCell),'Changed');
});

test('island drags into dock and out again',async t=>{
 const p=await app(t);const dock=p.locator('#island-dock'),pill=p.locator('#isl-pill');
 async function dragTo(x,y){const r=await pill.boundingBox();await p.mouse.move(r.x+20,r.y+r.height/2);await p.mouse.down();await p.mouse.move(x,y,{steps:20});await p.mouse.up();}
 const d=await dock.boundingBox();await dragTo(d.x+d.width/2,d.y+d.height/2);assert.equal(await p.evaluate(()=>appData.settings.islandDock),true);
 await pill.dblclick();
 assert.equal(await p.evaluate(()=>appData.settings.islandDock),false);
 assert.equal(await p.locator('#isl-root').evaluate(n=>n.classList.contains('wb-docked')),false);
});

test('generateUpdatedHtmlString strips injected add-on DOM and preserves accessibility attributes',async t=>{
 const p=await app(t);
 const res=await p.evaluate(()=>{
  const html=generateUpdatedHtmlString();
  const modals=[...document.querySelectorAll('.ov > .modal')];
  const dialogs=modals.filter(m=>m.getAttribute('role')==='dialog'&&m.getAttribute('aria-modal')==='true');
  const widgetBtns=document.querySelectorAll('#add-hub-modal button.feat-thumb').length;
  return {
   hasDock:html.includes('id="island-dock"'),
   hasTopSave:html.includes('id="top-save-btn"'),
   hasExcelTab:html.includes('id="pt-excel"'),
   modalCount:modals.length,
   dialogCount:dialogs.length,
   widgetBtns,
  };
 });
 assert.equal(res.hasDock,false);
 assert.equal(res.hasTopSave,false);
 assert.equal(res.hasExcelTab,false);
 assert.equal(res.dialogCount,res.modalCount);
 assert.ok(res.widgetBtns>=9);
});
