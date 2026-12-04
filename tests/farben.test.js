const {chromium}=require('playwright');const path=require('path');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,n] of [[1280,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>errs.push(n+': '+e.message));
await p.addInitScript(()=>{const store={};window.__store=store;window.__dl=[];const col={doc:id=>({get:async()=>({exists:!!store[id],data:()=>store[id]}),set:async d=>{store[id]=JSON.parse(JSON.stringify(d))}}),get:async()=>({docs:[]})};
window.claude={use:async n=>n==='db'?{collection:()=>col}:n==='user'?{id:async()=>'u1'}:n==='downloads'?{save:async o=>{window.__dl.push(o)}}:null}});
await p.goto('file://'+path.resolve(__dirname,'../app/studio.html'));await p.waitForTimeout(400);await p.click('[data-act=tpl]');await p.click('.steps [data-step="1"]');await p.waitForTimeout(100);const r={};
r.cards=await p.$$eval('.cm',e=>e.length);r.warn0=await p.$$eval('.cm .warn',e=>e.length);
await p.click('[data-cmcalc="0"]');await p.waitForTimeout(50);r.calc=await p.$eval('#cm0c',e=>e.value)+'/'+await p.$eval('#cm0k',e=>e.value);
await p.fill('#cm1c','90');await p.fill('#cm1m','90');await p.fill('#cm1y','90');await p.fill('#cm1k','90');await p.press('#cm1k','Tab');await p.waitForTimeout(100);
r.tacWarn=await p.$$eval('.cm:nth-child(2) .warn, .cm .warn',e=>e.map(x=>x.textContent.slice(0,40)));
await p.selectOption('#dprof','kdp');await p.waitForTimeout(100);r.prof=await p.$eval('#dprof + .info',e=>e.textContent.slice(0,60));
await p.click('[data-act=farbblatt]');await p.waitForTimeout(100);r.blatt=await p.evaluate(()=>__dl[0]&&__dl[0].data.split('\n').slice(4,8).join(' | '));
await p.waitForTimeout(800);r.saved=await p.evaluate(()=>{const s=__store.stand;return s&&s.brand.druckprofil+' '+JSON.stringify(s.brand.farben[1].cmyk)});
if(n==='m')await p.screenshot({path:path.join(require('os').tmpdir(),'farben_m.png'),fullPage:true});
r.width=await p.evaluate(()=>document.documentElement.scrollWidth);console.log(n,JSON.stringify(r))}
console.log('errors',errs);await b.close()})();
