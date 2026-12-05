const {chromium}=require('playwright');const path=require('path');(async()=>{const b=await chromium.launch();const errs=[],r={};
const store={};
const init=st=>{const store=st;window.__store=store;window.__gets=0;const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{const j=JSON.stringify(d);if(j.length>256*1024)throw {code:'too_large'};store[id]=JSON.parse(j)},delete:async()=>{delete store[id]}}),get:async()=>{window.__gets++;throw new Error('col.get darf beim Start nicht laufen')}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:null}};
// Altbestand: 16 Bücher mit großen Exposés direkt im Stand (wäre > 256 KB)
const big='x'.repeat(4000),pr=[];for(let i=0;i<16;i++){const ex={};for(let k=1;k<=8;k++)ex[String(k)]=big;pr.push({id:'b'+i,typ:'impuls',modul:'',titel:'Buch '+i,format:'DIN A5',preis:7.9,exposes:ex,texte:{'1':true}})}
const legacy={mandant:{name:'J',wer:'w'},brand:{farben:[]},layout:{},projekte:[{id:'p1',name:'P',idee:'i',module:[],produkte:pr,konzept:{idee:{status:'frei',entwurf:'Idee'}},sketche:[]}],aktiv:'p1',step:5};
Object.assign(store,{stand:legacy,'text-b0-1':{seiten:['a']},'prod-b0':{stages:{markt:{entwurf:'m',status:'entwurf'}}}});
let p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(init,store);
await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(600);
await p.fill('#pn0','Buch 0 neu');await p.waitForTimeout(1500);
let st=await p.evaluate(()=>({save:document.getElementById('save').textContent,standKB:Math.round(JSON.stringify(__store.stand).length/1024),xp:Object.keys(__store).filter(k=>k.startsWith('xp-')).length,pk:!!__store['pk-p1'],inline:!!__store.stand.projekte[0].produkte[0].exposes,gets:__gets}));r.nachSpeichern=st;
const S2=await p.evaluate(()=>JSON.parse(JSON.stringify(__store)));await p.close();
p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(init,S2);await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(600);

await p.click('.steps [data-step="7"]');await p.waitForTimeout(150);await p.click('.steps [data-step="5"]');await p.fill('#pn1','Buch 1 neu');await p.waitForTimeout(1500);r.nachZweitemSpeichern=await p.evaluate(()=>({xp1:Object.keys(__store['xp-b1'].exposes).length,standKB:Math.round(JSON.stringify(__store.stand).length/1024)}));await p.click('.steps [data-step="7"]');await p.waitForTimeout(150);r.exposeImEditor=await p.evaluate(()=>[...document.querySelectorAll('textarea')].some(t=>t.value.startsWith('xxxx')));
await p.click('.steps [data-step="4"]');await p.waitForTimeout(100);r.konzept=await p.evaluate(()=>document.body.innerText.includes('Idee'));
await p.click('.steps [data-step="5"]');await p.waitForTimeout(100);
await p.click('[data-pdel="0"]');await p.waitForTimeout(100);r.arm=await p.$eval('.kzmsg',e=>e.textContent.slice(0,50));r.n1=await p.$$eval('[data-popen]',e=>e.length);
await p.click('[data-pdel="0"]');await p.waitForTimeout(1200);r.n2=await p.$$eval('[data-popen]',e=>e.length);
r.weg=await p.evaluate(()=>['xp-b0','text-b0-1','prod-b0'].map(k=>!!__store[k]));
console.log(JSON.stringify(r));console.log('errors',errs);await b.close()})();
