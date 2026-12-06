// Produktvorlagen (Name, Ziel, Merkmale), Stufe 7 Markt (Veröffentlichung, Vermarktung), Kundenfeedback (Fragebogen, QR, Einlesen, Handeingabe, Auswertung, KI) und Wirkung.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const LIBS=process.env.LIBS||'';
(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/projekte/resonanzsystem.json')));
const init=([w])=>{const store={'wissen-resonanz':w};window.__store=store;window.__q=[];window.__saved=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q)=>{window.__q.push(q);const t=q.includes('Rolle: Kundenstimme')?'## Kurzurteil\nVorläufig gut.\n## Was gut ankommt\n- Kurze Kapitel\n## Was verbessert werden sollte (nach Wichtigkeit)\n- Mehr Beispiele (2 Nennungen)\n## Nächste Schritte\n- Lektorat: Beispiele ergänzen':'## Weg\nOhne ISBN';return {text:t}};
sample.json=async q=>{window.__q.push(q);if(q.includes('neues Produkt an'))return {name:'Anker – Halt finden',ziel:'Leser finden Halt.',merkmale:['64 Seiten','Mit Übungen']};return {}};
const dl={save:async o=>{window.__saved.push({f:o.filename,t:typeof o.data==='string'?o.data:'blob:'+o.data.type})}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:n==='downloads'?dl:null}};
const res={};
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(n+': '+m.text())});
if(LIBS)await p.route('https://cdnjs.cloudflare.com/**',r=>r.fulfill({path:LIBS+'/qrcode-generator/qrcode.js',contentType:'text/javascript'}));
await p.addInitScript(init,[W]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);
const r={};r.steps=await p.$$eval('.steps button',e=>e.map(x=>x.querySelector('b').textContent+x.childNodes[1].textContent).join('|'));
// Vorlagen
await p.click('.steps [data-step="5"]');await p.click('[data-act=pick]');await p.waitForTimeout(50);
r.vorlagen=await p.$$eval('.pick [data-pvsel^="v_"]',e=>e.map(x=>x.childNodes[0].textContent));
await p.click('[data-pvsel="v_gemeinschaft"]');await p.waitForTimeout(50);
r.form={name:await p.inputValue('#pv-name'),ziel:(await p.inputValue('#pv-ziel')).slice(0,30),merk:(await p.inputValue('#pv-merk')).split('\n').length};
await p.fill('#pv-name','Gemeinsam stark');await p.click('[data-pvki]');await p.waitForTimeout(150);r.ki=await p.inputValue('#pv-merk');
await p.fill('#pv-name','Gemeinsam stark');await p.click('[data-pvok]');await p.waitForTimeout(100);
const st=await p.evaluate(()=>{const pr=__store.stand?null:null;return null});
r.angelegt=await p.$$eval('[data-pr][data-k=titel]',e=>e.map(x=>x.value).filter(v=>v==='Gemeinsam stark').length);
// Leistungsbild und Landkarte als Vorlagen
for(const v of ['v_leistung','v_landkarte']){await p.click('[data-act=pick]');await p.click(`[data-pvsel="${v}"]`);await p.click('[data-pvok]');await p.waitForTimeout(50)}
r.typen=await p.$$eval('[data-pr][data-k=typ]',e=>e.map(x=>x.value).filter(v=>v==='leistung'||v==='landkarte'));
// Cockpit-Steckbrief und Vermarktung nicht mehr im Cockpit
const id=await p.evaluate(()=>{const s=[...document.querySelectorAll('[data-pr][data-k=titel]')].find(x=>x.value==='Gemeinsam stark');return s.closest('tr').querySelector('[data-popen]').dataset.popen});
await p.click(`[data-popen="${id}"]`);await p.waitForTimeout(100);
r.steck=await p.inputValue('#sb-ziel').then(v=>v.length>10);r.rail=await p.$$eval('.rail button',e=>e.map(x=>x.dataset.cks).join(','));
await p.evaluate(()=>{const d=document.querySelector('#sbk');if(!d.open)d.querySelector('summary').click()});await p.waitForTimeout(30);await p.click(`[data-pvsave="${id}"]`);r.sbOffen=await p.$eval('#sbk',e=>e.open);await p.waitForTimeout(50);
// Stufe 7
await p.click('.steps [data-step="10"]');await p.waitForTimeout(150);
r.tabs=await p.$$eval('[data-mkt]',e=>e.map(x=>x.textContent).join('|'));r.prod=await p.$eval('#mk-prod',e=>e.selectedOptions[0].textContent);
r.veroeff=!!(await p.$('[data-ckai=veroeff]'));await p.click('[data-ckai=veroeff]');await p.waitForTimeout(150);
r.pult=await p.$eval('#pult h3',e=>e.textContent);
await p.click('[data-mkt=feedback]');await p.waitForTimeout(150);
r.fragen=await p.$$eval('[data-fq][data-fk=text]',e=>e.length);
await p.click('[data-fqadd=sterne]');await p.fill('#fq-9','Wie gut passt der Preis?');await p.waitForTimeout(700);
await p.click('[data-fbt=qr]');await p.waitForTimeout(50);r.ohneLink=await p.$eval('.fbqr',()=>true).catch(()=>false);
await p.fill('#fb-link','https://forms.gle/abc?code={code}');await p.click('[data-fbt=bogen]');await p.click('[data-fbt=qr]');await p.waitForTimeout(400);
r.qr=LIBS?await p.$eval('.fbqr svg',()=>true).catch(()=>false):'ohne LIBS';r.url=await p.$eval('.fbqr + .info',e=>e.textContent);
const code=await p.$eval('[data-fbt]',()=>document.querySelector('.f b[style]').textContent);
if(LIBS){await p.click('[data-fbdl=karte]');await p.waitForTimeout(100)}await p.click('[data-fbdl=bogen]');await p.waitForTimeout(100);
r.saved=await p.evaluate(()=>__saved.map(s=>s.f+(s.t.includes('<svg')?' +QR':'')+(s.t.includes('Wie gut passt der Preis')?' +Frage':'')));
// Einlesen (CSV wie aus Google Formulare)
await p.click('[data-fbt=antworten]');await p.waitForTimeout(50);
const csv=`Zeitstempel,Wie zufrieden bist du insgesamt mit „Gemeinsam stark“?,Wie hilfreich war der Inhalt für dich?,"Wie wahrscheinlich ist es, dass du „Gemeinsam stark“ weiterempfiehlst?",Was sollten wir besser machen?,Produktcode\n06.11.2026 10:00:00,5,4,10,"Mehr Beispiele, bitte",${code}\n07.11.2026 11:00:00,4,4,9,,${code}\n08.12.2026 12:00:00,2,3,4,Mehr Beispiele,${code}\n09.12.2026 12:00:00,5,5,10,,P-ANDERS`;
await p.fill('#fb-imp',csv);await p.click('[data-fbimpok]');await p.waitForTimeout(100);r.imp=await p.$eval('.kzmsg',e=>e.textContent);
await p.fill('#fb-imp',csv);await p.click('[data-fbimpok]');await p.waitForTimeout(100);r.imp2=await p.$eval('.kzmsg',e=>e.textContent);
// Handeingabe
await p.selectOption('#fbm-g','5');await p.selectOption('#fbm-nps','8');await p.fill('#fbm-bess','Größere Schrift');await p.click('[data-fbmok]');await p.waitForTimeout(100);r.man=await p.$eval('.kzmsg',e=>e.textContent);
await p.selectOption('#fbm-g','4');await p.selectOption('#fbm-nps','9');await p.click('[data-fbmok]');await p.waitForTimeout(100);
// Auswertung
await p.click('[data-fbt=auswertung]');await p.waitForTimeout(100);
r.kpi=await p.$$eval('.fbkpi strong',e=>e.map(x=>x.textContent).join('|'));r.ampel=await p.$eval('.fbkpi .amp small',e=>e.textContent);
r.charts=await p.$$eval('.fbq',e=>e.length);r.zeit=!!(await p.$('.fbzeit'));if(n==='m')await p.screenshot({path:path.join(require('os').tmpdir(),'markt_ausw_m.png'),fullPage:true});
await p.click('[data-fbki]');await p.waitForTimeout(200);r.analyse=await p.$eval('.rdoc',e=>e.textContent.slice(0,40));
await p.click('[data-fbtolek]');await p.waitForTimeout(700);
r.lek=await p.evaluate(id=>(__store['prod-'+id]||{stages:{}}).stages.lektorat?.briefing||'',id).then(t=>t.includes('Mehr Beispiele'));
r.kiInput=await p.evaluate(()=>{const q=__q.find(x=>x.includes('Rolle: Kundenstimme'));return !!q&&q.includes('Größere Schrift')&&q.includes('NPS')});
// Wirkung
await p.click('[data-mkt=wirkung]');await p.waitForTimeout(200);r.wirkung=await p.$$eval('.tbl tbody tr',e=>e.length);r.wirkAmp=await p.$$eval('.tbl span.amp',e=>e.map(x=>x.textContent.trim()).filter(t=>!/Zu wenig/.test(t)));
// gespeichert
await p.waitForTimeout(900);r.store=await p.evaluate(id=>({fb:(__store['fb-'+id]||{antworten:[]}).antworten.length,link:__store.stand.fbLink,vorlagen:(__store.stand.vorlagen||[]).length,ziel:!!JSON.stringify(__store.stand).includes('Acht Expertinnen')||!!JSON.stringify(__store.stand).includes('Leser finden Halt')}),id);
if(n==='m')await p.screenshot({path:path.join(require('os').tmpdir(),'markt_m.png'),fullPage:true});
res[n]=r;await p.close()}
console.log(JSON.stringify(res,null,1));console.log('errors',errs);await b.close()})();
