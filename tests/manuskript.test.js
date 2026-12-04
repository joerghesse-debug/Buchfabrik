const {chromium}=require('playwright');const fs=require('fs'),path=require('path');(async()=>{const b=await chromium.launch();const errs=[];const L=(process.env.LIBS||path.join(__dirname,'node_modules'))+'/';
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.route('https://cdnjs.cloudflare.com/**',r=>{const u=r.request().url();const f=u.includes('mammoth')?L+'mammoth/mammoth.browser.min.js':u.includes('worker')?L+'pdfjs-dist/build/pdf.worker.min.js':L+'pdfjs-dist/build/pdf.min.js';r.fulfill({body:fs.readFileSync(f),contentType:'application/javascript'})});
await p.addInitScript(()=>{const store={stand:{mandant:{name:'J',wer:'w'},brand:{farben:[]},layout:{},projekte:[{id:'p1',name:'P',idee:'i',module:['Anker'],produkte:[{id:'b1',typ:'impuls',modul:'Anker',titel:'Impulsbuch Anker',format:'DIN A5',preis:7.9},{id:'k1',typ:'kurs',modul:'',titel:'Kurs',format:'Video-Kurs',preis:297}],sketche:[]}],aktiv:'p1',step:5}};window.__store=store;window.__q=[];
const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const t='## Was da ist\n- viel';o&&o.onText&&o.onText({text:t});return {text:t}};sample.json=async q=>{window.__q.push(q);if(q.includes('Ordne die Abschnitte'))return {zuordnung:[{i:0,kapitel:'1'},{i:1,kapitel:'2'},{i:2,kapitel:'9'}],hinweis:'Kapitel 4-8 fehlen.'};return {seiten:['## A','b','c','d','e','f','g','h'],hinweis:'ok'}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:null}});
await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);const r={};
await p.click('[data-popen="b1"]');await p.waitForTimeout(150);r.st=await p.$eval('.kzh h3',e=>e.textContent);
await p.setInputFiles('#ms-file',[__dirname+'/fixtures/test-ms.docx',__dirname+'/fixtures/test-ms.pdf']);await p.waitForTimeout(2500);
r.msg=await p.$eval('.kzmsg',e=>e.textContent).catch(()=>'-');r.kpi=await p.$eval('.kpi',e=>e.innerText.replace(/\n/g,' '));r.titles=await p.$$eval('.msi b',e=>e.map(x=>x.textContent));
await p.fill('#ms-paste','# Kapitel 5 Hafen\nAnkommen ist ein Prozess.');await p.click('[data-msadd]');await p.waitForTimeout(300);
await p.click('[data-mszu]');await p.waitForTimeout(300);r.zu=await p.$$eval('[data-mszuo]',e=>e.map(x=>x.value));r.zmsg=await p.$eval('.kzmsg',e=>e.textContent);
await p.selectOption('#ms-zu-3','1');await p.waitForTimeout(800);
await p.click('[data-msopen="1"]');r.pre=await p.$eval('.msi pre',e=>e.textContent.slice(0,40));
await p.fill('#ck-b-vorlage','Kern behalten');await p.click('[data-ckai=vorlage]');await p.waitForTimeout(200);r.anaQ=await p.evaluate(()=>{const q=__q[__q.length-1];return q.includes('GLIEDERUNG DES MANUSKRIPTS')&&q.includes('Werte tragen uns')&&q.includes('VORHANDENES MANUSKRIPT')});
if(n==='m')await p.screenshot({path:path.join(require('os').tmpdir(),'ms_m.png'),fullPage:true});else await p.screenshot({path:path.join(require('os').tmpdir(),'ms_d.png'),fullPage:true});
r.store=await p.evaluate(()=>({idx:__store['ms-b1']&&__store['ms-b1'].abschnitte.map(a=>a.zu),chunks:__store['ms-b1']&&__store['ms-b1'].chunks,c0:__store['ms-b1-0']&&__store['ms-b1-0'].texte.length}));
// Texter for chapter 1 uses Vorlage
await p.click('.steps [data-step="8"]');await p.waitForTimeout(300);await p.click('[data-act=agent]');await p.waitForTimeout(300);r.texterQ=await p.evaluate(()=>{const q=__q[__q.length-1];return [q.includes('VORLAGE: VORHANDENER TEXT DES AUTORS'),q.includes('Wo stehe ich'),q.includes('Erster PDF-Absatz'),!q.includes('Werte tragen')]});
// Kapitelwerkstatt exposé
await p.click('.steps [data-step="7"]');await p.waitForTimeout(200);
// non-book: kurs inhalt
await p.click('.steps [data-step="5"]');await p.click('[data-popen="k1"]');await p.waitForTimeout(150);await p.fill('#ms-paste','Kursidee: drei Module über Akquise.');await p.click('[data-msadd]');await p.waitForTimeout(200);
await p.click('[data-cks=inhalt]');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(200);r.kursQ=await p.evaluate(()=>__q[__q.length-1].includes('drei Module über Akquise'));
// reload persists
await p.reload();await p.waitForTimeout(600);
r.width=await p.evaluate(()=>document.documentElement.scrollWidth);console.log(n,JSON.stringify(r))}
console.log('errors',errs);await b.close()})();
