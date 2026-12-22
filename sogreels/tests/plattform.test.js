// Kundenplattform: Themen und Beiträge einlesen, Prüffragen, Karussell, Reel-Export, Logbuch, Sicherung
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),os=require('os'),{execFileSync}=require('child_process'),assert=require('assert');
(async()=>{const err=[],b=await chromium.launch(),x=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true}),p=await x.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));
const T=fs.mkdtempSync(path.join(os.tmpdir(),'sr-'));execFileSync('ffmpeg',['-y','-loglevel','error','-f','lavfi','-i','testsrc=size=360x640:rate=25:duration=2','-c:v','libvpx',path.join(T,'c.webm')]);
await p.goto('file://'+path.join(__dirname,'../ausgabe/kundenbereich/index.html'));const g=async h=>{await p.click(`nav a[href="#${h}"]`);await p.waitForSelector("#s-"+h+":not([hidden])");assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390,'Breite '+h)};
assert.equal(await p.locator('[data-l]').count(),22);await p.click('#k-ok');assert.match(await p.textContent('#kopfstand'),/1 von 22/);
await g('sogwerk');await p.fill('#a-name','Testangebot <b>x</b>');await p.click('#a-weiter');
await p.fill('#kt-antwort','kaputt');await p.click('#kt-lesen');assert.match(await p.textContent('.meldung'),/nicht lesen/);
await p.fill('#kt-antwort','Gern!\n```json\n[{"text":"Thema <img src=x onerror=alert(1)>","gedanke":"Hm"},{"text":"Zwei"}]\n```');await p.click('#kt-lesen');await p.waitForTimeout(80);
assert.equal(await p.locator('[data-x]').count(),2,'Beispiel ersetzt');assert.equal(await p.locator('#sinhalt img').count(),0,'kein HTML aus KI');
await p.locator('[data-b]').first().click();const bt=(f,h)=>({blick:'Frage',format:f,hook:h,bruecke:'Brücke',folien:['Eins','Zwei','Drei'],text:'Text',sprech:'',einladung:'Schreib INFO'});
await p.fill('#kb-antwort',JSON.stringify([bt('Karussell','Hook A'),bt('Alltagsclip','Hook B')]));await p.click('#kb-lesen');await p.waitForTimeout(80);assert.equal(await p.locator('.post[data-id]').count(),2);
await p.locator('.post[data-id] details summary').nth(1).click();for(let i=0;i<6;i++)await p.locator('.post[data-id]').first().locator(`[data-c="${i}"]`).check();assert.match(await p.locator('.post[data-id] .meta').first().textContent(),/bereit/);
await p.locator('[data-bau]').first().click();await p.waitForTimeout(400);assert.equal(await p.locator('#w-seiten canvas').count(),3);const [d]=await Promise.all([p.waitForEvent('download'),p.click('#w-alle')]);assert.match(d.suggestedFilename(),/hook-a-1\.png/);await p.waitForTimeout(1500);
await p.click('[data-w=reel]');await p.setInputFiles('#r-clips',[path.join(T,'c.webm')]);await p.waitForFunction(()=>/1 Clip/.test(document.querySelector('#r-info').textContent));
for(const i of [0,1,2])await p.locator('#r-d'+i).fill('2');await p.click('#r-los');await p.waitForSelector('#r-sich:not([hidden])',{timeout:40000});const [v]=await Promise.all([p.waitForEvent('download'),p.click('#r-sich')]);const vf=path.join(T,v.suggestedFilename());await v.saveAs(vf);
const inf=execFileSync('ffprobe',['-v','error','-select_streams','v','-count_packets','-show_entries','stream=width,height,nb_read_packets','-of','csv=p=0',vf]).toString().trim();console.log('Reel',path.extname(vf),inf);assert.match(inf,/^1080,1920/);
if(process.env.SHOT){execFileSync('ffmpeg',['-y','-loglevel','error','-ss','1','-i',vf,'-frames:v','1',path.join(process.env.SHOT,'reel.jpg')])}
for(const w of ['sprechen','look'])await p.click(`[data-w=${w}]`);
await g('nachrichten');assert.match(await p.textContent('#nliste'),/Testangebot <b>x<\/b>/);await g('logbuch');for(const[k,n]of[['a',1000],['k',20],['l',10],['v',0]])await p.fill(`[data-z=${k}]`,String(n));assert.match(await p.textContent('#lb-aus'),/Angebotsseite/);
await g('mehr');const [s]=await Promise.all([p.waitForEvent('download'),p.click('#b-export')]);const sf=path.join(T,'s.json');await s.saveAs(sf);await p.click('#b-leer');await p.click('#b-leer');await p.setInputFiles('#b-import',sf);await p.waitForTimeout(200);await p.reload();await g('sogwerk');assert.equal(await p.inputValue('#a-name'),'Testangebot <b>x</b>','Sicherung und Speicher');
await b.close();fs.rmSync(T,{recursive:true});console.log('errors',JSON.stringify(err))})().catch(e=>{console.error(e);process.exit(1)});
