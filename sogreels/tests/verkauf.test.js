// Landingpage (Preis, Frist, Vorschau-Hinweis, Rechner) und Verkaufszentrale (Haken, Teleprompter, Plan, Rechner)
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),fs=require('fs');
(async()=>{const err=[],b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(9000);p.on('pageerror',e=>err.push(e.message));const A='file://'+path.join(__dirname,'../ausgabe/');
const breit=async n=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390,'Breite '+n);
await p.goto(A+'landingpage/index.html');await breit('landing');assert.match(await p.textContent('#zahl'),/197 €/);assert.match(await p.textContent('#preistext'),/234,43/);assert.match(await p.textContent('#vorschau'),/Bestell-Link/);assert(await p.isHidden('#stimmen'));assert.equal(await p.locator('#module li').count(),22);
await p.fill('#r-n','0');assert.match(await p.textContent('#r-e'),/nicht/);
const roh=fs.readFileSync(path.join(__dirname,'../ausgabe/landingpage/index.html'),'utf8').replace('"einfuehrung_bis": ""','"einfuehrung_bis": "2020-01-31"').replace('"checkout_url": ""','"checkout_url": "https://example.com/kauf"');await p.setContent(roh);assert.match(await p.textContent('#zahl'),/297 €/,'Preis nach Fristende');assert.equal(await p.getAttribute('[data-kauf]','href'),'https://example.com/kauf');
await p.goto(A+'verkaufszentrale/index.html');for(const h of ['videos','beitraege','texte','rechner','start']){await p.click(`nav a[href="#${h}"]`);await p.waitForSelector("#s-"+h+":not([hidden])");await breit(h)}
await p.locator('#sliste input').first().check();await p.reload();assert(await p.locator('#sliste input').first().isChecked());
await p.click('nav a[href="#videos"]');assert.equal(await p.locator('[data-prom]').count(),28);await p.locator('[data-prom]').first().click();await p.click('[data-p=an]');await p.waitForTimeout(1200);assert(await p.evaluate(()=>document.querySelector('.lauf').scrollTop)>20,'Teleprompter läuft');await p.click('[data-p=zu]');
await p.click('nav a[href="#beitraege"]');await p.fill('#p-start','2027-01-11');assert.match(await p.textContent('#pliste'),/Montag, 25. Januar/);
await p.click('nav a[href="#rechner"]');await p.fill('#r-stk','0');assert.match(await p.textContent('#rerg'),/-230,00/);
await b.close();console.log('errors',JSON.stringify(err))})().catch(e=>{console.error(e);process.exit(1)});
