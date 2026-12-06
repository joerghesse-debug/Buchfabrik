const {chromium}=require('playwright');const fs=require('fs');const pvAdd=async(p,t)=>{await p.evaluate(()=>document.querySelectorAll('.pick details').forEach(d=>d.open=true));await p.click(`[data-pvsel="t:${t}"]`);await p.waitForTimeout(30);await p.click('[data-pvok]');await p.waitForTimeout(30)};
(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(require('path').resolve(__dirname,'../config')+'/projekte/resonanzsystem.json'));
const R={flyer:'# Volle Auftragsbücher\nUnterzeile: Seminar für Selbstständige\n- Klarer Plan\n- Mehr Wunschkunden\nAngebot: 1 Tag, 490 €\nAufruf: Jetzt Platz sichern\nKontakt: joerghesse.de',
poster:'# Der Weg zum Wunschkunden\nUnterzeile: in 5 Schritten\n1. Standort | Energie prüfen\n2. Werte | was trägt\n3. Ziel | wohin\nMerksatz: Erst der Standort, dann der Kurs.',
folien:'# Willkommen\n- Punkt A\n- Punkt B\nNotiz: Hallo sagen\n---\n# Zweite Folie\n- C\nBild: Leuchtturm',
tages:'## Tag 1 · Anker\nHeute zählt dein Standort.\nFrage: Wo stehst du?\n## Tag 2 · Kompass\nWerte tragen.\nFrage: Was trägt dich?',
markt:'## Vergleichsprodukte\n- X (prüfen)\n## Empfehlung\nTitel A',cover:'# Anker\nUntertitel: Standort finden\nAutor: Jörg Hesse\nMotiv: Boot vor Anker\nRückentext: Ein Buch über ...\nSeiten: 64'};
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(([w,R])=>{const store={'wissen-resonanz':w};window.__store=store;window.__q=[];window.__dl=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const k=Object.keys(R).find(k=>q.includes('__'+k))||'';let t='## Ergebnis\n- ok';if(q.includes('Erstelle den vollständigen Inhalt')){t=q.includes('Flyer“')||q.includes('PRODUKT: Flyer')?R.flyer:q.includes('PRODUKT: Poster')?R.poster:q.includes('PRODUKT: Vortragsfolien')?R.folien:q.includes('PRODUKT: Tagesimpulse')?R.tages:'## Ablauf\n- 10:00 Start'}else if(q.includes('Cover-Konzept'))t=R.cover;else if(q.includes('Markt- und Titelanalyse'))t=R.markt;o&&o.onText&&o.onText({text:t});return {text:t}};sample.json=async(q)=>{window.__q.push(q);return {}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:n==='downloads'?{save:async o=>{window.__dl.push({f:o.filename,len:String(o.data).length,head:String(o.data).slice(0,120)});return {}}}:null}},[W,R]);
await p.goto('file://'+require('path').resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);
await p.click('.steps [data-step="5"]');
await p.click('[data-act=perMod]');await p.click('[data-act=perMod]');await p.waitForTimeout(50);
const nAfter=await p.evaluate(()=>document.querySelectorAll('[data-popen]').length);const msg=await p.$eval('.kzmsg',e=>e.textContent);
// create duplicates manually and dedupe
await p.evaluate(()=>{});
await p.click('[data-act=pick]');const groups=await p.$$eval('.pick h4',e=>e.map(x=>x.textContent));
for(const t of ['flyer','poster','folien','tages','webinar','kurs','seminar']){if(!(await p.$('.pick')))await p.click('[data-act=pick]');await pvAdd(p,t);await p.waitForTimeout(30)}
const types=await p.$$eval("[data-pr][data-k=typ]",e=>e.map(x=>x.value));console.log(types.join(","));const nTotal=await p.evaluate(()=>document.querySelectorAll('[data-popen]').length);
if(n==='m')await p.screenshot({path:require('path').join(require('os').tmpdir(),'pr_m.png'),fullPage:true});
const res={nAfter,msg,groups,nTotal};
for(const t of ['flyer','poster','folien','tages','webinar','seminar']){await p.click(".steps [data-step=\"5\"]");await p.waitForTimeout(50);
 const id=await p.evaluate(t=>{const s=document.querySelectorAll('[data-pr][data-k=typ]');for(const x of s)if(x.value===t)return x.closest('tr').querySelector('[data-popen]').dataset.popen},t);
 if(!await p.$(`[data-popen="${id}"]`))await p.click('.steps [data-step="5"]');
 await p.click(`[data-popen="${id}"]`);await p.waitForTimeout(80);
 await p.click('[data-cks=inhalt]');await p.fill('#ck-b-inhalt','Briefing '+t);await p.click('[data-ckai=inhalt]');await p.waitForTimeout(120);
 const prev=await p.$eval('.prev',e=>e.innerText.slice(0,60)).catch(()=>'-');
 await p.fill('#ckfb-inhalt','kürzer');await p.click('[data-ckrev=inhalt]');await p.waitForTimeout(100);const revOk=await p.evaluate(()=>__q[__q.length-1].includes('RÜCKMELDUNG DES AUTORS: kürzer'));
 await p.click('[data-ckok=inhalt]');await p.waitForTimeout(50);const chip=await p.$eval('.kzh .kzs',e=>e.textContent);
 const btns=await p.$$eval('.rev button',e=>e.map(x=>x.textContent));
 if(t==='folien'){await p.click('[data-ckdlh=inhalt]');await p.waitForTimeout(50)}
 if(t==='tages'){await p.click('[data-ckcsv]');await p.waitForTimeout(50)}
 if(t==='flyer'&&n==='d')await p.screenshot({path:require('path').join(require('os').tmpdir(),'ck_flyer.png')});if(t==='poster')await p.screenshot({path:require('path').join(require('os').tmpdir(),`ck_poster_${n}.png`),fullPage:true});if(t==='folien'&&n==='d')await p.screenshot({path:require('path').join(require('os').tmpdir(),'ck_folien.png'),fullPage:true});
 res[t]={prev,revOk,chip,btns:btns.length,agent:await p.$eval('[data-ckai=inhalt]',e=>e.textContent)};
}
// book stations
await p.click('.steps [data-step="5"]');const bid=await p.$eval('[data-popen]',e=>e.dataset.popen);await p.click(`[data-popen="${bid}"]`);await p.waitForTimeout(80);
const rail=await p.$$eval('.rail button',e=>e.map(x=>x.textContent));
await p.click('[data-cks=markt]');await p.click('[data-ckai=markt]');await p.waitForTimeout(100);res.marktQ=await p.evaluate(()=>__q[__q.length-1].includes('DU BIST: Wettbewerbsanalyst')||__q[__q.length-1].slice(0,0)+'?'+/DU BIST: ([^\n]*)/.exec(__q[__q.length-1])?.[1]);
await p.click('[data-ckweb]');await p.waitForTimeout(700);
await p.click('[data-cks=inhalt]');res.bookInhalt=await p.$eval('.kpi',e=>e.innerText);
await p.click('[data-cks=lektorat]');res.lek=await p.$eval('.gate',e=>e.textContent).catch(()=>'nogate');
await p.click('[data-cks=cover]');await p.click('[data-ckai=cover]');await p.waitForTimeout(100);res.cover=await p.$eval('.rcover',e=>!!e).catch(()=>false);if(n==='d')await p.screenshot({path:require('path').join(require('os').tmpdir(),'ck_cover.png'),fullPage:true});
await p.click('.steps [data-step="10"]');await p.waitForTimeout(80);await p.click('[data-mkt=vermarktung]');await p.waitForTimeout(80);await p.click('[data-ckder=flyer]');await p.waitForTimeout(80);res.derived=await p.$eval('#ck-prod',e=>e.selectedOptions[0].textContent);res.deriveInfo=await p.$eval('.info',e=>e.textContent);
await p.click('[data-ckai=inhalt]');await p.waitForTimeout(100);res.quelleInPrompt=await p.evaluate(()=>__q[__q.length-1].includes('QUELLE: Impulsbuch'));
// main pult agent on cockpit
res.pultMain=await p.$eval('#pult h3',e=>e.textContent);
// master check
await p.click('[data-mc="1"]');await p.waitForTimeout(80);res.mc=await p.$$eval('.mc',e=>e.length);if(n==='m')await p.screenshot({path:require('path').join(require('os').tmpdir(),'mc_m.png'),fullPage:false});if(n==='d')await p.screenshot({path:require('path').join(require('os').tmpdir(),'mc_d.png'),fullPage:false});
await p.click('[data-mc="0"]');
// kapitel & satz still OK
await p.click('.steps [data-step="7"]');res.kap=await p.$eval('h2',e=>e.textContent);await p.click('.steps [data-step="8"]');await p.waitForTimeout(200);res.satz=await p.$eval('h2',e=>e.textContent);res.satzPult=!!(await p.$('.satzpv, #pult .sz-page, #pult [class*=sz]'));
await p.waitForTimeout(800);
res.store=await p.evaluate(()=>Object.keys(__store).filter(k=>k.startsWith('prod-')).length);res.dl=await p.evaluate(()=>__dl.map(x=>x.f+' '+x.len));
res.width=await p.evaluate(()=>document.documentElement.scrollWidth);
console.log(n,JSON.stringify(res,null,0))}
console.log('errors',errs);await b.close()})();
