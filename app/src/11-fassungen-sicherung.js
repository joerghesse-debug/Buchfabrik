/* ---------- Fassungen (Versionen) für Kapiteltexte ---------- */
let TV={};
function TVof(key){if(TV[key]===undefined){TV[key]=null;(async()=>{let d=null;try{if(col){const s=await col.doc('textv-'+key).get();if(s&&s.exists)d=JSON.parse(JSON.stringify(s.data()))}}catch(e){}TV[key]=d&&Array.isArray(d.v)?d:{v:[]};if(S.step===8)pult()})()}return TV[key]}
async function snapText(c,grund){if(!c||!c.t||!c.t.seiten.some(s=>String(s).trim()))return;let w=0;TVof(c.key);while(TV[c.key]===null&&w++<30)await new Promise(r=>setTimeout(r,100));const d=TV[c.key]||{v:[]};TV[c.key]=d;
const j=JSON.stringify(c.t.seiten);if(d.v[0]&&JSON.stringify(d.v[0].seiten)===j)return;d.v.unshift({am:new Date().toISOString(),grund,seiten:c.t.seiten.slice()});d.v=d.v.slice(0,10);while(d.v.length>1&&bytes(d)>230000)d.v.pop();
try{if(col)await col.doc('textv-'+c.key).set(d)}catch(e){}}
function versionen(c){const d=TVof(c.key);if(!d)return '';return `<details class="fmt"${verOpen?' open':''}><summary data-veropen="1">Frühere Fassungen dieses Kapitels (${d.v.length})</summary>${d.v.length?`<div class="msl">${d.v.map((v,i)=>`<div class="msi" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(new Date(v.am).toLocaleString('de-DE'))}</b><small>${esc(v.grund)} · ${v.seiten.reduce((a,s)=>a+wc(s),0)} Wörter</small></div><button class="btn sec" data-verback="${i}" style="min-height:40px">${verArm===i?'Wirklich? Noch einmal tippen':'Wiederherstellen'}</button></div>`).join('')}</div>`:'<p class="muted">Noch keine. Vor jedem Neuschreiben, Kürzen und Wiederherstellen wird die aktuelle Fassung automatisch gesichert.</p>'}<div class="bar"><button class="btn sec" data-act="snap">Aktuelle Fassung jetzt sichern</button></div></details>`}
let verArm=-1,verOpen=false;

/* ---------- Datensicherung ---------- */
let bk={msg:'',file:null,arm:false,busy:false};
async function exportAll(){if(!col||!dl){bk.msg='Sicherung ist hier nicht möglich (Speicher oder Download nicht verfügbar).';return rerender()}bk.busy=true;bk.msg='Sammelt alle Daten …';rerender();
try{const qs=await col.get(),docs={};qs.docs.forEach(x=>{docs[x.id]=JSON.parse(JSON.stringify(x.data()))});const data=JSON.stringify({app:'buchfabrik',format:1,am:new Date().toISOString(),docs});
const name='resonanzdesigner-sicherung-'+new Date().toISOString().slice(0,10)+'.json';await dl.save({filename:name,data:new Blob([data],{type:'application/json'})});bk.msg='Gespeichert: '+name+' ('+Object.keys(docs).length+' Dokumente, '+Math.round(data.length/1024)+' KB). Bewahre die Datei sicher auf, z. B. in iCloud Drive.'}
catch(e){bk.msg=e&&e.code==='declined'?'Speichern abgebrochen.':'Sicherung fehlgeschlagen'+(e&&e.code?' ('+e.code+')':'')+'.'}bk.busy=false;rerender()}
async function readBackup(f){try{const j=JSON.parse(await f.text());if(j.app!=='buchfabrik'||!j.docs||!j.docs.stand)throw 0;bk.file=j;bk.arm=false;bk.msg='Sicherung vom '+new Date(j.am).toLocaleString('de-DE')+' mit '+Object.keys(j.docs).length+' Dokumenten gelesen. Prüfe und spiele sie ein.'}catch(e){bk.file=null;bk.msg='Diese Datei ist keine ResonanzDesigner-Sicherung.'}rerender()}
async function importAll(){const j=bk.file;if(!j||!col)return;if(!bk.arm){bk.arm=true;return rerender()}bk.arm=false;bk.busy=true;bk.msg='Spielt ein …';rerender();let n=0,fail=0;
for(const [k,v] of Object.entries(j.docs)){try{await col.doc(k).set(v);n++}catch(e){fail++}}
PRD={};MS={};MAT={};FBD={};TX={};TV={};IDX={};for(const k in sideSaved)delete sideSaved[k];for(const k in sideFail)delete sideFail[k];
const d=JSON.parse(JSON.stringify(j.docs.stand));S={...S,...d};S.brand.farben=S.brand.farben||[];S.layout={...JSON.parse(JSON.stringify(LDEF)),...(d.layout||{})};if(j.docs.agenten)AT=JSON.parse(JSON.stringify(j.docs.agenten));
Object.keys(j.docs).filter(k=>k.startsWith('wissen-')).forEach(k=>W[k.slice(7)]=j.docs[k]);await loadSide(S);S.projekte.forEach(p=>p.sketche=p.sketche||[]);applyTypen();applyEigene();if(j.docs.boards)BRD={liste:j.docs.boards.liste||[]};
bk.busy=false;bk.file=null;bk.msg=n+' Dokumente eingespielt'+(fail?', '+fail+' fehlgeschlagen':'')+'. Dein Stand entspricht jetzt der Sicherung.';rerender()}
function viewSicherung(){return `<h2>Datensicherung</h2><p class="lead">Alle deine Daten als eine Datei: Mandant, Marke, Ideen, Konzepte, Produkte, Kapiteltexte, Manuskripte, Agenten-Training. Sichere regelmäßig, vor allem vor größeren Änderungen.</p>
${bk.msg?`<p class="kzmsg">${esc(bk.msg)}</p>`:''}
<div class="druck"><b>Sicherung herunterladen</b><p style="margin:6px 0">Erzeugt eine JSON-Datei. Auf dem iPhone landet sie in „Dateien“.</p><div class="bar"><button class="btn" data-act="bkexp" ${bk.busy||!dl?'disabled':''}>Sicherung speichern</button></div>${dl?'':'<p class="info">Download ist in dieser Ansicht nicht verfügbar.</p>'}</div>
<div class="druck"><b>Sicherung einspielen</b><p style="margin:6px 0">Überschreibt die Dokumente, die in der Sicherung stehen. Später angelegte Dokumente bleiben erhalten.</p><input type="file" id="bk-file" data-bkfile="1" accept=".json,application/json">${bk.file?`<div class="bar"><button class="btn coral" data-act="bkimp" ${bk.busy?'disabled':''}>${bk.arm?'Wirklich einspielen? Noch einmal tippen':'Sicherung einspielen'}</button></div>`:''}</div>
<div class="nav"><button class="btn sec" data-bk="0">← Zurück zum Studio</button><span></span></div>`}
let bkOpen=false;

