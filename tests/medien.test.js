// Kostenlose Impulse (PDF), Präsentationsformate (Zoom, Video, Flipchart, Selbstlesen), Roll-Up, Seminar-Ableitungen.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const LIBS=process.env.LIBS||'';
(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/projekte/resonanzsystem.json')));
const init=([w])=>{const store={'wissen-resonanz':w};window.__store=store;window.__q=[];window.__saved=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const T={gratis:'# 7 Tipps für ruhige Entscheidungen\nUnterzeile: Was du heute schon tun kannst\nEinleitung: Für alle, die sich im Kreis drehen.\n'+[1,2,3,4,5,6,7].map(i=>`## ${i}. Tipp Nummer ${i}\nText: Tu dies.\nBeispiel: So.`).join('\n')+'\nFazit: Klein anfangen.\nAngebot: Im Seminar üben wir das.\nAufruf: Buch dir einen Platz\nKontakt: Max · max.de',
folien:'# Start\n- Punkt A\n- Punkt B\nNotiz: Hallo zusammen\n---\n# Zweite\n- C\nBild: Skizze Anker\nNotiz: Weiter',rollup:'# Halt finden\nUnterzeile: Mit dem ResonanzSystem\n- Klarheit\n- Ruhe\nBild: Foto am Hafen\nAufruf: Jetzt Termin\nKontakt: max.de'};
const sample=async(q,o)=>{window.__q.push(q);const k=q.includes('Gratis')||q.includes('Impuls (PDF)')||q.includes('Tipps für')?'gratis':q.includes('Roll-Up')?'rollup':q.includes('Präsentation')?'folien':'';const t=T[k]||'## Ergebnis\n- ok';o&&o.onText&&o.onText({text:t});return {text:t}};sample.json=async()=>({});
const dl={save:async o=>{window.__saved.push({f:o.filename,t:typeof o.data==='string'?o.data:''})}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:n==='downloads'?dl:null}};
const res={};
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(n+': '+m.text())});
if(LIBS)await p.route('https://cdnjs.cloudflare.com/**',r=>r.fulfill({path:LIBS+'/qrcode-generator/qrcode.js',contentType:'text/javascript'}));
await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await p.addInitScript(init,[W]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);const r={};
const neu=async v=>{await p.click('.steps [data-step="5"]');await p.waitForTimeout(50);await p.click('[data-act=pick]');await p.click(`[data-pvsel="${v}"]`);await p.click('[data-pvok]');await p.waitForTimeout(60);const id=await p.evaluate(()=>{const s=[...document.querySelectorAll('[data-popen]')];return s[s.length-1].dataset.popen});await p.click(`[data-popen="${id}"]`);await p.waitForTimeout(80);await p.click('[data-cks=inhalt]');await p.waitForTimeout(50);return id};
await p.click('.steps [data-step="5"]');await p.click('[data-act=pick]');r.gruppen=await p.$$eval('.pick .f h4',e=>e.map(x=>x.textContent));await p.click('[data-act=pick]');
// Kostenloser Impuls
await neu('v_tipps');r.gname=await p.$eval('#g-name',()=>true);await p.click('[data-gnset="Lotsenbrief"]');await p.waitForTimeout(30);
await p.fill('#g-cta','https://termin.example.de');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(500);
r.gratis={items:await p.$$eval('.rgratis .it',e=>e.length),name:await p.$eval('.rgratis header small',e=>e.textContent),cta:await p.$eval('.rgratis .auf',e=>e.textContent),qr:LIBS?await p.$eval('.rgratis .qr svg',()=>true).catch(()=>false):'ohne LIBS'};
if(n==='d')await (await p.$('.rgratis')).screenshot({path:path.join(require('os').tmpdir(),'gratis.png')});r.gPrompt=await p.evaluate(()=>{const q=__q[__q.length-1];return q.includes('7 Tipps für')&&q.includes('genau 7 Blöcke')});
await p.selectOption('#g-form','checkliste');await p.waitForTimeout(60);r.gCheck=await p.$eval('details.fmt pre',e=>e.textContent.includes('- [ ]'));
await p.click('[data-ckdlh=inhalt]');await p.waitForTimeout(100);r.gSaved=await p.evaluate(()=>{const s=__saved[__saved.length-1];return s.f+(s.t.includes('size:A4')?' A4':'')});
r.typName=await p.evaluate(()=>document.querySelector('#ck-prod').selectedOptions[0].textContent);
// Zoom-Vortrag
await neu('v_zoom');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(300);
r.zoom={cam:await p.$$eval('.rslides.bu-zoom .cam',e=>e.length),prompt:await p.evaluate(()=>__q[__q.length-1].includes('rechte Drittel'))};
if(n==='d')await (await p.$('.rslides')).screenshot({path:path.join(require('os').tmpdir(),'zoom.png')});await p.click('[data-buehne=flipchart]');if(n==='d'){await p.waitForTimeout(60);await (await p.$('.rslides')).screenshot({path:path.join(require('os').tmpdir(),'flip.png')})}await p.waitForTimeout(60);r.flip=await p.$$eval('.rslides.bu-flipchart .sli',e=>e.length);
await p.click('[data-buehne=selbst]');await p.waitForTimeout(60);r.selbst=await p.$$eval('.rslides.bu-selbst .erk',e=>e.length);
await p.click('[data-buehne=video]');await p.waitForTimeout(60);r.video=await p.$$eval('.rslides.bu-video small b',e=>e.length);
await p.click('[data-ckdlh=inhalt]');await p.waitForTimeout(100);r.fSaved=await p.evaluate(()=>{const s=__saved[__saved.length-1];return s.f+(s.t.includes('.cam span{display:none}')?' ohne Kameralabel':'')});
// Roll-Up
await neu('v_rollup');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(300);r.rollup=await p.$eval('.rrollup b',e=>e.textContent);
// Seminar: Ableitungen
await neu('v_seminar');r.derive=await p.$$eval('[data-ckder]',e=>e.map(x=>x.dataset.ckder));await p.click('[data-ckder="folien:flipchart"]');await p.waitForTimeout(100);
r.abgeleitet=await p.evaluate(()=>document.querySelector('#ck-prod').selectedOptions[0].textContent);r.abgBuehne=await p.$eval('[data-buehne=flipchart]',e=>e.getAttribute('aria-pressed'));
if(n==='m')await p.screenshot({path:path.join(require('os').tmpdir(),'medien_m.png'),fullPage:true});
await p.waitForTimeout(900);r.store=await p.evaluate(()=>({gname:__store.stand.mandant.gratisName,buehnen:__store.stand.projekte.flatMap(p=>p.produkte).map(x=>x.buehne).filter(Boolean)}));
res[n]=r;await p.close()}
console.log(JSON.stringify(res,null,1));console.log('errors',errs);await b.close()})();
