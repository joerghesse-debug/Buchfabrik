/* Stilvorlagen: 15 fertige Seitengestaltungen je für Minibuch, Buch und Workbook (Satz.STILE).
   Wahl für die Grundgestaltung oder für ein einzelnes Produkt (x.gest), danach feinanpassen (L.anp). */
const STFSPEC={'Inter':'wght@400;500;600;700;800','Fraunces':'ital,wght@0,400;0,600;0,700;1,400;1,600','Source Serif 4':'ital,wght@0,400;0,600;0,700;1,400','Barlow':'ital,wght@0,400;0,600;0,700;1,400','Lato':'ital,wght@0,400;0,700;1,400','Space Grotesk':'wght@400;500;700','DM Sans':'ital,wght@0,400;0,500;0,700;1,400','EB Garamond':'ital,wght@0,400;0,500;0,600;0,700;1,400;1,500','Kalam':'wght@400;700','Nunito':'ital,wght@0,400;0,600;0,700;0,800;1,400','Josefin Sans':'ital,wght@0,400;0,600;0,700;1,400','Work Sans':'ital,wght@0,400;0,500;0,600;0,700;1,400','Cormorant Garamond':'ital,wght@0,400;0,500;0,600;1,400;1,500','Literata':'ital,wght@0,300;0,400;0,600;0,700;1,400','Source Sans 3':'ital,wght@0,400;0,600;0,700;1,400','Outfit':'wght@400;500;600;700','Figtree':'ital,wght@0,400;0,600;0,700;0,800;1,400','Montserrat':'ital,wght@0,400;0,600;0,700;0,800;1,400','Open Sans':'ital,wght@0,400;0,600;0,700;1,400','Quicksand':'wght@400;500;600;700','Oswald':'wght@400;500;600;700','Zilla Slab':'ital,wght@0,400;0,600;0,700;1,400','Lora':'ital,wght@0,400;0,500;0,600;0,700;1,400','Manrope':'wght@400;600;700;800'};
const stFontsDone=new Set();
function stFonts(names){names.forEach(n=>{if(!STFSPEC[n]||stFontsDone.has(n))return;stFontsDone.add(n);const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+n.replace(/ /g,'+')+':'+STFSPEC[n]+'&display=swap';document.head.appendChild(l)})}
// Beispieltexte je Gattung: Seite 1 bekommt automatisch den Kapitelauftakt
const STBSP={
mini:[`Ein gutes Gespräch beginnt nicht mit deinem Angebot. Es beginnt mit der Frage, was dein Gegenüber gerade beschäftigt.

Wer zu früh erklärt, verkauft an einem Bedarf vorbei, den es so vielleicht gar nicht gibt.

Fragen sind dabei kein Trick. Sie zeigen, dass dich der Mensch interessiert und nicht nur der Auftrag.`,
`## Vier Fragen vor jedem Angebot
- Wie wichtig ist das Thema gerade?
- Wie sieht es heute aus?
- Was soll anders werden?
- Wie viel Zeit und Budget sind da?

[TIPP] Schreib die vier Fragen auf eine Karteikarte und leg sie beim nächsten Termin neben dich.`,
`[LEITSATZ] Wer fragt, führt.

## Dein Schritt heute
Denk an ein Gespräch der letzten Woche. Welche Frage hättest du früher stellen können?
[LINIEN] 4`],
buch:[`Montagmorgen, zehn Uhr. Der Kaffee steht, die Präsentation ist vorbereitet. Nach drei Folien merkt Jana, dass ihr Kunde innerlich längst woanders ist.

Was war passiert? Sie hatte über das gesprochen, was sie anbietet. Nicht über das, was ihren Kunden gerade umtreibt.

Genau hier setzt das Modul Anker an. Bevor du Kurs nimmst, prüfst du den Grund: Hält er, oder treibst du ab?

Fragen sind dabei kein Trick. Sie zeigen, dass dich der Mensch interessiert und nicht nur der Auftrag. Das spürt dein Gegenüber schon in den ersten Minuten, und es entscheidet mit darüber, ob es dir später zuhört.`,
`## Warum zwei Ohren und ein Mund?
Wer gute Fragen stellt, versteht schneller, worum es wirklich geht. Und er wirkt dabei nicht neugierig, sondern aufmerksam.

Bevor du dein Angebot erklärst, kläre gemeinsam vier Punkte:
- Wie wichtig ist das Thema?
- Wie ist die Lage heute?
- Was soll sich ändern?
- Welcher Rahmen steht zur Verfügung?

Diese vier Punkte klingen einfach. Im Alltag gehen sie trotzdem oft unter, weil wir unser Angebot gut kennen und es gern zeigen wollen.

[ZITAT] Das Wichtigste in der Kommunikation ist, zu hören, was nicht gesagt wird. | Peter F. Drucker`,
`## Der Anker im Gespräch
[BILD] Anker im klaren Wasser | Erst Halt finden, dann Kurs setzen.
Ein Anker gibt Halt, ohne festzuhalten. Im Gespräch sind das die ersten Minuten: Du lässt dein Gegenüber ankommen und hörst, was es mitbringt.

Halt heißt nicht Stillstand. Ein gut gesetzter Anker lässt dem Schiff Spielraum, damit es sich nach Wind und Strömung ausrichten kann.

[TIPP] Stell die erste Frage erst, wenn du selbst angekommen bist. Ein tiefer Atemzug reicht.

[LEITSATZ] Erst fragen. Dann zuhören.`],
work:[`In diesem Kapitel übst du, Gespräche mit Fragen zu eröffnen statt mit deinem Angebot. Du brauchst etwa 30 Minuten und einen Stift.
## Übung 1: Dein letztes Gespräch
Denk an ein Kundengespräch der letzten zwei Wochen. Was hast du als Erstes gesagt?
[LINIEN] 4
Welche Frage hätte das Gespräch in eine andere Richtung gelenkt?
[LINIEN] 4
Wie hat dein Gegenüber reagiert, als du dein Angebot vorgestellt hast?
[LINIEN] 4
[UEBUNG] Nimm dir für diese Übung bewusst Ruhe. Es gibt kein Richtig oder Falsch.
[TIPP] Wenn dir nichts einfällt: Frag dich, was dein Kunde vor dem Termin gedacht hat.`,
`## Übung 2: Deine vier Ankerfragen
Formuliere jede Frage so, wie du sie wirklich sagen würdest. Nicht wie im Lehrbuch.
[TABELLE] Anker | Meine Frage | Wann stelle ich sie?
Wichtigkeit | |
Situation | |
Wunsch | |
Rahmen | |
## Wie sicher fühlst du dich?
[SKALA] Wie leicht fällt es dir, vor dem Angebot zu fragen?
Was würde dir helfen, einen Punkt höher zu kommen?
[LINIEN] 4
[FLIPCHART] Vier Anker | Wichtigkeit | Situation | Wunsch | Rahmen
[MERKE] Eine gute Frage ist kurz und offen. Sie beginnt mit Was, Wie oder Wozu.`,
`## Dein Plan für die nächste Woche
[ ] Vier Fragen auf eine Karte schreiben
[ ] In zwei Gesprächen zuerst fragen
[ ] Nach jedem Gespräch eine kurze Notiz machen
[ ] Am Freitag fünf Minuten zurückschauen
## Was hast du gemerkt?
[LINIEN] 8
## Was nimmst du mit?
[LINIEN] 4
[FRAGE] Was war anders, als du zuerst gefragt hast?
[LEITSATZ] Wer fragt, führt.`]};
let stUI={g:'',open:'',ziel:'',msg:'',vorher:null,alle:false};
const stBooks=()=>{const p=P();return p?p.produkte.filter(x=>KAPBOOKS.includes(x.typ)):[]};
function stZiel(){return stUI.ziel?prodById(stUI.ziel):null}
function LT(){const x=stZiel();return x&&x.gest?x.gest:S.layout}
function LTw(){const x=stZiel();if(x){if(!x.gest)x.gest=JSON.parse(JSON.stringify(S.layout));return x.gest}return S.layout}
function stGattungFor(x){if(!x)return '';if(['work','prompt'].includes(x.typ))return 'work';if(['DIN A6','12,5 × 19'].includes(x.format))return 'mini';return 'buch'}
function stG(){const x=stZiel(),L=LT();return stUI.g||(x&&!x.gest?stGattungFor(x):'')||(L.stil&&L.gattung)||stGattungFor(x)||'buch'}
function stState(L){const x=stZiel(),l=JSON.parse(JSON.stringify(L)),f=x&&Satz.PRODUKTFORMAT[x.format];if(f&&L.gattung===stGattungFor(x))l.format=f;return {layout:l,brand:S.brand,mandant:S.mandant}}
function stPages(L,g,n){const st=stState(L);stFonts(Satz.schriften(st));return {st,pages:Satz.kapitel(st,{G,seiten:STBSP[g].slice(0,n||3),ersteSeite:9,kapitelNr:'1',kapitelTitel:'Erst fragen. Dann zuhören.',projekt:(P()&&P().name)||'ResonanzSystem',modul:'01 Anker',badge:'Impuls',marke:'8×8'})}}
function stName(L){const s=Satz.STILMAP[L.stil];return s?s.name+' · '+(Satz.GATTUNG[L.gattung]||Satz.GATTUNG.buch).name:''}
function viewStile(){const x=stZiel(),L=LT(),g=stG(),GT=Satz.GATTUNG[g],books=stBooks();
const cardW=150,zu=!!(L.stil&&Satz.STILMAP[L.stil])&&!stUI.alle&&!(x&&!x.gest);
const cards=zu?'':Satz.STILE.map(s=>{const Lx=Satz.stilLayout(JSON.parse(JSON.stringify(L)),s.id,g),{st,pages}=stPages(Lx,g,1);const on=L.stil===s.id&&L.gattung===g;
return `<button class="stcard${on?' on':''}" data-sto="${s.id}" aria-pressed="${stUI.open===s.id}">${sv(pages[0],cardW,st)}<b>${esc(s.name)}${on?' ✓':''}</b><small>${esc(s.kurz)}</small></button>`}).join('');
let det='';if(stUI.open&&Satz.STILMAP[stUI.open]){const s=Satz.STILMAP[stUI.open],Lx=Satz.stilLayout(JSON.parse(JSON.stringify(L)),s.id,g),{st,pages}=stPages(Lx,g,3);
det=`<div class="stdet" id="stdet"><div class="stdh"><b>${esc(s.name)} · ${esc(GT.name)}</b><button class="btn sec" data-stx="1">Schließen</button></div><p class="info">${esc(s.kurz)} Passt zu: ${esc(s.passt)}.</p>
<div class="stpages">${pages.map(h=>sv(h,240,st)).join('')}</div>
<div class="bar"><button class="btn coral" data-stw="${s.id}">Diesen Stil übernehmen${x?' für „'+esc(x.titel||TYPEN[x.typ][0])+'“':''}</button></div></div>`}
const A=L.stil?Satz.anpassung(L):null,bf=S.brand.farben||[];
const anp=A?`<p class="sec2">STIL ANPASSEN</p>${Object.entries(Satz.ANPASSUNG).map(([k,a])=>`<div class="grp"><label><span>${a.name}</span><button class="q" data-h="sta_${k}" aria-expanded="${open==='sta_'+k}" aria-label="Warum?">?</button></label>${open==='sta_'+k?`<p class="help">${a.warum}</p>`:''}<div class="opt">${a.opt.map(([v,n])=>{let lab=n;if(k==='akzent'){const i={c1:0,c2:1,c3:2}[v],f=bf[i];lab=`<i class="stsw" style="background:${f&&/^#[0-9a-f]{6}$/i.test(f.hex)?f.hex:['#0D1B2A','#C89A27','#FF6B4A'][i]}"></i>${esc(f&&f.name?f.name:n)}`}return `<button data-sta="${k}:${v}" aria-pressed="${A[k]===v}">${lab}</button>`}).join('')}</div></div>`).join('')}
<div class="bar"><button class="btn sec" data-stauf="1">Anpassungen zurücksetzen</button><button class="btn sec" data-stoff="1">Stil entfernen</button></div>`:'';
return `<p class="sec2">STILVORLAGEN</p>
<div class="grp"><label><span>Fertige Seitengestaltung wählen</span><button class="q" data-h="st_info" aria-expanded="${open==='st_info'}" aria-label="Warum?">?</button></label>${open==='st_info'?`<p class="help">Ein Stil legt fest, wie Kapitelanfang, Überschriften, Kästen, Tabellen und Seitenzahlen aussehen, und welche Schriften dazu passen. Die Farben kommen immer aus deinem Brand-Kit. Wähle zuerst die Buchart, denn ein Workbook braucht Schreibflächen, ein Minibuch dagegen ruhige, kurze Seiten. Danach kannst du alles einzeln anpassen.</p>`:''}
${books.length?`<div class="f" style="margin:4px 0 8px"><select data-stz="1" aria-label="Gilt für"><option value="">Gilt für: Grundgestaltung (alle Produkte)</option>${books.map(b=>`<option value="${b.id}" ${b.id===stUI.ziel?'selected':''}>Gilt für: ${esc(b.titel||TYPEN[b.typ][0])} · ${esc(b.format||'')}${b.gest?' (eigene Gestaltung)':''}</option>`).join('')}</select></div>`:''}
${x?(x.gest?`<p class="info">„${esc(x.titel||TYPEN[x.typ][0])}“ hat eine eigene Gestaltung${x.gest.stil?': '+esc(stName(x.gest)):''}. <button class="lnk" data-stgrund="1">Wieder die Grundgestaltung nutzen</button></p>`:`<p class="info">Dieses Produkt nutzt die Grundgestaltung${S.layout.stil?' ('+esc(stName(S.layout))+')':''}. Sobald du hier etwas wählst, bekommt es eine eigene.</p>`):''}
<div class="opt sttabs">${Object.entries(Satz.GATTUNG).map(([id,t])=>`<button data-stg="${id}" aria-pressed="${g===id}">${t.name}</button>`).join('')}</div><p class="info">${esc(GT.info)}</p>
${L.stil?`<p class="info"><b>Aktiv: ${esc(stName(L))}</b>${L.anp&&Object.keys(L.anp).length?' · angepasst':''}</p>`:''}
${stUI.msg?`<p class="info">${esc(stUI.msg)}${stUI.vorher?' <button class="lnk" data-stundo="1">Rückgängig</button>':''}</p>`:''}
${zu?`<div class="stakt">${(()=>{const {st,pages}=stPages(L,(Satz.GATTUNG[L.gattung]?L.gattung:'buch'),1);return sv(pages[0],110,st)})()}<div><b>${esc(Satz.STILMAP[L.stil].name)}</b><small>${esc(Satz.STILMAP[L.stil].kurz)}</small><button class="btn sec" data-stalle="1">Anderen Stil wählen (15 zur Auswahl)</button></div></div>`:`${det}<div class="stgrid">${cards}</div>${L.stil?'<div class="bar"><button class="btn sec" data-stalle="0">Auswahl zuklappen</button></div>':''}`}</div>${anp}`}
// Rechte Spalte: echte Satz-Seiten statt der Skizze, sobald ein Stil aktiv ist
function stPult(){const L=LT(),g=(Satz.GATTUNG[L.gattung]?L.gattung:'buch'),{st,pages}=stPages(L,g,3),W=Math.min((($('pult')||{}).clientWidth||360),560)-36,F=Satz.format(st);
return `<h3>Beispielseiten · ${esc(stName(L))}</h3><p class="muted">${esc(F.name)} mit 3 mm Beschnitt, so wie der Setzer druckt. Die Texte sind Beispiele.</p>${pages.map(h=>`<div style="margin-bottom:10px">${sv(h,W,st)}</div>`).join('')}<div style="height:18px"></div>`}
function stApply(id){const x=stZiel(),g=stG();stUI.vorher={ziel:stUI.ziel,hatte:x?!!x.gest:true,L:JSON.parse(JSON.stringify(x?(x.gest||null):S.layout))};
const cur=LTw(),n=Satz.stilLayout(JSON.parse(JSON.stringify(cur)),id,g);Object.keys(cur).forEach(k=>delete cur[k]);Object.assign(cur,n);
const F=Satz.FORMATE[n.format];stUI.msg=`„${Satz.STILMAP[id].name}“ ist übernommen${x?' für dieses Produkt':''}.${x?'':' Vorschauformat: '+(F?F.name:n.format)+'.'} Unten kannst du ihn anpassen.`;stUI.open='';stUI.alle=false;S.layoutOk=true}
function stUndo(){const v=stUI.vorher;if(!v)return;const x=v.ziel?prodById(v.ziel):null;if(x){if(v.L)x.gest=v.L;else delete x.gest}else S.layout=v.L;stUI.vorher=null;stUI.alle=true;stUI.msg='Rückgängig gemacht.'}
function stClick(d){
if(d.stg){stUI.g=d.stg;stUI.open='';stUI.msg='';stUI.alle=true;rerender();return true}
if(d.stalle!==undefined){stUI.alle=d.stalle==='1';stUI.open='';rerender();return true}
if(d.sto){stUI.open=stUI.open===d.sto?'':d.sto;rerender();requestAnimationFrame(()=>{const e=$('stdet');if(e&&e.scrollIntoView)e.scrollIntoView({block:'start',behavior:'smooth'})});return true}
if(d.stx){stUI.open='';rerender();return true}
if(d.stw){stApply(d.stw);persist();rerender();return true}
if(d.stundo){stUndo();persist();rerender();return true}
if(d.sta){const [k,v]=d.sta.split(':'),L=LTw();L.anp=L.anp||{};L.anp[k]=v;stUI.msg='';persist();rerender();return true}
if(d.stauf){const L=LTw();L.anp={};stUI.msg='Anpassungen zurückgesetzt.';persist();rerender();return true}
if(d.stoff){const L=LTw();stUI.vorher={ziel:stUI.ziel,hatte:true,L:JSON.parse(JSON.stringify(L))};delete L.stil;delete L.gattung;delete L.anp;stUI.msg='Stil entfernt. Die Einzeloptionen bleiben, wie sie waren.';persist();rerender();return true}
if(d.stgrund){const x=stZiel();if(x){stUI.vorher={ziel:stUI.ziel,hatte:true,L:JSON.parse(JSON.stringify(x.gest||null))};delete x.gest;stUI.msg='Das Produkt nutzt wieder die Grundgestaltung.'}persist();rerender();return true}
return false}
function stInput(t){if(t.dataset&&t.dataset.stz!==undefined){stUI.ziel=t.value;stUI.g='';stUI.open='';stUI.msg='';stUI.vorher=null;rerender();return true}return false}
