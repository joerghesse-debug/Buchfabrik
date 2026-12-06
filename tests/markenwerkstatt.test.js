// Markenwerkstatt: Weg wählen, Briefing, 3 Richtungen (mit Inspirations-Board als Bild), Überarbeiten, Logo-Skizzen (SVG wird gesäubert), Übernehmen ins Brand-Kit + Boards.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');(async()=>{const b=await chromium.launch();const errs=[];
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==','base64');
const R={richtungen:[{name:'Leuchtfeuer',idee:'Klar und warm.',claim:'Kurs halten.',farben:[{name:'Tiefsee',hex:'#12304A',rolle:'Primär',warum:'Vertrauen'},{name:'Messing',hex:'#C8A04A',rolle:'Akzent',warum:'Wärme'},{name:'Boje',hex:'#E4572E',rolle:'Signal',warum:'Aufruf'},{name:'Nebel',hex:'#EAF0F4',rolle:'Hintergrund',warum:'Ruhe'},{name:'Kaputt',hex:'blau',rolle:'Papier'}],schrift1:'Fraunces',schrift2:'Inter',signatur:'Lotsentipp',regeln:['Viel Weißraum']},{name:'Kompass',idee:'b',farben:[{name:'a',hex:'#000000',rolle:'Primär'}],schrift1:'Comic Sans',schrift2:'Inter'},{name:'Ohne Farben',idee:'x',farben:[]}]};
const LOGO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="400" height="200" onload="alert(1)"><script>alert(2)</script><circle cx="60" cy="100" r="40" fill="#12304A"/><image href="https://x.y/a.png"/><text x="120" y="110" font-family="Fraunces" fill="url(https://evil)">Jörg Hesse</text><a href="javascript:alert(3)"><rect width="10" height="10"/></a></svg>';
const init=([pre,R,LOGO])=>{const store=pre||{};window.__store=store;window.__q=[];window.__img=[];window.__blobs={};window.__dl=[];window.__alert=0;window.alert=()=>{window.__alert++};
const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const assets={upload:async(blob,o)=>{const id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');window.__blobs[id]=blob;return {id,url:'/_blob/'+id,sizeBytes:blob.size,contentType:(o&&o.type)||blob.type}},delete:async()=>({deleted:true})};
const f0=window.fetch;window.fetch=async(u,o)=>{const m=String(u).match(/\/_blob\/([0-9a-f]{32})/);if(m){const bl=window.__blobs[m[1]];return bl?new Response(bl):new Response('',{status:404})}return f0(u,o)};
const sample=async(q,o)=>{window.__q.push(q);return {text:'ok'}};sample.limits=async()=>({images:{maxCount:5}});
sample.json=async(q,o)=>{window.__q.push(q);if(o&&o.images)window.__img.push(o.images.length);if(q.includes('Rolle: Markenentwickler'))return JSON.parse(JSON.stringify(R));if(q.includes('Rolle: Logo-Designer'))return {logos:[{art:'bildwort',idee:'Leuchtturm-Punkt',svg:LOGO},{art:'signet',idee:'Punkt',svg:'<svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="80" fill="#C8A04A"/></svg>'},{art:'wort',idee:'kaputt',svg:'kein svg'}]};return {}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:n==='assets'?assets:n==='downloads'?{save:async o=>{window.__dl.push(o.filename);return {}}}:null}};
const res={};
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_|fonts.g/.test(m.text()))errs.push(n+': '+m.text())});
await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await p.addInitScript(init,[null,R,LOGO]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
const r={};await p.click('.steps [data-step="1"]');await p.waitForTimeout(80);r.start=await p.$$eval('[data-bmodus]',e=>e.map(x=>x.textContent.slice(0,20)));r.formVorher=!!(await p.$('[data-act=addColor]'));
// Inspirations-Board
await p.click('[data-bdnew=stil]');await p.waitForTimeout(80);await p.setInputFiles('#bd-file',[{name:'mood.png',mimeType:'image/png',buffer:PNG}]);await p.waitForTimeout(400);
await p.click('[data-bmodus=neu]');await p.waitForTimeout(150);
await p.fill('#mw-name','Jörg Hesse');await p.fill('#mw-wofuer','Klarheit statt Druck im Vertrieb');await p.click('[data-mwwert="klar"]');await p.click('[data-mwwert="warm"]');await p.click('[data-mwbd]');
await p.click('[data-mwki=richtung]');await p.waitForTimeout(300);
r.cards=await p.$$eval('.mwcard',e=>e.length);r.img=await p.evaluate(()=>__img);r.fontFix=await p.$$eval('.mwcard b',e=>e.map(x=>x.style.fontFamily));
r.prompt=await p.evaluate(()=>{const q=__q.filter(x=>x.includes('Markenentwickler')).pop();return q.includes('"werte":["klar","warm"]')&&q.includes('Fraunces')});
await p.fill('#mw-fb','wärmer');await p.click('[data-mwki=ueber]');await p.waitForTimeout(300);r.ueber=await p.evaluate(()=>__q[__q.length-1].includes('RÜCKMELDUNG DES AUTORS: wärmer'));
await p.click('[data-mwwahl="0"]');await p.waitForTimeout(80);r.logoArten=await p.$$eval('[data-mwla][aria-pressed=true]',e=>e.length);
await p.click('[data-mwki=logo]');await p.waitForTimeout(300);r.logos=await p.$$eval('.mwlogo',e=>e.length);
r.clean=await p.evaluate(()=>{const s=document.querySelector('.mwl-hell').innerHTML;return {script:/<script/i.test(s),onload:/onload/i.test(s),image:/<image/i.test(s),a:/<a[\s>]/i.test(s),urlExt:/url\(https/i.test(s),circle:/<circle/.test(s),text:/Jörg Hesse/.test(s)}});r.alerts=await p.evaluate(()=>__alert);
await p.click('[data-mwlw="0"]');await p.waitForTimeout(50);
await p.click('[data-mwlsvg="0"]');await p.waitForTimeout(50);r.dl=await p.evaluate(()=>__dl);
await p.click('[data-mwtake]');await p.click('[data-mwtake]');await p.waitForTimeout(1300);
r.after=await p.evaluate(()=>({modus:__store.stand.brand.modus,farben:__store.stand.brand.farben.map(f=>f.hex+'/'+(f.cmyk?f.cmyk.k:'-')),s1:__store.stand.brand.schrift1,sig:__store.stand.brand.signatur,boards:__store.boards.liste.map(b=>b.name+':'+b.dateien.length),logo:(__store.stand.layout.bwahl||{}).logo?1:0}));
r.msg=await p.$eval('.kzmsg',e=>e.textContent.slice(0,40));r.form=!!(await p.$('[data-act=addColor]'));
const sheet=await p.evaluate(async()=>{const b=__store.boards.liste.find(x=>x.name.startsWith('Markenkit'));const t=await window.__blobs[b.dateien[0].id].text();return {ok:new DOMParser().parseFromString(t,'image/svg+xml').querySelector('parsererror')===null,len:t.length,logo:t.includes('<circle')}});r.sheet=sheet;
if(n==='m'){await p.click('[data-bmodus=neu]');await p.waitForTimeout(100);await p.screenshot({path:path.join(require('os').tmpdir(),'mw_m.png'),fullPage:true})}
r.width=await p.evaluate(()=>document.documentElement.scrollWidth);res[n]=r;await p.close()}
console.log(JSON.stringify(res,null,1));console.log('errors',errs);await b.close()})();
