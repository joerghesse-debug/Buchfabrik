// Markenkommunikation: Produkt übernimmt sie, passt sie individuell an, 4 DISG-Fassungen; Prompts nutzen die Kommunikation des Produkts.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/projekte/resonanzsystem.json')));
const init=([w])=>{const store={'wissen-resonanz':w};window.__store=store;window.__q=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const t='# Headline\nUnterzeile: x\n- a\nAufruf: los';o&&o.onText&&o.onText({text:t});return {text:t}};sample.json=async()=>({});
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:null}};
const sb=p=>p.evaluate(()=>{const d=document.querySelector('#sbk');if(d&&!d.open)d.querySelector('summary').click()});
const last=p=>p.evaluate(()=>__q[__q.length-1]);
const res={};
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(n+': '+m.text())});
await p.addInitScript(init,[W]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);const r={};
r.step=await p.$eval('.steps [data-step="9"]',e=>e.textContent);
await p.click('.steps [data-step="9"]');await p.waitForTimeout(80);r.h2=await p.$eval('#form h2',e=>e.textContent);
await p.click('.steps [data-step="5"]');await p.click('[data-act=pick]');await p.click('[data-pvsel="v_rollup"]');await p.fill('#pv-name','Messe-Rollup');await p.click('[data-pvok]');await p.waitForTimeout(60);
const id=await p.evaluate(()=>{const s=[...document.querySelectorAll('[data-popen]')];return s[s.length-1].dataset.popen});await p.click(`[data-popen="${id}"]`);await p.waitForTimeout(80);
await sb(p);r.standard=await p.$eval('[data-pkan=marke]',e=>e.getAttribute('aria-pressed'));
// individuell anpassen: DISG ganz für Typ G
await p.click('[data-pkan=eigen]');await p.waitForTimeout(100);r.edit=await p.$eval('#form h2',e=>e.textContent);r.banner=!!(await p.$('.anprod'));
await p.click('[data-antab=disg]');await p.waitForTimeout(50);
r.typBtn=await p.evaluate(()=>{const b=[...document.querySelectorAll('#form button')].find(x=>x.textContent.startsWith('Ganz für einen Typ'));if(b)b.click();return !!b});await p.waitForTimeout(60);
r.gBox=await p.evaluate(()=>{const c=[...document.querySelectorAll('#form input[type=checkbox]')].find(x=>x.closest('label')&&x.closest('label').textContent.includes('G · '));if(c)c.click();return !!c});await p.waitForTimeout(60);
await p.click('[data-anback]');await p.waitForTimeout(100);r.zurueck=await p.$eval('#ck-prod',e=>e.selectedOptions[0].textContent);
await sb(p);r.info=await p.$$eval('#sbk .info',e=>e.map(x=>x.textContent).join(' | ').slice(-160));
await p.click('[data-cks=inhalt]');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(250);
r.promptG=(await last(p)).includes('GESAMTE Text ist für den Typ G');
// 4 DISG-Fassungen
await sb(p);await p.click('[data-disg4]');await p.waitForTimeout(100);
r.disgMsg=await p.$eval('.kzmsg',e=>e.textContent.slice(0,40));r.fassungen=await p.$$eval('#ck-prod option',e=>e.map(x=>x.textContent).filter(t=>t.includes('Fassung')).length);
const fid=await p.evaluate(()=>[...document.querySelectorAll('#ck-prod option')].find(o=>o.textContent.includes('Fassung I')).value);
await p.selectOption('#ck-prod',fid);await p.waitForTimeout(80);await p.click('[data-cks=inhalt]');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(250);
r.promptI=(await last(p)).includes('GESAMTE Text ist für den Typ I');
// zurück zur Marke (zweimal tippen)
await sb(p);await p.click('[data-pkan=marke]');await p.waitForTimeout(50);r.arm=!!(await p.$('#sbk .gate'));await sb(p);await p.click('[data-pkan=marke]');await p.waitForTimeout(50);
await p.click('[data-cks=inhalt]');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(250);r.promptMarke=!(await last(p)).includes('GESAMTE Text');
await p.click('.steps [data-step="9"]');await p.waitForTimeout(80);r.h2b=await p.$eval('#form h2',e=>e.textContent);
await p.waitForTimeout(900);r.side=await p.evaluate(()=>Object.keys(__store).filter(k=>k.startsWith('xp-')&&__store[k].ansprache).length);r.brandTyp=await p.evaluate(()=>__store.stand.ansprache?__store.stand.ansprache.disg.modus:'(Standard)');
if(n==='m')await p.screenshot({path:path.join(require('os').tmpdir(),'komm_m.png'),fullPage:true});
res[n]=r;await p.close()}
console.log(JSON.stringify(res,null,1));console.log('errors',errs);await b.close()})();