/* ---------- Projekt löschen ---------- */
let projArm='';
async function dropProject(p){(p.produkte||[]).forEach(x=>dropDocs(x));if(col)await Promise.all(['pk-'+p.id,'ideen-'+p.id,'material-'+p.id].map(async k=>{try{await col.doc(k).delete()}catch(e){}}));delete sideSaved['pk-'+p.id];delete IDX[p.id];delete MAT[p.id]}

/* ---------- Übersicht: alle Produkte und ihre Stationen ---------- */
function uebersicht(p){if(!p||!p.produkte.length)return '';p.produkte.forEach(x=>PD(x));const cols=['vorlage','markt','inhalt','lektorat','cover','veroeff','vermarktung'];
const cell=(x,s)=>{if(!stagesOf(x).includes(s))return '<td class="na">–</td>';const d=PRD[x.id];let st=d&&d.stages&&d.stages[s]?d.stages[s].status:'offen';
if(s==='inhalt'&&BUCH.includes(x.typ)){const b=bookStatus(p,x);st=b.tx>=b.kaps?'frei':(b.tx||b.ex)?'entwurf':'offen'}
return `<td><button class="cell ${st}" data-ovgo="${x.id}|${s}" aria-label="${esc(STG[s][0])}: ${st}">${st==='frei'?'✓':st==='entwurf'?'●':'○'}</button></td>`};
const next=x=>{const s=stagesOf(x).find(s=>{const d=PRD[x.id];if(s==='inhalt'&&BUCH.includes(x.typ)){const b=bookStatus(p,x);return b.tx<b.kaps}return !(d&&d.stages&&d.stages[s]&&d.stages[s].status==='frei')});return s?STG[s][0]:'fertig'};
return `<h3 style="margin-top:20px">Stand aller Produkte</h3><p class="muted">✓ freigegeben · ● Entwurf · ○ offen. Tippe auf ein Feld, um direkt zur Station zu springen.</p><div class="tbl ov"><table><thead><tr><th>Produkt</th>${cols.map(s=>`<th title="${esc(STG[s][0])}">${esc(STG[s][0].split(' ')[0])}</th>`).join('')}<th>Als Nächstes</th></tr></thead><tbody>${p.produkte.map(x=>`<tr><td><b>${esc(x.titel||TYPEN[x.typ][0])}</b><small>${esc(TYPEN[x.typ][0])}</small></td>${cols.map(s=>cell(x,s)).join('')}<td>${esc(next(x))}</td></tr>`).join('')}</tbody></table></div>`}

