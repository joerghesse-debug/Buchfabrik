/* ---------- Satz & Druck ---------- */
const SATZ_CSS=document.createElement('style');SATZ_CSS.textContent=Satz.CSS+`
.sv{position:relative;overflow:hidden;margin-top:6px;box-shadow:0 0 0 1px var(--line)}.sv>.sz-page{transform-origin:0 0;position:absolute;left:0;top:0}
.thumbs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}
.thumb{border:0;padding:0;background:none;cursor:pointer;text-align:center;font:600 13px "Source Sans 3",sans-serif;color:var(--mute)}
.thumb .sv{margin:0 0 3px}.thumb[aria-pressed=true] .sv{box-shadow:0 0 0 2px var(--coral)}.thumb.ueber{color:#b3261e}.thumb.ueber .sv{box-shadow:0 0 0 2px #b3261e}
.sptabs{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.sptabs button{min-width:44px;min-height:40px;border:1px solid var(--line);background:var(--bg);color:inherit;border-radius:6px;cursor:pointer;font:600 15px "Source Sans 3",sans-serif}
.sptabs button[aria-pressed=true]{background:var(--navy);color:#fff;border-color:var(--navy)}.sptabs button.ueber{border-color:#b3261e;color:#b3261e}
.sptabs button.leer{color:var(--mute);border-style:dashed}
textarea.satz{min-height:320px;font:15px/1.45 ui-monospace,Menlo,Consolas,monospace}
.syntax{font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;background:var(--bg);border-radius:8px;padding:8px 10px;margin:6px 0 0;color:var(--mute)}
.druck{background:var(--bg);border-radius:8px;padding:12px;margin-top:12px;font-size:15px}.druck b{font-family:Manrope,sans-serif}`;
document.head.appendChild(SATZ_CSS);
let TX={},txT={},prevT=null,texterArm=null,satzOpt={beschnitt:false},druckMsg='',overPages=[];
kap.sp=0;
const KAPBOOKS=['impuls','sach','fach','mehr','roman','work'];
function kapsOf(p,x){const m=modOf(p,x);return m?m.unterthemen:Array.from({length:8},(_,i)=>({nr:String(i+1),titel:'Kapitel '+(i+1),leitfrage:'',bausteine:[]}))}
function curText(){const p=P();if(!p)return null;const books=p.produkte.filter(x=>KAPBOOKS.includes(x.typ));if(!books.length)return null;
const x=books.find(b=>b.id===kap.pid)||books[0];kap.pid=x.id;const u=kapsOf(p,x)[kap.k]||kapsOf(p,x)[0];const key=x.id+'-'+u.nr;
if(TX[key]===undefined){TX[key]=null;loadText(key)}
return TX[key]?{p,x,u,nr:u.nr,key,t:TX[key]}:{p,x,u,nr:u.nr,key,t:null}}
async function loadText(key){let d=null;try{if(col){const s=await col.doc('text-'+key).get();if(s&&s.exists)d=JSON.parse(JSON.stringify(s.data()))}}catch(e){}
TX[key]={seiten:(d&&Array.isArray(d.seiten)?d.seiten:[]).concat(Array(8).fill('')).slice(0,8)};if(S.step===8)rerender()}
function saveText(c){if(!c||!c.t)return;c.x.texte=c.x.texte||{};const has=c.t.seiten.some(s=>s.trim());if(has)c.x.texte[c.nr]=true;else delete c.x.texte[c.nr];
clearTimeout(txT[c.key]);if(!col){setSave('Nicht gespeichert (Speicher nicht verfügbar)');return}setSave('Speichert …');
txT[c.key]=setTimeout(async()=>{try{await col.doc('text-'+c.key).set({seiten:c.t.seiten,stand:new Date().toISOString()});setSave('Gespeichert ✓')}catch(e){setSave('Speichern fehlgeschlagen')}},700);persist()}
function satzState(x){const st=JSON.parse(JSON.stringify({layout:x&&x.gest?x.gest:S.layout,brand:S.brand,mandant:S.mandant}));const f=Satz.PRODUKTFORMAT[x.format];if(f)st.layout.format=f;return st}
function satzPages(c){const st=satzState(c.x),m=modOf(c.p,c.x);
return Satz.kapitel(st,{G,seiten:c.t.seiten,ersteSeite:(c.x.startSeite||9)+kap.k*8,kapitelNr:c.nr,kapitelTitel:c.u.titel,projekt:c.p.name,modul:m?String(m.nr).padStart(2,'0')+' '+m.name:'',badge:'Impuls',marke:'8×8'},{beschnittZeigen:satzOpt.beschnitt})}
function sv(html,w,st){const F=Satz.format(st),pw=(F.w+2*Satz.BESCHNITT)*Satz.MM,ph=(F.h+2*Satz.BESCHNITT)*Satz.MM,k=w/pw;
return `<div class="sv" style="width:${w}px;height:${Math.round(ph*k)}px">${html.replace(/^(<section class="[^"]*" style=")/,'$1transform:scale('+k.toFixed(4)+');')}</div>`}
function satzPult(){const c=curText();if(!c)return '';if(!c.t)return '<h3>Druckvorschau</h3><p class="muted">Lädt …</p>';
const st=satzState(c.x);stFonts(Satz.schriften(st));const F=Satz.format(st),pages=satzPages(c),W=Math.min(($('pult')||{}).clientWidth||360,560)-36,tw=Math.floor((W-24)/4);
return `<h3>Druckvorschau · Seite ${(c.x.startSeite||9)+kap.k*8+kap.sp}</h3><p class="muted">${esc(F.name)} (${F.w} × ${F.h} mm) mit 3 mm Beschnitt. ${Satz.PRODUKTFORMAT[c.x.format]?'Format aus der Produktfamilie.':'Format aus der Gestaltung.'}${st.layout.stil?' Stil: '+esc(stName(st.layout))+(c.x.gest?' (nur für dieses Produkt)':'')+'.':''}</p>
<div id="svbig">${sv(pages[kap.sp],W,st)}</div><div id="overS"></div>
<div class="bar" style="margin-top:8px"><button class="btn sec" data-act="beschnitt" aria-pressed="${satzOpt.beschnitt}">${satzOpt.beschnitt?'Beschnitt ausblenden':'Beschnitt zeigen'}</button></div>
<div class="thumbs" id="thumbs">${pages.map((h,i)=>`<button class="thumb" data-sp="${i}" aria-pressed="${kap.sp===i}">${sv(h,tw,st)}${(c.x.startSeite||9)+kap.k*8+i}</button>`).join('')}</div>
${versionen(c)}<div class="druck"><b>Druck-PDF</b><p style="margin:6px 0">Der Setzer erzeugt eine PDF im Endformat plus 3 mm Beschnitt rundum, mit eingebetteten Schriften. So nehmen sie Druckereien und Print-on-Demand-Anbieter an. Bilder sind bis zur Bildredaktion Platzhalter.</p>${overPages.length?`<p class="over" style="margin:6px 0">Vor dem Druck kürzen: Seite ${overPages.join(', ')} läuft über.</p>`:''}<div class="bar"><button class="btn" data-act="druck" ${c.t.seiten.some(s=>s.trim())?'':'disabled'}>Druck-PDF anfordern</button></div>${druckMsg?`<p class="info" style="margin-top:8px">${esc(druckMsg)}</p>`:c.x.druckauftrag?`<p class="info" style="margin-top:8px">Letzter Druckauftrag: Kapitel ${esc(c.x.druckauftrag.kapitel)}, ${esc(new Date(c.x.druckauftrag.am).toLocaleString('de-DE'))}</p>`:''}</div>`}
function satzCheck(){const c=curText();if(!c||!c.t)return;const th=[...document.querySelectorAll('#thumbs .sz-page')];
overPages=[];th.forEach((el,i)=>{const o=Satz.laeuftUeber(el);el.closest('.thumb').classList.toggle('ueber',o);if(o)overPages.push(i+1);const tb=document.querySelector(`.sptabs [data-sp="${i}"]`);if(tb)tb.classList.toggle('ueber',o)});
const o=$('overS');if(o)o.innerHTML=overPages.includes(kap.sp+1)?`<div class="over">Diese Seite läuft über. Kürzen statt Schrift verkleinern.<div class="bar" style="margin-top:6px"><button class="btn sec" data-act="kuerzen" ${busy||!sample?'disabled':''}>Stillektor kürzt diese Seite</button></div></div>`:''}
function viewSatz(){const p=P();if(!p)return `<h2>Satz & Druck</h2><p class="lead">Lege zuerst ein Projekt an.</p>`;
const books=p.produkte.filter(x=>KAPBOOKS.includes(x.typ));
if(!books.length)return `<h2>Satz & Druck</h2><p class="lead">Lege zuerst in der Produktfamilie ein Buch an, z. B. ein Impulsbuch.</p><button class="btn" data-step="5">Zur Produktfamilie</button>`;
const c=curText(),x=c.x,kaps=kapsOf(p,x);
return `<h2>Satz & Druck</h2><p class="lead">Hier entsteht der Text jeder Seite. Rechts siehst du sofort, wie die Seite gedruckt aussieht.</p>
${fld('kbuch','Buch',`<select id="kb2" data-kbuch="1">${books.map(b=>`<option value="${b.id}" ${b.id===x.id?'selected':''}>${esc(b.titel||TYPEN[b.typ][0])}${b.modul?' · '+esc(b.modul):''} · ${esc(b.format||'')}</option>`).join('')}</select>`)}
${fld('kkap','Kapitel',`<div class="kaps">${kaps.map((u,i)=>`<button data-kk="${i}" aria-pressed="${kap.k===i}"><b>${esc(u.nr)} ${esc(u.titel)}</b>${x.texte&&x.texte[u.nr]?'<small>Text vorhanden</small>':''}</button>`).join('')}</div>`)}
${fld('satztext','Seitentext',!c.t?'<p class="muted">Lädt …</p>':`<div class="sptabs">${c.t.seiten.map((s,i)=>`<button data-sp="${i}" aria-pressed="${kap.sp===i}" class="${s.trim()?'':'leer'}" aria-label="Seite ${i+1}">${i+1}</button>`).join('')}</div>
${x.plan?`<p class="info">Seitenplan: ${x.plan.seiten[kap.sp].map(n=>esc(BK(n).name)).join(' + ')}</p>`:''}
<textarea class="satz" id="i-satz" data-st="1" placeholder="## Überschrift&#10;Text der Seite …">${esc(c.t.seiten[kap.sp])}</textarea>
<details><summary class="muted" style="cursor:pointer;min-height:40px;display:flex;align-items:center">Auszeichnungen für Kästen, Flipchart, Tabellen …</summary><div class="syntax">${esc(Satz.SYNTAX)}</div></details>
${c.t.seiten.some(s=>s.trim())?'':`<div class="bar" style="margin-top:8px"><button class="btn sec" data-act="bsp">Beispieltext laden</button></div>`}`)}
${fld('startseite','Erste Seitenzahl des Buchs',`<input id="i-ss" data-ss="1" inputmode="numeric" value="${esc(x.startSeite||9)}" style="max-width:8em"><p class="info">Kapitel ${esc(c.nr)} beginnt auf Seite ${(x.startSeite||9)+kap.k*8}. Rechte Seiten haben ungerade Zahlen, dort liegt der breitere Bundsteg links.</p>`)}`}
function wordsFor(st){const F=Satz.format(st);return Math.round((F.w-30)*(F.h-45)/(118*164)*290)}
async function runTexter(){const c=curText();if(!sample){agentOut='Die Agenten sind in dieser Ansicht nicht verfügbar.';return pult()}if(!c||!c.t)return;
if(c.t.seiten.some(s=>s.trim())&&texterArm!==c.key){texterArm=c.key;agentOut='Der Texter ersetzt den vorhandenen Text dieses Kapitels. Tippe noch einmal auf „Agent fragen“, wenn du das willst.';return pult()}texterArm=null;
busy=true;agentOut='Schreibt 8 Seiten … das dauert etwa eine Minute.';pult();
const st=satzState(c.x),m=modOf(c.p,c.x),wmax=wordsFor(st);
const plan=c.x.plan?c.x.plan.seiten.map((pg,i)=>`Seite ${i+1}: `+pg.map(n=>{const b=BK(n);return b.name+' ('+b.aufgabe+')'}).join(' + ')).join('\n'):'frei';
const bkey=id=>Object.keys(Satz.BOXKEYS).find(k=>Satz.BOXKEYS[k]===id&&/^[A-Z]+$/.test(k))||Object.keys(Satz.BOXKEYS).find(k=>Satz.BOXKEYS[k]===id);const boxen=G.boxen.filter(b=>S.layout.boxen.includes(b.id)&&bkey(b.id)).map(b=>`[${bkey(b.id)}] = ${b.id==='tipp'?(S.brand.signatur||b.name):b.name}${b.warum?' ('+b.warum+')':''}`).join(', ');
const vorl=await msFor(c.x,String(c.nr));
try{const r=await sample.json(`${RULES}\n\n${agentSystem('autor')}\n\nRolle: Texter im ResonanzDesigner. Schreibe den druckfertigen Text für EIN Kapitel mit genau 8 Seiten (${Satz.format(st).name}). Eine volle Textseite fasst höchstens ${wmax} Wörter; mit Kasten, Bild, Flipchart oder Tabelle deutlich weniger. Lieber knapp: Seiten dürfen nicht überlaufen.${st.layout.stil&&Satz.anpassung(st.layout).auftakt!=='aus'?' Seite 1 beginnt mit einem gestalteten Kapitelauftakt (Nummer und Titel), dort passt nur etwa zwei Drittel des Texts.':''}\n\nSTIL: Natürlich, menschlich, wie ein erfahrener Praktiker spricht. ${S.mandant.ansprache||'Du'}-Ansprache. Kurze und mittlere Sätze im Wechsel, konkrete Bilder, keine Floskeln, keine Aufzählungsflut, keine Sätze wie „In der heutigen schnelllebigen Zeit“. Nutze die maritime Bildwelt des Projekts sparsam. Fallgeschichten kennzeichnest du als verdichtet.${S.mandant.textproben?' Orientiere dich an Ton und Rhythmus dieser TEXTPROBEN DES AUTORS: '+S.mandant.textproben.slice(0,2500):''}${S.mandant.nogo?' NIE VERWENDEN: '+S.mandant.nogo:''} ERFINDE KEINE Studien, Zahlen oder Zitate: Ein [STUDIE]-Kasten enthält entweder einen allgemein bekannten, sicheren Befund mit dem Zusatz *(Quelle im Lektorat prüfen)* oder einen Rechercheauftrag „Rechercheauftrag: …“. Persönliche Erfahrungen des Autors erfindest du nicht; im Signaturkasten formulierst du allgemein.\n\nAUSZEICHNUNG (nur diese verwenden; jede Seite beginnt mit einer ## Überschrift):\n${Satz.SYNTAX}\nKästen: ${boxen}. Bevorzugt: ${S.layout.boxen.join(', ')}. Höchstens 2 Kästen pro Seite.\n\nBUCH: ${c.x.titel||TYPEN[c.x.typ][0]}\nMODUL: ${m?JSON.stringify({nr:m.nr,name:m.name,leitfrage:m.leitfrage,leitsatz:m.leitsatz,triade:m.triade,figur:m.ratgeberfigur}):'–'}\nKAPITEL: ${JSON.stringify(c.u)}\nSEITENPLAN:\n${plan}\n${c.x.exposes&&c.x.exposes[c.nr]?'EXPOSÉ (verbindlich):\n'+c.x.exposes[c.nr]:''}\n${(c.x.kapbrief||{})[c.nr]?'ZIEL DES AUTORS FÜR DIESES KAPITEL:\n'+c.x.kapbrief[c.nr]:''}
${vorl?'VORLAGE: VORHANDENER TEXT DES AUTORS FÜR DIESES KAPITEL (das ist die Grundlage: Inhalte, Beispiele, Formulierungen, die gut sind, übernehmen; auf Seitenplan, Stil und Auszeichnung bringen; kürzen, wo es nicht passt; nichts Neues erfinden; fehlt etwas Wichtiges, in hinweis nennen; KI-Floskeln menschlich umschreiben):\n'+vorl:''}\n${m&&m.kern?'KERNBOTSCHAFT DES MODULS: '+m.kern:''}\n${materialText(c.p,c.x.modul,25)?'MATERIAL (nur verwenden, was passt; Belegstatus beachten, unsichere Quellen mit *(Quelle im Lektorat prüfen)* kennzeichnen):\n'+materialText(c.p,c.x.modul,25):''}\n\n${anspracheText('kapitel',c.nr)}\n\n${ctx()}\n\nAntwort NUR als JSON: {"seiten":["Text Seite 1", … genau 8 Einträge],"hinweis":"ein Satz an den Autor: was er prüfen oder ergänzen sollte"}`,{modelTier:'complex'});
if(!r||!Array.isArray(r.seiten))throw {text:'Der Texter hat keine Seiten geliefert. Bitte noch einmal versuchen.'};
await snapText(c,'vor dem Neuschreiben durch den Texter');c.t.seiten=r.seiten.map(String).concat(Array(8).fill('')).slice(0,8);saveText(c);kap.sp=0;agentOut=(r.hinweis||'Fertig.')+' Prüfe die Seiten rechts in der Vorschau. Rot markierte Seiten laufen über.'}
catch(err){agentOut=err&&err.code==='not_granted'?'Du hast den Agenten keinen Zugriff erlaubt.':(err&&err.text)||'Der Texter konnte gerade nicht antworten'+(err&&err.code==='rate_limited'?' (zu viele Anfragen, bitte kurz warten).':'.')}
busy=false;rerender()}
async function runKuerzen(){const c=curText();if(!sample||!c||!c.t)return;busy=true;agentOut='Kürzt Seite '+(kap.sp+1)+' …';pult();
try{const r=await sample.json(`${RULES}\n\n${agentSystem('stillektor')}\n\nRolle: Lektor. Diese Buchseite läuft im Satz über. Kürze sie um etwa ein Viertel. Behalte Aussage, Ton, Überschrift und Auszeichnungen (## , - , [TIPP] usw.) bei. Streiche Wiederholungen und Füllsätze zuerst.\n\nSEITE:\n${c.t.seiten[kap.sp]}\n\nAntwort NUR als JSON: {"text":"gekürzte Seite"}`);
if(r&&r.text){await snapText(c,'vor dem Kürzen von Seite '+(kap.sp+1));c.t.seiten[kap.sp]=String(r.text);saveText(c);agentOut='Gekürzt. Prüfe die Vorschau.'}}catch(err){agentOut='Kürzen hat nicht geklappt.'}
busy=false;rerender()}

