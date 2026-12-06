// Modul Ansprache: Navigation (⚙ zwischen Gestaltung und Idee), Einstellungen, KI-Vorschlag, Wirkungscheck, Vorgaben in Texter- und Cockpit-Aufträgen, DISG-Box im Satz.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const pvAdd=async(p,t)=>{await p.evaluate(()=>document.querySelectorAll('.pick details').forEach(d=>d.open=true));await p.click(`[data-pvsel="t:${t}"]`);await p.waitForTimeout(30);await p.click('[data-pvok]');await p.waitForTimeout(30)};
(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/projekte/resonanzsystem.json')));
const init=([w,pre])=>{const store=pre||{'wissen-resonanz':w};window.__store=store;window.__q=[];
const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const t=q.includes('Prüfe den TEXT')?'## Wahrnehmung (VAKOG)\nvisuell: sehen':'## Ergebnis\n- ok';o&&o.onText&&o.onText({text:t});return {text:t}};
sample.json=async q=>{window.__q.push(q);if(q.includes('Rolle: Ansprache-Coach. Schlage'))return {vakog:{v:1,a:1,k:3,o:0,g:0},disg:{modus:'beides',fokus:['D']},motive:{B:0,A:3,S:2,F:0,W:0,E:1,G:3},nlp:['zukunft','reframe','quatsch'],staerke:'deutlich',formeln:{kapitel:'PAS',headline:'4U',klappentext:'AIDA',werbung:'AIDCA',social:'BAB',vortrag:'HELD'},begruendung:'Unternehmer wollen Ergebnisse.'};
if(q.includes('Texter im ResonanzDesigner'))return {seiten:['## Start\nText','b','c','d','e','f','g','[DISG] **D:** tu es **I:** erzähl **S:** plane **G:** prüfe'],hinweis:'ok'};return {}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:null}};
const res={};let saved=null;
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+': '+m.text())});
await p.addInitScript(init,[W,null]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);const r={};
r.title=await p.title();r.h1=await p.$eval('h1',e=>e.textContent);
r.nav=await p.$$eval('.steps button',e=>e.map(x=>x.querySelector('b').textContent+x.childNodes[1].textContent));
await p.click('.steps [data-step="9"]');await p.waitForTimeout(80);r.h2=await p.$eval('h2',e=>e.textContent);
r.navBtns=await p.$$eval('.nav [data-step]',e=>e.map(x=>x.dataset.step+':'+x.textContent));
await p.click('[data-anset="vakog.o"][data-anv="3"]');await p.waitForTimeout(30);
await p.click('[data-antab=disg]');await p.click('[data-andm=rotation]');await p.waitForTimeout(30);
await p.click('[data-antab=motive]');await p.click('[data-anset="motive.E"][data-anv="3"]');
await p.click('[data-antab=nlp]');await p.click('#anl-milton');
await p.click('[data-antab=formeln]');await p.selectOption('#anf-werbung','PASTOR');
await p.click('[data-antab=eigene]');r.fernrohr=await p.$eval('details.fmt pre',e=>e.textContent.slice(0,40)).catch(()=>'');
await p.click('[data-anenew]');await p.selectOption('#ane-kat','formel');await p.fill('#ane-name','Kompass-Formel');await p.fill('#ane-kurz','Standort → Ziel → Kurs → erster Schritt');await p.click('[data-anesave]');await p.waitForTimeout(30);
await p.click('[data-antab=formeln]');r.eigeneFormel=await p.$$eval('#anf-kapitel option',e=>e.map(x=>x.textContent).includes('Kompass-Formel'));await p.selectOption('#anf-kapitel',{label:'Kompass-Formel'});
// Texter: Kapitel 2 → DISG-Typ I zuerst
await p.click('.steps [data-step="5"]');await p.waitForTimeout(50);if(!await p.$('[data-popen]')){await p.click('[data-act=perMod]');await p.waitForTimeout(50)}
await p.click('.steps [data-step="8"]');await p.waitForTimeout(300);
await p.evaluate(()=>{const s=[...document.querySelectorAll('[data-kk],[data-kap],[data-k2]')];});
const kbtn=await p.$('[data-kk="1"]');if(kbtn){await kbtn.click();await p.waitForTimeout(100)}
await p.click('#pult [data-act=agent]');await p.waitForTimeout(500);
r.texter=await p.evaluate(()=>{const q=__q.filter(x=>x.includes('Texter im ResonanzDesigner')).pop()||'';return {da:!!q,kurz:q.includes('ZIELGRUPPENANSPRACHE'),olf:q.includes('Olfaktorisch stark'),disg:(q.match(/öffnet für den Typ (\w)/)||[])[1]||'',formel:q.includes('Kompass-Formel'),milton:q.includes('Milton'),fern:q.includes('FERNROHR')}});
// Cockpit Werbetext → PASTOR
await p.click('.steps [data-step="5"]');await p.click('[data-act=pick]');await pvAdd(p,'flyer');await p.waitForTimeout(50);
const fid=await p.evaluate(()=>[...document.querySelectorAll('[data-pr][data-k=typ]')].find(x=>x.value==='flyer').closest('tr').querySelector('[data-popen]').dataset.popen);await p.click(`[data-popen="${fid}"]`);await p.waitForTimeout(80);await p.click('[data-cks=inhalt]');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(150);
r.ck=await p.evaluate(()=>{const q=__q[__q.length-1];return {pastor:q.includes('PASTOR'),werbe:q.includes('(Werbetexte)')}});
// KI-Vorschlag
await p.click('.steps [data-step="9"]');await p.click('[data-anki=vorschlag]');await p.waitForTimeout(150);r.msg=await p.$eval('.kzmsg',e=>e.textContent.slice(0,60));
await p.click('[data-antab=wahrnehmung]');r.after=await p.evaluate(()=>({kOn:document.querySelector('[data-anset="vakog.k"][data-anv="3"]').getAttribute('aria-pressed')}));
await p.click('[data-antab=disg]');r.modus=await p.$eval('[data-andm][aria-pressed=true]',e=>e.textContent);
// DISG-Box in Gestaltung aktiv, Satz erkennt [DISG]
r.disgBox=await p.evaluate(()=>JSON.stringify(Satz.parse('[DISG] **D:** a **I:** b')[0].id));
// Wirkungscheck
await p.click('[data-antab=probe]');await p.fill('#an-probe','Stell dir vor, du siehst dein Ziel klar vor dir.');await p.click('[data-anki=pruef]');await p.waitForTimeout(150);r.check=await p.$eval('#anout',e=>e.textContent.slice(0,30));
r.checkPrompt=await p.evaluate(()=>__q[__q.length-1].includes('ANSPRACHE FÜR DIESE AUFGABE'));
// Pult-Agent im Schritt Ansprache
r.pult=await p.$eval('#pult h3',e=>e.textContent);
await p.click('.steps [data-step="2"]');await p.waitForTimeout(80);r.gbox=await p.$eval('#bx_disg',e=>e.checked).catch(()=>'fehlt');
await p.waitForTimeout(900);if(n==='d')saved=await p.evaluate(()=>JSON.parse(JSON.stringify(__store)));
if(n==='m'){await p.click('.steps [data-step="9"]');await p.click('[data-antab=motive]');await p.waitForTimeout(80);await p.screenshot({path:path.join(require('os').tmpdir(),'an_m.png'),fullPage:true})}
r.width=await p.evaluate(()=>document.documentElement.scrollWidth);res[n]=r;await p.close()}
const p=await b.newPage();p.on('pageerror',e=>errs.push('r: '+e.message));await p.addInitScript(init,[W,saved]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(600);
res.reload=await p.evaluate(()=>({an:!!__store.stand.ansprache,modus:__store.stand.ansprache.disg.modus,eigene:__store.stand.ansprache.eigene.length}));
console.log(JSON.stringify(res,null,1));console.log('errors',errs);await b.close()})();
