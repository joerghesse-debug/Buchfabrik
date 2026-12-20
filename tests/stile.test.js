// Stilvorlagen: 15 Stile × Minibuch/Buch/Workbook, Übernehmen, Anpassen, eigene Gestaltung je Produkt, Rückgängig.
// FONTS=echt lädt die Google-Schriften wirklich (für Sichtprüfungen), sonst werden sie leer beantwortet.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const SHOTS=process.env.SHOTS||'';
(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/projekte/resonanzsystem.json')));
const init=([w])=>{const store={'wissen-resonanz':w};window.__store=store;window.__q=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const t='## Ergebnis\n- ok';o&&o.onText&&o.onText({text:t});return {text:t}};sample.json=async()=>({});
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:null}};
const res={};
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(n+': '+m.text())});
if(process.env.FONTS!=='echt')await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await p.addInitScript(init,[W]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);const r={};
for(const v of ['v_workbook','v_impuls']){await p.click('.steps [data-step="5"]');await p.waitForTimeout(50);await p.click('[data-act=pick]');await p.click(`[data-pvsel="${v}"]`);await p.click('[data-pvok]');await p.waitForTimeout(60)}
await p.click('.steps [data-step="2"]');await p.waitForTimeout(100);
r.karten=await p.$$eval('.stcard',e=>e.length);r.tabs=await p.$$eval('[data-stg]',e=>e.map(x=>x.textContent));
// Jede Vorlage: Detail öffnen, drei Beispielseiten dürfen nicht überlaufen
if(n==='d'){const ueber=[];let gesehen=0;
for(const g of ['mini','buch','work']){await p.click(`[data-stg=${g}]`);await p.waitForTimeout(40);
const ids=await p.$$eval('.stcard',e=>e.map(x=>x.dataset.sto));
for(const id of ids){await p.click(`[data-sto=${id}]`);await p.waitForTimeout(30);
const o=await p.$$eval('.stpages .sz-page',els=>els.map(el=>Satz.laeuftUeber(el)));gesehen+=o.length;o.forEach((x,i)=>{if(x)ueber.push(`${g}/${id}/S${i+1}`)});
if(SHOTS){await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await (await p.$('.stpages')).screenshot({path:path.join(SHOTS,`${g}-${id}.png`)})}}
}r.vorlagen=gesehen/3;r.ueberlauf=ueber}
// Übernehmen: Lotsenkarte als Buch für die Grundgestaltung
await p.click('[data-stg=buch]');await p.click('[data-sto=lotse]');await p.waitForTimeout(40);await p.click('[data-stw=lotse]');await p.waitForTimeout(60);
r.aktiv=await p.evaluate(()=>document.querySelector('.stakt > div > b').textContent);
r.pult=await p.$$eval('#pult .sz-page.st-lotse',e=>e.length);r.auftakt=await p.$$eval('#pult .sz-page.aseite .auft .atit',e=>e.map(x=>x.textContent));
r.feinGanz=await p.$$eval('[data-lg=kopf][aria-pressed=true]',e=>e.map(x=>x.dataset.lo));
// Anpassen
const vor=await p.$eval('#pult .sz-page',e=>e.getAttribute('style'));
await p.click('[data-sta="raum:weit"]');await p.click('[data-sta="papier:creme"]');await p.click('[data-sta="akzent:c3"]');await p.click('[data-sta="schrift:marke"]');await p.click('[data-sta="groesse:gross"]');await p.waitForTimeout(60);
const nach=await p.$eval('#pult .sz-page',e=>e.getAttribute('style'));
r.anpassung={geaendert:vor!==nach,akzent:nach.includes('--ak:var(--c3)'),papier:nach.includes('color-mix(in srgb,var(--c5)'),schrift:vor.includes("--f1:'Barlow'")&&!nach.includes("--f1:'Barlow'"),angepasst:await p.evaluate(()=>document.body.textContent.includes('angepasst'))};
await p.click('[data-lg=kopf][data-lo=band]');await p.waitForTimeout(40);r.feinKopf=await p.$$eval('#pult .sz-page .kopf.band',e=>e.length);
await p.click('[data-sta="auftakt:aus"]');await p.waitForTimeout(40);r.ohneAuftakt=await p.$$eval('#pult .auft',e=>e.length);
await p.click('[data-stauf]');await p.waitForTimeout(40);r.zurueck=await p.$eval('#pult .sz-page',e=>e.getAttribute('style').includes('--ak:var(--c2)'));
// Eigene Gestaltung für ein Produkt (Workbook)
const pid=await p.evaluate(()=>{const o=[...document.querySelectorAll('[data-stz] option')].find(o=>/Workbook/.test(o.textContent));return o&&o.value});
r.produktOption=!!pid;
if(pid){await p.selectOption('[data-stz]',pid);await p.waitForTimeout(60);r.gattungAuto=await p.$eval('[data-stg][aria-pressed=true]',e=>e.dataset.stg);
r.hinweis=await p.evaluate(()=>document.body.textContent.includes('nutzt die Grundgestaltung'));
await p.click('[data-sto=werkstatt]');await p.waitForTimeout(30);await p.click('[data-stw=werkstatt]');await p.waitForTimeout(60);
await p.waitForTimeout(900);r.produkt=await p.evaluate(id=>{const x=prodById(id);return {stil:x.gest&&x.gest.stil,g:x.gest&&x.gest.gattung,grund:__store.stand.layout.stil,satz:satzState(x).layout.stil}},pid);
await p.click('[data-stundo]');await p.waitForTimeout(40);r.undo=await p.evaluate(id=>!prodById(id).gest,pid);
await p.click('[data-sto=klar]');await p.waitForTimeout(30);await p.click('[data-stw=klar]');await p.waitForTimeout(40);await p.click('[data-stgrund]');await p.waitForTimeout(40);r.grund=await p.evaluate(id=>!prodById(id).gest,pid);
await p.selectOption('[data-stz]','');await p.waitForTimeout(40)}
if(n==='m'){await p.screenshot({path:path.join(os.tmpdir(),'stile_m.png'),fullPage:false});r.querScroll=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1)}
await p.waitForTimeout(900);r.store=await p.evaluate(()=>({stil:__store.stand.layout.stil,g:__store.stand.layout.gattung}));
res[n]=r;await p.close()}
console.log(JSON.stringify(res,null,1));
const d=res.d,m=res.m;
if(d.karten!==15)errs.push('15 Karten erwartet, '+d.karten);if(d.vorlagen!==45)errs.push('45 Vorlagen erwartet, '+d.vorlagen);if(d.ueberlauf.length)errs.push('Überlauf: '+d.ueberlauf.join(', '));
for(const [k,r] of Object.entries(res)){if(r.pult<3)errs.push(k+': Pult zeigt keine Stilseiten');if(r.aktiv!=='Lotsenkarte')errs.push(k+': aktiver Stil '+r.aktiv);if(!r.auftakt.length)errs.push(k+': kein Auftakt');if(!r.anpassung.geaendert||!r.anpassung.akzent||!r.anpassung.papier||!r.anpassung.schrift)errs.push(k+': Anpassung wirkt nicht');
if(!r.feinKopf)errs.push(k+': Feineinstellung wirkt nicht');if(r.ohneAuftakt)errs.push(k+': Auftakt lässt sich nicht abschalten');if(!r.zurueck)errs.push(k+': Zurücksetzen');
if(!r.produktOption)errs.push(k+': kein Workbook zur Auswahl');else{if(r.gattungAuto!=='work')errs.push(k+': Gattung nicht automatisch Workbook');if(r.produkt.stil!=='werkstatt'||r.produkt.grund!=='lotse'||r.produkt.satz!=='werkstatt')errs.push(k+': Produktgestaltung '+JSON.stringify(r.produkt));if(!r.undo)errs.push(k+': Rückgängig');if(!r.grund)errs.push(k+': Grundgestaltung')}
if(r.store.stil!=='lotse')errs.push(k+': nicht gespeichert')}
if(m.querScroll)errs.push('m: waagrechtes Scrollen');
console.log('errors',errs);await b.close()})();