let dict=null,dTarget=null,dState='idle';
const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
function addMics(){if(!dict)return;document.querySelectorAll('main input:not([type]),main textarea').forEach(el=>{if(!el.id||el.parentElement.classList.contains('micw'))return;const w=document.createElement('span');w.className='micw';w.style.display='block';w.style.flex='1';el.replaceWith(w);w.appendChild(el);const b=document.createElement('button');b.type='button';b.className='mic'+(dTarget===el.id&&dState!=='idle'?' on':'');b.dataset.mic=el.id;b.setAttribute('aria-label','Diktieren');b.innerHTML=MIC;w.appendChild(b)})}
function micClick(id){if(!dict)return;
if(dState!=='idle'&&dTarget===id){dict.stop().catch(()=>{});return}
if(dState!=='idle'){dict.stop().catch(()=>{})}
dTarget=id;dict.start({language:'de'}).catch(e=>{const c=e&&e.code;if(c==='unavailable'||c==='not_granted'){dict=null;render()}});}
function appendTo(id,t){const el=document.getElementById(id);if(!el||!t)return;const v=el.value;el.value=v+(v&&!/\s$/.test(v)?' ':'')+t.trim();el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
function showPartial(t){document.querySelectorAll('.partial').forEach(x=>x.remove());const el=dTarget&&document.getElementById(dTarget);if(!el||!t)return;const p=document.createElement('div');p.className='partial';p.textContent=t;el.parentElement.after(p)}
function wireDict(d){dict=d;if(!d)return;
d.onPartial(({text})=>showPartial(text));
d.onFinal(({text})=>{showPartial('');appendTo(dTarget,text)});
d.onState(({state,reason})=>{dState=state;document.querySelectorAll('.mic').forEach(b=>b.classList.toggle('on',state!=='idle'&&b.dataset.mic===dTarget));if(state==='idle'){showPartial('');if(reason==='unavailable'||reason==='not_granted'){dict=null;render()}}});render()}

const AG=[
['Mandanten-Lotse','Schärft dein Profil und stellt die Fragen, die noch fehlen.','lotse'],
['Art Director','Prüft dein Brand-Kit auf Lesbarkeit, Druck und Wiedererkennung.','art'],
['Art Director','Prüft die Gestaltungsvorlage auf Lesbarkeit, Einheitlichkeit und Druck.','gest'],
['Programmleitung','Prüft, ob die Idee trägt: Kernidee, Zielgruppe, Vorher-Nachher, Sammlung und Recherche. Sagt, was noch fehlt.','prog'],
['Konzept-Lotse','Prüft, ob Idee, Module und Material zusammenpassen, und sagt, was als Nächstes dran ist.','kzl'],
['Programmleitung','Schlägt eine Produktfamilie mit Produkttreppe vor.','fam'],
['Produkt-Cockpit','Arbeitet an der gewählten Station des gewählten Produkts: Entwurf schreiben oder überarbeiten.','ck'],
['Kapitel-Architekt','Schreibt ein Seiten-Exposé für das gewählte Kapitel: was auf jede der 8 Seiten kommt.','kap'],
['Texter','Schreibt aus Seitenplan, Exposé und Wissensbasis den Text für alle 8 Seiten, in der Länge, die auf die Seiten passt.','text'],
['Ansprache-Coach','Prüft, ob deine Ansprache-Einstellungen zu Zielgruppe, Idee und Fernrohr passen, und sagt, was er ändern würde.','ansp'],
['Markt-Team','Entwirft Veröffentlichung und Vermarktung des gewählten Produkts oder wertet das Kundenfeedback aus.','markt']];

