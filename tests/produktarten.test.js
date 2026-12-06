// Produktbibliothek: eigene Produktart anlegen (mit KI-Vorschlag), nutzen, nach Neustart wiederfinden, löschen.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const pvAdd=async(p,t)=>{await p.evaluate(()=>document.querySelectorAll('.pick details').forEach(d=>d.open=true));await p.click(`[data-pvsel="t:${t}"]`);await p.waitForTimeout(30);await p.click('[data-pvok]');await p.waitForTimeout(30)};
(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/projekte/resonanzsystem.json')));
const init=([w,pre])=>{const store=pre||{'wissen-resonanz':w};window.__store=store;window.__q=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[id]}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const t='## Folge 1: Anker\nKernbotschaft: Standort\nSprechtext: Hallo';o&&o.onText&&o.onText({text:t});return {text:t}};
sample.json=async q=>{window.__q.push(q);if(q.includes('neue Produktart'))return {name:'Hörbuch',beschreibung:'Gesprochene Impulse',gruppe:'Audio',formate:['MP3','Spotify'],preis:12.9,art:'serie',agent:'songwriter',aufbau:'## Folge 1: Titel\nSprechtext: …',hinweis:'Wie viele Folgen?',cover:true};return {}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:null}};
const res={};const opn=p=>p.evaluate(()=>{const d=document.querySelector('#ptlib');if(d&&!d.open)d.querySelector('summary').click()});let saved=null;
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+': '+m.text())});
await p.addInitScript(init,[W,null]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);await p.click('.steps [data-step="5"]');
await opn(p);await p.click('[data-ptnew]');await p.fill('#pt-name','Hörbuch');await p.fill('#pt-besch','Impulsbuch zum Hören');
await p.click('[data-ptki]');await p.waitForTimeout(150);
const r={ki:await p.evaluate(()=>({art:document.querySelector('#pt-art').value,agent:document.querySelector('#pt-agent').value,formate:document.querySelector('#pt-formate').value,gruppe:document.querySelector('#pt-gruppe').value,cover:document.querySelector('#pt-cover').checked}))};
await p.fill('#pt-preis','14,90');await p.click('[data-ptsave]');await p.waitForTimeout(50);r.msg=await p.$eval('#ptlib .kzmsg',e=>e.textContent);
// Doppelter Name wird abgelehnt
await p.click('[data-ptnew]');await p.fill('#pt-name','Sachbuch');await p.click('[data-ptsave]');r.dup=await p.$eval('#ptlib .kzmsg',e=>e.textContent);await p.click('[data-ptcancel]');
await p.click('[data-act=pick]');r.groups=await p.$$eval('.pick h4',e=>e.map(x=>x.textContent));
const tid=await p.$eval('.pick [data-pvsel^="t:e_"]',e=>e.dataset.pvsel.slice(2));await pvAdd(p,tid);await p.waitForTimeout(50);
r.row=await p.evaluate(t=>{const s=[...document.querySelectorAll('[data-pr][data-k=typ]')].find(x=>x.value===t);const tr=s.closest('tr');return {fmt:tr.querySelector('[data-k=format]').value,preis:tr.querySelector('[data-k=preis]').value,id:tr.querySelector('[data-popen]').dataset.popen}},tid);
await p.click(`[data-popen="${r.row.id}"]`);await p.waitForTimeout(80);r.rail=await p.$$eval('.rail button',e=>e.map(x=>x.textContent.trim()));
await p.click('[data-cks=inhalt]');r.hint=await p.$eval('#ck-b-inhalt',e=>e.placeholder);await p.fill('#ck-b-inhalt','8 Folgen');await p.click('[data-ckai=inhalt]');await p.waitForTimeout(150);
r.prompt=await p.evaluate(()=>{const q=__q[__q.length-1];return {prod:q.includes('PRODUKT: Hörbuch'),ag:/DU BIST: ([^\n]*)/.exec(q)?.[1]||''}});r.prev=await p.$eval('.prev',e=>!!e.querySelector('.rserie')).catch(()=>false);
// Programmleitung kennt die neue Art
await p.click('.steps [data-step="5"]');
// Löschen gesperrt, solange genutzt
await opn(p);
await p.click(`[data-ptdel="${tid}"]`);r.delBlocked=await p.$eval('#ptlib .kzmsg',e=>e.textContent);
await p.waitForTimeout(900);if(n==='d')saved=await p.evaluate(()=>JSON.parse(JSON.stringify(__store)));
r.width=await p.evaluate(()=>document.documentElement.scrollWidth);
if(n==='m'){await p.click('[data-ptedit]');await p.waitForTimeout(50);await p.screenshot({path:path.join(require('os').tmpdir(),'pt_m.png'),fullPage:true})}
res[n]=r;await p.close()}
// Neustart mit gespeichertem Stand: Art ist wieder da, Produkt zeigt den Namen
const p=await b.newPage({viewport:{width:1280,height:1000}});p.on('pageerror',e=>errs.push('r: '+e.message));
await p.addInitScript(init,[W,saved]);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(600);
await p.click('.steps [data-step="5"]');res.reload={typ:await p.$$eval('[data-pr][data-k=typ] option:checked',e=>e.map(x=>x.textContent)).then(a=>a.includes('Hörbuch'))};
// Produkt löschen, dann Art löschen (zweimal tippen)
const i=await p.evaluate(()=>[...document.querySelectorAll('[data-pr][data-k=typ]')].findIndex(x=>x.value.startsWith('e_')));
await p.click(`[data-pdel="${i}"]`);await p.waitForTimeout(50);if(await p.$(`[data-pdel="${i}"]`)&&await p.evaluate(i=>{const s=document.querySelector(`#pt${i}`);return s&&s.value.startsWith('e_')},i)){await p.click(`[data-pdel="${i}"]`);await p.waitForTimeout(50)}
await opn(p);const tid=await p.$eval('[data-ptdel]',e=>e.dataset.ptdel);
await p.click(`[data-ptdel="${tid}"]`);await p.click(`[data-ptdel="${tid}"]`);await p.waitForTimeout(900);
res.reload.after=await p.evaluate(()=>({typen:__store.stand.typen.length,msg:document.querySelector('#ptlib .kzmsg')?.textContent}));
// Buch-Art taucht in der Kapitelwerkstatt auf
await p.click('[data-ptnew]');await p.fill('#pt-name','Praxisleitfaden');await p.selectOption('#pt-art','buch');await p.waitForTimeout(50);await p.click('[data-ptsave]');
await p.click('[data-act=pick]');const bt=await p.$eval('.pick [data-pvsel^="t:e_"]',e=>e.dataset.pvsel.slice(2));await pvAdd(p,bt);
await p.click('.steps [data-step="7"]');await p.waitForTimeout(100);res.reload.kap=await p.$$eval('#kb option',e=>e.map(x=>x.textContent).join('|')).catch(()=>'kein Buch');
console.log(JSON.stringify(res,null,1));console.log('errors',errs);await b.close()})();
