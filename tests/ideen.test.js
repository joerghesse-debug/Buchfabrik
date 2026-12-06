const {chromium}=require('playwright');const path=require('path');const pvAdd=async(p,t)=>{await p.evaluate(()=>document.querySelectorAll('.pick details').forEach(d=>d.open=true));await p.click(`[data-pvsel="t:${t}"]`);await p.waitForTimeout(30);await p.click('[data-pvok]');await p.waitForTimeout(30)};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text())});
await p.addInitScript(()=>{const store={};window.__store=store;window.__q=[];window.__dl=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const t=q.includes('Ideenpapier')?'## Kernidee\nRuhig verkaufen.\n## Für wen\nHandwerker':q.includes('Ordne die Sammlung')?'## Kerngedanken\n- Vertrauen':'[prüfen] Studie X';o&&o.onText&&o.onText({text:t});return {text:t}};
sample.json=async q=>{window.__q.push(q);if(q.includes('Vorher-Nachher-Liste'))return {paare:[{schmerz:'Druck',wunsch:'Ruhe'},{schmerz:'Absagen',wunsch:'Zusagen'}]};if(q.includes('Rechercheaufträge'))return {auftraege:[{art:'wissenschaft',frage:'Studien zu Vertrauen?'},{art:'mitbewerber',frage:'Was bietet Kreuter?'}]};if(q.includes('Schärfe Zielgruppe'))return {zielgruppe:'Handwerksbetriebe',persona:'Maria, 45',fragen:['Welche Region?']};if(q.includes('druckfertigen Text'))return {seiten:['## Neu','2','3','4','5','6','7','8'],hinweis:'ok'};return {}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:n==='downloads'?{save:async o=>{window.__dl.push({f:o.filename,size:o.data.size||o.data.length,text:o.data.text?await o.data.text():o.data})}}:null}});
await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);const r={};
r.steps=await p.$$eval('#steps button',e=>e.map(x=>x.querySelector('b').textContent+x.textContent.split('·')[0].slice(1)));
await p.click('.steps [data-step="3"]');await p.click('[data-act=newProj]');await p.waitForTimeout(100);
await p.fill('#i-p_name','Ruhig verkaufen');await p.fill('#i-p_idee','Ich helfe Handwerkern, ohne Druck zu verkaufen.');await p.fill('#id-zg','Handwerksbetriebe');
await p.click('[data-idai=kern]');await p.waitForTimeout(150);r.kernMsg=await p.$eval('.kzmsg',e=>e.textContent.slice(0,60));
await p.click('[data-idt=wandel]');await p.click('[data-idadd]');await p.fill('#id-s0','Ich hasse Kaltakquise');await p.fill('#id-w0','Kunden kommen von selbst');await p.click('[data-idai=wandel]');await p.waitForTimeout(150);r.paare=await p.$$eval('[data-idp$="|schmerz"]',e=>e.length);await p.fill('#id-v','Nach 8 Wochen verkaufst du ruhig.');
await p.click('[data-idt=sammeln]');for(const t of ['Gedanke eins','Gedanke zwei']){await p.fill('#id-note',t);await p.click('[data-idnadd=Gedanke]');await p.waitForTimeout(50)}
await p.setInputFiles('#id-file',path.join(__dirname,'fixtures/notiz.txt'));await p.waitForTimeout(400);await p.click('[data-idai=ordnen]');await p.waitForTimeout(150);r.notizen=await p.$eval('.kpi',e=>e.innerText.replace(/\n/g,' '));
await p.click('[data-idt=recherche]');await p.click('[data-idrart=praxis]');await p.fill('#id-rf','Welche Methoden wirken?');await p.click('[data-idradd]');await p.click('[data-idai=rvorschlag]');await p.waitForTimeout(150);
const ids=await p.$$eval('[data-idrki]',e=>e.map(x=>x.dataset.idrki));await p.click(`[data-idrki="${ids[0]}"]`);await p.waitForTimeout(150);await p.click(`[data-idrweb="${ids[1]}"]`);await p.click(`[data-idrok="${ids[0]}"]`);await p.waitForTimeout(50);
r.recherche=await p.$$eval('.ra .kzs',e=>e.map(x=>x.textContent));
await p.click('[data-idt=papier]');await p.fill('#id-pb','ruhiger Ansatz');await p.click('[data-idai=papier]');await p.waitForTimeout(150);
r.papierQ=await p.evaluate(()=>{const q=__q[__q.length-1];return ['Ich hasse Kaltakquise','Notiz aus Datei','Studie X','ruhiger Ansatz'].map(s=>q.includes(s))});
await p.fill('#id-pfb','kürzer');await p.click('[data-idai=papierrev]');await p.waitForTimeout(150);await p.click('[data-idpok]');await p.waitForTimeout(50);
r.reife=await p.$eval('.reife b',e=>e.textContent);r.weiter=!!(await p.$('.druck [data-step="4"]'));
if(n==='m')await p.screenshot({path:path.join(require('os').tmpdir(),'idee_m.png'),fullPage:true});else await p.screenshot({path:path.join(require('os').tmpdir(),'idee_d.png'),fullPage:true});
await p.click('.druck [data-step="4"]');await p.waitForTimeout(100);await p.click('[data-kzpap]');await p.waitForTimeout(50);r.kzBrief=await p.$eval('#kz-idee-b',e=>e.value.slice(0,20));
// Agenten bekommen Idee im Kontext
await p.click('[data-act=agent]');await p.waitForTimeout(150);r.ctxIdee=await p.evaluate(()=>__q[__q.length-1].includes('IDEE AUS DER IDEENWERKSTATT'));
// Produkt, Übersicht, Fassungen
await p.click('.steps [data-step="5"]');await p.click('[data-act=pick]');await pvAdd(p,'impuls');await p.waitForTimeout(150);r.ov=await p.$$eval('.ov .cell',e=>e.length);
await p.click('.ov .cell >> nth=1');await p.waitForTimeout(100);r.ovJump=await p.$eval('.kzh h3',e=>e.textContent);
await p.click('.steps [data-step="8"]');await p.waitForTimeout(300);await p.click('[data-act=bsp]');await p.waitForTimeout(300);await p.click('[data-act=agent]');await p.waitForTimeout(150);await p.click('[data-act=agent]');await p.waitForTimeout(500);
r.versionen=await p.$eval('#pult details summary',e=>e.textContent);await p.click('#pult details summary');await p.click('[data-verback="0"]');await p.click('[data-verback="0"]');await p.waitForTimeout(400);
await p.waitForTimeout(800);r.keys=await p.evaluate(()=>Object.keys(__store));r.restored=await p.evaluate(()=>{const k=Object.keys(__store).find(k=>k.startsWith('text-'));return k&&__store[k].seiten[0].slice(0,30)});r.msg=await p.$eval('#aout',e=>e.textContent.slice(0,80));
// Sicherung
await p.click('[data-bk="1"]');await p.waitForTimeout(100);await p.click('[data-act=bkexp]');await p.waitForTimeout(300);r.backup=await p.evaluate(()=>__dl.map(x=>x.f+' '+x.size));
const bkText=await p.evaluate(()=>__dl[0].text);require('fs').writeFileSync(path.join(require('os').tmpdir(),'bk.json'),bkText);
// Idee löschen, dann Sicherung zurückspielen
await p.click('[data-bk="0"]');await p.click('.steps [data-step="3"]');await p.waitForTimeout(100);await p.click('[data-pdrop]');await p.click('[data-pdrop]');await p.waitForTimeout(800);r.nachLoeschen=await p.evaluate(()=>({proj:__store.stand.projekte.length,ideen:Object.keys(__store).filter(k=>k.startsWith('ideen-')||k.startsWith('text-')||k.startsWith('prod-')).length}));
await p.click('[data-bk="1"]');await p.setInputFiles('#bk-file',path.join(require('os').tmpdir(),'bk.json'));await p.waitForTimeout(200);await p.click('[data-act=bkimp]');await p.click('[data-act=bkimp]');await p.waitForTimeout(600);r.bkMsg=await p.$eval('.kzmsg',e=>e.textContent.slice(0,40));
await p.click('[data-bk="0"]');await p.click('.steps [data-step="3"]');await p.waitForTimeout(300);r.zurueck=await p.$eval('h2',e=>e.textContent);r.reife2=await p.$eval('.reife b',e=>e.textContent);
r.width=await p.evaluate(()=>document.documentElement.scrollWidth);console.log(n,JSON.stringify(r))}
console.log('errors',errs);await b.close()})();
