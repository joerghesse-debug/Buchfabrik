const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const errs=[];
const W=JSON.parse(fs.readFileSync(require('path').resolve(__dirname,'../config')+'/projekte/resonanzsystem.json'));
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(w=>{const store={'wissen-resonanz':w};window.__store=store;window.__q=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))}}),get:async()=>({docs:Object.keys(store).map(k=>({id:k,data:()=>store[k]}))})};
const sample=async(q,o)=>{window.__q.push(q);const t='1. Gut: klare Idee.\n2. Ergänze Persona.';o&&o.onText&&o.onText({text:t});return {text:t}};sample.json=async(q)=>{window.__q.push(q);return {}};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='sample'?sample:null}},W);
await p.goto('file://'+require('path').resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(500);
await p.click('[data-act=tpl]');await p.waitForTimeout(100);
const mainName=await p.$eval('#pult h3',e=>e.textContent);
const experts=await p.$$eval('[data-exp]',e=>e.map(x=>x.textContent));
await p.click('[data-exp="stilcoach"]');await p.click('[data-ask="pruef"]');await p.waitForTimeout(200);
const q1=await p.evaluate(()=>__q[__q.length-1].includes('DU BIST: Stil-Coach'));
await p.fill('#pult .train input','Immer maximal 5 Punkte');await p.click('[data-trsave="stilcoach"]');await p.click('[data-good="exp"]');await p.waitForTimeout(800);
await p.click('[data-ask="next"]');await p.waitForTimeout(200);
const q2=await p.evaluate(()=>{const q=__q[__q.length-1];return q.includes('Immer maximal 5 Punkte')&&q.includes('ANTWORTEN, DIE DEM AUTOR GEFALLEN')});
// team view
await p.click('[data-team="1"]');await p.waitForTimeout(200);const cards=await p.$$eval('.team button',e=>e.length);const weg=await p.$$eval('.weg>div',e=>e.length);
await p.click('.team [data-tsel="korrektor"]');await p.waitForTimeout(150);
await p.fill('#at-zusatz','Achte auf neue Rechtschreibung, Duden');await p.fill('#at-neu','Gedankenstrich statt Bindestrich');await p.click('[data-atadd]');await p.waitForTimeout(800);
const at=await p.evaluate(()=>window.__store.agenten&&window.__store.agenten.korrektor);
await p.screenshot({path:require('path').join(require('os').tmpdir(),`team_${n}.png`),fullPage:false});
await p.selectOption('#allag','presse');await p.waitForTimeout(100);const sel=await p.$eval('.agc b',e=>e.textContent);
// step 4 Konzept shows "Es arbeitet"
await p.click('.steps [data-step="4"]');await p.waitForTimeout(150);const who=await p.$eval('.who',e=>e.textContent);
// main agent prompt includes profile
await p.click('[data-act=agent]');await p.waitForTimeout(200);const q3=await p.evaluate(()=>__q[__q.length-1].includes('DU BIST: Verlagsleitung'));
await p.click('.steps [data-step="0"]');await p.waitForTimeout(100);const stil=await p.$$('#i-mandant_textproben');
console.log(n,{mainName,experts:experts.length,q1,q2,cards,weg,at,sel,who,q3,stil:stil.length,width:await p.evaluate(()=>document.documentElement.scrollWidth)})}
console.log('errors',errs);await b.close()})();
