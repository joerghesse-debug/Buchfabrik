// Gestaltungsboards (Upload, Auslesen, A4-Board, Auswahl im Cockpit), eigene Formate und eigene Boxen.
// PDF-Teil braucht LIBS=/pfad/node_modules (pdfjs-dist lokal), sonst nur Bilder.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/projekte/resonanzsystem.json')));
const LIBS=process.env.LIBS?process.env.LIBS.replace(/\/?$/,'/'):'';
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==','base64');
const init=([w,pre])=>{const store=pre||{'wissen-resonanz':w};window.__store=store;window.__q=[];window.__img=[];window.__dl=[];window.__del=[];window.__blobs=window.__blobs||{};
const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const assets={upload:async(blob,o)=>{const id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');window.__blobs[id]=blob;return {id,url:'/_blob/'+id,sizeBytes:blob.size,contentType:(o&&o.type)||blob.type}},delete:async id=>{window.__del.push(id);return {deleted:true}},list:async()=>({assets:[],usage:{}})};
const f0=window.fetch;window.fetch=async(u,o)=>{const m=String(u).match(/\/_blob\/([0-9a-f]{32})/);if(m){const bl=window.__blobs[m[1]];return bl?new Response(bl):new Response('',{status:404})}return f0(u,o)};
const sample=async(q,o)=>{window.__q.push(q);if(o&&o.images)window.__img.push(o.images.length);const t=q.includes('Art Director der Buchfabrik. Du siehst')?'## Elemente\n- Icon „Anker“ | Bild 1 | Linie\n## Stil\nLinienicons':'## Ergebnis\n- ok';o&&o.onText&&o.onText({text:t});return {text:t}};
sample.json=async q=>{window.__q.push(q);return {}};sample.limits=async()=>({images:{maxCount:5,mediaTypes:['image/png','image/jpeg']}});
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:n==='assets'?assets:n==='downloads'?{save:async o=>{window.__dl.push({f:o.filename,data:String(o.data)});return {}}}:null}};
const res={};let saved=null,blobs=null;
const files=[{name:'anker.png',mimeType:'image/png',buffer:PNG},{name:'kompass.png',mimeType:'image/png',buffer:PNG}].concat(LIBS?[{name:'icons-board.pdf',mimeType:'application/pdf',buffer:fs.readFileSync(path.join(__dirname,'fixtures/test-ms.pdf'))}]:[]);
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(n+': '+m.text())});
if(LIBS)await p.route('https://cdnjs.cloudflare.com/**',r=>{const u=r.request().url();r.fulfill({path:LIBS+(u.includes('worker')?'pdfjs-dist/build/pdf.worker.min.js':'pdfjs-dist/build/pdf.min.js'),contentType:'text/javascript'})});
await p.addInitScript(init,[W,null]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);await p.click('.steps [data-step="1"]');await p.waitForTimeout(50);
const r={};await p.click('[data-bdnew=icons]');await p.waitForTimeout(80);
await p.setInputFiles('#bd-file',files);await p.waitForTimeout(LIBS?2500:600);
r.files=await p.$$eval('.bdf',e=>e.length);r.pdf=await p.$$eval('.bdf .bdpdf',e=>e.map(x=>x.textContent));r.msg=await p.$eval('.kzmsg',e=>e.textContent).catch(()=>'');
await p.fill('#bd-besch','Meine Linien-Icons für Workbooks');await p.waitForTimeout(900);
await p.click('[data-bdki]');await p.waitForTimeout(LIBS?2500:500);r.analyse=await p.$eval('#bd-analyse',e=>e.value.slice(0,30));r.imgs=await p.evaluate(()=>__img);
await p.click('[data-bdsheet]');await p.waitForTimeout(400);r.sheet=await p.evaluate(()=>{const d=__dl[__dl.length-1];return d?{f:d.f,img:(d.data.match(/data:image/g)||[]).length}:null});
// zweites Board: Logo
await p.click('[data-bdnew=logo]');await p.waitForTimeout(80);await p.setInputFiles('#bd-file',[{name:'logo.png',mimeType:'image/png',buffer:PNG}]);await p.waitForTimeout(500);
r.cards=await p.$$eval('.bdcard',e=>e.length);
// Gestaltung: Standard-Board, eigenes Format, eigene Box
await p.click('.steps [data-step="2"]');await p.waitForTimeout(80);const bid=await p.evaluate(()=>__store.boards.liste[0].id);await p.selectOption('#bw-icons',bid);
await p.click('[data-fmvor="2"]');await p.waitForTimeout(50);const fid=await p.$eval('[data-lg=format][data-lo^="f_"]',e=>e.dataset.lo);await p.click(`[data-lo="${fid}"]`);await p.waitForTimeout(80);r.pv=await p.$eval('#side h3, .pv h3, h3',e=>e.textContent).catch(()=>'');r.pvAll=await p.$$eval('h3',e=>e.map(x=>x.textContent).filter(t=>t.startsWith('Beispielseite')));
await p.click('[data-fmnew]');await p.fill('#fm-name','Lernkarte');await p.fill('#fm-w','74');await p.fill('#fm-h','105');await p.click('[data-fmsave]');await p.waitForTimeout(50);
r.formate=await p.$$eval('[data-lg=format]',e=>e.map(x=>x.textContent));
await p.click('[data-bxnew]');await p.fill('#bx-name','Kapitänsfrage');await p.fill('#bx-symbol','⚓');await p.fill('#bx-kuerzel','Kapitän');await p.click('[data-bxsave]');await p.waitForTimeout(50);
r.box=await p.evaluate(()=>{const c=document.querySelector('[id^="bx_b_"]');return {checked:!!(c&&c.checked),parse:JSON.stringify(Satz.parse('[KAPITAEN] Was würdest du tun?')[0])}});
// Format wieder auf A4, damit A2 löschbar wäre; Lernkarte im Produkt
await p.click('[data-lg=format][data-lo=a4]');
await p.click('.steps [data-step="5"]');await p.waitForTimeout(80);if(!await p.$('[data-popen]')){await p.click('[data-act=perMod]');await p.waitForTimeout(50)}
r.optgroup=await p.$eval('#pf0',e=>[...e.querySelectorAll('optgroup option')].map(o=>o.textContent));await p.selectOption('#pf0','Lernkarte');r.pfmap=await p.evaluate(()=>Satz.PRODUKTFORMAT['Lernkarte']&&Satz.FORMATE[Satz.PRODUKTFORMAT['Lernkarte']].w);
// Cockpit: Board für eine Station wählen
const pid=await p.$eval('[data-popen]',e=>e.dataset.popen);await p.click(`[data-popen="${pid}"]`);await p.waitForTimeout(100);await p.click('[data-cks=cover]').catch(()=>{});await p.waitForTimeout(50);
await p.click(`[data-ckbd="${bid}"]`);await p.waitForTimeout(50);await p.click('[data-ckai]');await p.waitForTimeout(200);
r.prompt=await p.evaluate(()=>{const q=__q[__q.length-1]||'';return {station:q.includes('GEWÄHLTE BOARDS')&&q.includes('Icon „Anker“'),std:q.includes('STANDARD-BOARDS')}});
r.coverLogo=await p.$$eval('.rcover .rlogo',e=>e.length).catch(()=>0);
// Format löschen, solange genutzt: gesperrt
await p.click('.steps [data-step="2"]');await p.waitForTimeout(50);const lk=await p.evaluate(()=>[...document.querySelectorAll('[data-fmdel]')].find(b=>b.closest('tr').textContent.includes('Lernkarte')).dataset.fmdel);await p.click(`[data-fmdel="${lk}"]`);r.fmBlocked=await p.$eval('.kzmsg',e=>e.textContent);
// Datei und Board löschen
await p.click('.steps [data-step="1"]');await p.waitForTimeout(50);await p.click(`[data-bdopen="${bid}"]`);await p.waitForTimeout(50);await p.click('[data-bdfdel="0"]');await p.click('[data-bdfdel="0"]');await p.waitForTimeout(100);r.afterDel=await p.$$eval('.bdf',e=>e.length);r.del=await p.evaluate(()=>__del.length);
await p.waitForTimeout(1000);if(n==='d'){saved=await p.evaluate(()=>JSON.parse(JSON.stringify(__store)))}
if(n==='m'){await p.screenshot({path:path.join(require('os').tmpdir(),'bd_m.png'),fullPage:true});await p.click('.steps [data-step="2"]');await p.waitForTimeout(80);await p.screenshot({path:path.join(require('os').tmpdir(),'eo_m.png'),fullPage:true})}
r.width=await p.evaluate(()=>document.documentElement.scrollWidth);res[n]=r;await p.close()}
// Neustart
const p=await b.newPage({viewport:{width:1280,height:1000}});p.on('pageerror',e=>errs.push('r: '+e.message));await p.addInitScript(init,[W,saved]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(600);
await p.click('.steps [data-step="2"]');await p.waitForTimeout(80);res.reload=await p.evaluate(()=>({formate:[...document.querySelectorAll('[data-lg=format]')].map(x=>x.textContent),box:Satz.BOXKEYS.KAPITAEN||'',bwahl:document.querySelector('#bw-icons')&&document.querySelector('#bw-icons').value!==''}));
await p.click('.steps [data-step="1"]');await p.waitForTimeout(50);await p.click('[data-bdopen]');await p.click('[data-bddel]');await p.click('[data-bddel]');await p.waitForTimeout(300);res.reload.boards=0;res.reload.after=await p.evaluate(()=>({cards:document.querySelectorAll('.bdcard').length,store:__store.boards.liste.length}));
console.log(JSON.stringify(res,null,1));console.log('errors',errs);await b.close()})();
