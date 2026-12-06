/* ---------- Konzept-Werkstatt: Idee → KI-Entwurf → Ändern → Freigeben ---------- */
const WICHTIG=['Belegbare Studien','Wissenschaftliche Modelle und Theorien','Weltweit führende Experten','Deutschsprachige Experten','Praxisbeispiele und Fallstudien','Zahlen und Statistiken','Gegenpositionen und Kritik','Belegte Zitate'];
const ARTEN=['Studie','Modell','Experte','Praxis','Zahl','Gegenposition','Zitat','Eigenes'];
const BELEG={sicher:'KI-Wissen, gut bekannt · Quelle prüfen',pruefen:'KI-Wissen · unsicher, prüfen',auftrag:'Rechercheauftrag',web:'belegt (Web-Recherche)',eigen:'eigenes Material'};
let kz={tab:'idee',mod:0,busy:'',msg:''},MAT={},matT=null;
function KZ(p){p.konzept=p.konzept||{};const k=p.konzept;
k.idee=k.idee||{briefing:'',entwurf:'',status:'offen'};
k.module=k.module||{briefing:'',vorlage:p.wissen?'wissen':'ki',anzahl:8,liste:[],begruendung:'',status:'offen'};
k.material=k.material||{schwerpunkte:'',wichtig:['Belegbare Studien','Weltweit führende Experten','Praxisbeispiele und Fallstudien'],personen:'',scope:'',status:'offen'};
k.modkonz=k.modkonz||{};return k}
function MK(p,name){const k=KZ(p);k.modkonz[name]=k.modkonz[name]||{briefing:'',kern:'',leitsatz:'',text:'',kapitel:[],status:'offen'};return k.modkonz[name]}
function stageOf(p,path){const a=path.split('|'),k=KZ(p);return a[0]==='modkonz'?MK(p,a[1]):k[a[0]]}
function setDeep(o,path,v){const a=path.split('|');let t=o;for(let i=0;i<a.length-1;i++){const n=a[i+1];t[a[i]]=t[a[i]]??(/^\d+$/.test(n)?[]:{});t=t[a[i]]}t[a[a.length-1]]=v}
function getDeep(o,path){return path.split('|').reduce((t,k)=>t==null?t:t[k],o)}
const chip=st=>`<span class="kzs ${st.status}">${st.status==='frei'?'Freigegeben ✓'+(st.frei?' · '+new Date(st.frei).toLocaleDateString('de-DE'):''):st.status==='entwurf'?'Entwurf, noch nicht freigegeben':'Offen'}</span>`;
function MATof(p){if(MAT[p.id]===undefined){MAT[p.id]=null;(async()=>{let d=null;try{if(col){const s=await col.doc('material-'+p.id).get();if(s&&s.exists)d=JSON.parse(JSON.stringify(s.data()))}}catch(e){}MAT[p.id]={items:(d&&d.items)||[],anfrage:d&&d.anfrage||null};if(S.step===4||S.step===7||S.step===8)rerender()})()}return MAT[p.id]}
function saveMat(p){const m=MAT[p.id];if(!m)return;clearTimeout(matT);if(!col)return;setSave('Speichert …');matT=setTimeout(async()=>{try{await col.doc('material-'+p.id).set(m);setSave('Gespeichert ✓')}catch(e){setSave('Speichern fehlgeschlagen')}},600)}
function materialText(p,modul,max=40){const m=MAT[p.id];if(!m||!m.items.length)return '';return m.items.filter(i=>!i.modul||i.modul===modul||!modul).slice(0,max).map(i=>`- [${i.art}] ${i.thema}: ${i.inhalt}${i.quelle?' (Quelle: '+i.quelle+')':''} {${BELEG[i.beleg]||i.beleg}}`).join('\n').slice(0,7000)}
function konzeptText(p){const k=p.konzept;if(!k)return '';let t='';if(k.idee&&k.idee.status==='frei')t+='FREIGEGEBENES PROJEKTKONZEPT:\n'+k.idee.entwurf.slice(0,2500)+'\n';return t}
// Modul-Konzept ersetzt nach Freigabe die Kapitelstruktur aus der Wissensbasis
function modKonzept(p,name,base){const mk=p.konzept&&p.konzept.modkonz&&p.konzept.modkonz[name];if(!mk||mk.status!=='frei'||!mk.kapitel||!mk.kapitel.length)return base;
const nr=base?base.nr:(p.module.indexOf(name)+1);return {...(base||{}),nr,name,leitfrage:mk.leitfrage||(base&&base.leitfrage)||'',leitsatz:mk.leitsatz||(base&&base.leitsatz)||'',kern:mk.kern,
unterthemen:mk.kapitel.map((c,i)=>({nr:nr+'.'+(i+1),titel:c.titel,leitfrage:c.leitfrage,ziel:c.ziel,bausteine:(base&&base.unterthemen[i]&&base.unterthemen[i].bausteine)||[]}))}}

function gate(ok,was){return ok?'':`<p class="gate">Zuerst ${was} freigeben. Die KI baut auf freigegebenen Stufen auf, damit nichts auf ungeprüftem Material steht.</p>`}
function kzButtons(key,st,label,ok){const has=key==='material'?false:(st.entwurf||st.text||(st.liste&&st.liste.length)||(st.kapitel&&st.kapitel.length));
return `<div class="bar" style="align-items:center"><button class="btn coral" data-kzai="${key}" ${!ok||!sample||kz.busy?'disabled':''}>${kz.busy===key?'KI arbeitet …':has?'Neu entwerfen':label}</button><button class="lnk who" data-tsel="${KZA[key.split('|')[0]]}">Es arbeitet: ${esc(AN(KZA[key.split('|')[0]]))}</button></div>`}
function kzReview(key,st,ok){return `<div class="rev"><label for="fb-${key.replace(/\W/g,'_')}">Was soll anders werden oder fehlt noch?</label><div class="bar" style="flex-wrap:nowrap;margin-top:4px"><input id="fb-${key.replace(/\W/g,'_')}" data-kzfb="${key}" placeholder="z. B. Mehr Praxis, weniger Theorie. Modul 3 und 4 tauschen."><button class="btn sec" data-kzrev="${key}" ${!ok||!sample||kz.busy?'disabled':''}>Überarbeiten</button></div>
<div class="bar"><button class="btn" data-kzok="${key}" ${st.status==='frei'?'disabled':''}>${st.status==='frei'?'Freigegeben ✓':'So passt es: freigeben'}</button></div></div>`}
let kzFb={};

function viewKonzept(){const p=P();if(!p)return `<h2>Konzept</h2><p class="lead">Lege zuerst ein Projekt an.</p><button class="btn" data-step="3">Zum Projekt</button>`;
const k=KZ(p),tabs=[['idee','Idee',k.idee],['module','Module',k.module],['material','Material',k.material],['modkonz','Modul-Konzepte',{status:p.module.length&&p.module.filter(Boolean).every(n=>MK(p,n).status==='frei')?'frei':'offen'}]];
const head=`<h2>Konzept: ${esc(p.name||'Projekt')}</h2><p class="lead">Auf jeder Stufe gleich: Du beschreibst deine Idee (gern gesprochen), die KI macht einen Entwurf, du änderst ihn oder sagst, was anders werden soll, und gibst ihn dann bewusst frei.</p>
<div class="kztabs">${tabs.map(([id,n,st],i)=>`<button data-kzt="${id}" aria-pressed="${kz.tab===id}" class="${st.status}"><b>${i+1}</b>${n}</button>`).join('')}</div>${kz.msg?`<p class="kzmsg">${esc(kz.msg)}</p>`:''}`;
return head+({idee:kzIdee,module:kzModule,material:kzMaterial,modkonz:kzModkonz}[kz.tab])(p,k)}

function kzIdee(p,k){const st=k.idee;
return `<div class="kzh"><h3>1 · Projektidee</h3>${chip(st)}</div>
${fld('kz_idee','Deine Idee, frei erzählt',`<textarea id="kz-idee-b" data-kz="idee|briefing" placeholder="Worum geht es? Für wen? Was sollen Leser danach können? Was ist dir persönlich wichtig? Einfach drauflossprechen, die KI sortiert.">${esc(st.briefing)}</textarea>`)}
${IDX[p.id]&&IDX[p.id].papier&&IDX[p.id].papier.entwurf?`<div class="bar"><button class="btn sec" data-kzpap="1">Ideenpapier aus der Ideenwerkstatt als Grundlage übernehmen</button></div>`:''}${kzButtons('idee',st,'KI-Entwurf erstellen',true)}
${st.entwurf?fld('kz_entwurf','KI-Entwurf: Projektkonzept',`<textarea class="tall" id="kz-idee-e" data-kz="idee|entwurf">${esc(st.entwurf)}</textarea><p class="info">Ändere direkt im Text, was nicht passt. Deine Änderungen bleiben beim Überarbeiten erhalten.</p>`)+kzReview('idee',st,true):''}`}

function kzModule(p,k){const st=k.module,ok=k.idee.status==='frei',w=WB(p);
const vor=[['ki','KI schlägt Module vor']].concat(w?[['wissen','Aus Wissensbasis: '+(w.name||p.wissen)]]:[]);
return `<div class="kzh"><h3>2 · Module</h3>${chip(st)}</div>${gate(ok,'die Projektidee')}
${fld('kz_vorlage','Ausgangspunkt',`<div class="opt">${vor.map(([id,n])=>`<button data-kzv="${id}" aria-pressed="${st.vorlage===id}">${esc(n)}</button>`).join('')}</div>
${st.vorlage==='wissen'&&w?`<p class="info">Die KI startet mit deinen ${w.module.length} vordefinierten Modulen (${w.module.map(m=>esc(m.name)).join(', ')}) und prüft sie gegen dein Konzept.</p>`:`<label class="inl">Anzahl Module <select id="kz-anz" data-kz="module|anzahl">${[3,4,5,6,7,8,9,10,12].map(n=>`<option ${+st.anzahl===n?'selected':''}>${n}</option>`).join('')}</select></label>`}`)}
${fld('kz_modbrief','Was sollen die Module abdecken?',`<textarea id="kz-mod-b" data-kz="module|briefing" placeholder="Reihenfolge, Logik, was unbedingt rein muss, was du weglassen willst.">${esc(st.briefing)}</textarea>`)}
${kzButtons('module',st,'KI-Vorschlag für Module',ok)}
${st.liste.length?fld('kz_modliste','Vorschlag: Module',`${st.begruendung?`<p class="info" style="margin:0 0 8px">${esc(st.begruendung)}</p>`:''}<div class="mlist">${st.liste.map((m,i)=>`<div><em>${String(i+1).padStart(2,'0')}</em><input id="kz-mn${i}" data-kz="module|liste|${i}|name" value="${esc(m.name)}" aria-label="Modul ${i+1} Name"><input id="kz-ml${i}" data-kz="module|liste|${i}|leitfrage" value="${esc(m.leitfrage)}" placeholder="Leitfrage" aria-label="Modul ${i+1} Leitfrage"><button class="x" data-kzdel="${i}" aria-label="Modul ${i+1} entfernen">×</button></div>`).join('')}</div><div class="bar"><button class="btn sec" data-kzadd="1">+ Modul</button></div><p class="info">Mit der Freigabe werden diese Module die Module deines Projekts.</p>`)+kzReview('module',st,ok):''}`}

function kzMaterial(p,k){const st=k.material,ok=k.idee.status==='frei',M=MATof(p);
const items=M?M.items.filter(i=>!st.scope||i.modul===st.scope):[];
return `<div class="kzh"><h3>3 · Materialsammlung</h3>${chip(st)}</div>${gate(ok,'die Projektidee')}
${fld('kz_scope','Wofür sammeln?',`<select id="kz-scope" data-kz="material|scope"><option value="">Ganzes Projekt</option>${p.module.filter(Boolean).map(m=>`<option ${st.scope===m?'selected':''}>${esc(m)}</option>`).join('')}</select>`)}
${fld('kz_schwer','Worum soll es inhaltlich gehen?',`<textarea id="kz-mat-s" data-kz="material|schwerpunkte" placeholder="Themen, Fragen, Thesen, die du belegen oder vertiefen willst.">${esc(st.schwerpunkte)}</textarea>`)}
${fld('kz_wichtig','Was ist dir dabei besonders wichtig?',`<div class="checks">${WICHTIG.map((w,i)=>`<label><input type="checkbox" data-kzw="${esc(w)}" ${st.wichtig.includes(w)?'checked':''}> ${esc(w)}</label>`).join('')}</div>`)}
${fld('kz_personen','Diese Personen und Quellen gezielt einbeziehen',`<textarea id="kz-mat-p" data-kz="material|personen" placeholder="z. B. Hermann Scherer, Dirk Kreuter, Robert Cialdini, ein bestimmtes Buch">${esc(st.personen)}</textarea>`)}
${kzButtons('material',st,items.length?'Mehr Material sammeln':'KI-Materialsammlung erstellen',ok)}
${!M?'<p class="muted">Lädt …</p>':`<div class="mat">${items.length?ARTEN.filter(a=>items.some(i=>i.art===a)).map(a=>`<h4>${a}</h4>${items.filter(i=>i.art===a).map(i=>`<div class="mi"><div><b>${esc(i.thema)}</b> ${esc(i.inhalt)}${i.quelle?`<small>Quelle: ${esc(i.quelle)}${i.url&&/^https:\/\//.test(i.url)?` · <a href="${esc(i.url)}" target="_blank" rel="noopener">Link</a>`:''}</small>`:''}<span class="bl ${esc(i.beleg)}">${esc(BELEG[i.beleg]||i.beleg)}</span>${!st.scope&&i.modul?`<span class="bl">${esc(i.modul)}</span>`:''}</div><button class="x" data-matdel="${esc(i.id)}" aria-label="Eintrag entfernen">×</button></div>`).join('')}`).join(''):'<p class="muted">Noch kein Material'+(st.scope?' für '+esc(st.scope):'')+'.</p>'}</div>
${fld('kz_eigen','Eigenes Material hinzufügen',`<textarea id="kz-own" data-kzown="1" placeholder="Eine eigene Erfahrung, ein Beispiel aus der Praxis, ein Modell, das du nutzt …">${esc(kzOwn)}</textarea><div class="bar"><button class="btn sec" data-act="matOwn">Hinzufügen</button></div>`)}
${items.length?kzReview('material',st,ok):''}
<div class="druck"><b>Web-Recherche mit echten Quellen</b><p style="margin:6px 0">Die KI im Studio kann nicht im Internet suchen. Sie sammelt aus ihrem Wissen, deshalb steht bei jedem Punkt, wie sicher er ist. Für überprüfte Studien, Bücher und Links forderst du eine Web-Recherche an.</p><div class="bar"><button class="btn sec" data-act="webRech" ${ok?'':'disabled'}>Web-Recherche anfordern</button></div>${M&&M.anfrage?`<p class="info">Angefordert am ${esc(new Date(M.anfrage.am).toLocaleString('de-DE'))} für ${esc(M.anfrage.scope||'das ganze Projekt')}. Sag Claude im Chat: „Mach die Web-Recherche für ${esc(p.name)}.“</p>`:''}</div>`}`}
let kzOwn='';

function kzModkonz(p,k){const ok=k.module.status==='frei',mods=p.module.filter(Boolean);
if(!mods.length)return `<div class="kzh"><h3>4 · Modul-Konzepte</h3></div>${gate(false,'die Module')}`;
if(kz.mod>=mods.length)kz.mod=0;const name=mods[kz.mod],st=MK(p,name),w=WB(p),base=w&&w.module.find(m=>m.name===name);
return `<div class="kzh"><h3>4 · Modul-Konzepte</h3>${chip(st)}</div>${gate(ok,'die Module')}
<div class="opt" style="margin-bottom:14px">${mods.map((m,i)=>`<button data-kzm="${i}" aria-pressed="${kz.mod===i}">${String(i+1).padStart(2,'0')} ${esc(m)}${MK(p,m).status==='frei'?' ✓':''}</button>`).join('')}</div>
${fld('kz_mbrief','Modul '+esc(name)+': worauf kommt es dir an?',`<textarea class="tall" id="kz-mk-b" data-kz="modkonz|${esc(name)}|briefing" placeholder="Was soll der Schwerpunkt sein? Was sollen Leser danach können? Deine persönlichen Schwerpunkte, Geschichten, Erfahrungen, Lieblingsbeispiele.">${esc(st.briefing)}</textarea>${base?`<p class="info">Vorlage aus der Wissensbasis: ${base.unterthemen.length} Unterthemen von „${esc(base.unterthemen[0].titel)}“ bis „${esc(base.unterthemen[base.unterthemen.length-1].titel)}“. Die KI nutzt sie als Ausgangspunkt.</p>`:''}`)}
${kzButtons('modkonz|'+name,st,'KI-Entwurf für dieses Modul',ok)}
${st.kapitel.length||st.text?fld('kz_mk','KI-Entwurf: Modulkonzept',`<label class="sub" for="kz-mk-k">Kernbotschaft</label><textarea id="kz-mk-k" data-kz="modkonz|${esc(name)}|kern">${esc(st.kern)}</textarea>
<label class="sub" for="kz-mk-l">Leitsatz</label><input id="kz-mk-l" data-kz="modkonz|${esc(name)}|leitsatz" value="${esc(st.leitsatz)}">
<label class="sub" for="kz-mk-t">Modulbeschreibung</label><textarea class="tall" id="kz-mk-t" data-kz="modkonz|${esc(name)}|text">${esc(st.text)}</textarea>
<label class="sub">Kapitel</label><div class="klist">${st.kapitel.map((c,i)=>`<div><em>${i+1}</em><input id="kz-kt${i}" data-kz="modkonz|${esc(name)}|kapitel|${i}|titel" value="${esc(c.titel)}" aria-label="Kapitel ${i+1} Titel"><input id="kz-kl${i}" data-kz="modkonz|${esc(name)}|kapitel|${i}|leitfrage" value="${esc(c.leitfrage)}" placeholder="Leitfrage" aria-label="Kapitel ${i+1} Leitfrage"><input id="kz-kz${i}" data-kz="modkonz|${esc(name)}|kapitel|${i}|ziel" value="${esc(c.ziel)}" placeholder="Ziel: Was kann der Leser danach?" aria-label="Kapitel ${i+1} Ziel"></div>`).join('')}</div>
<p class="info">Mit der Freigabe gelten diese Kapitel in der Kapitelwerkstatt und beim Texter.</p>`)+kzReview('modkonz|'+name,st,ok):''}`}

function J(x){return JSON.stringify(x)}
async function runKZ(key,fb){const p=P();if(!p||!sample)return;const k=KZ(p);
if((key==='idee'||key.startsWith('modkonz|'))&&!String(stageOf(p,key).briefing||'').trim()){kz.msg='Beschreib zuerst in eigenen Worten, worum es dir geht. Tippen oder sprechen, ganz wie du magst.';return rerender()}kz.busy=key;kz.msg='';rerender();
const base=`${RULES}\n\n${agentSystem(KZA[key.split('|')[0]])}\n\n${ctx()}\n${konzeptText(p)}`;const rev=fb!==undefined;
try{
if(key==='idee'){const st=k.idee;
const r=await sample.json(`${base}\n\nRolle: Programmleitung und Lektorat. Der Autor beschreibt seine Projektidee frei, oft diktiert und daher unsortiert. Formuliere daraus ein klares Projektkonzept in SEINER Sprache und mit SEINEN Begriffen. Nichts erfinden, was er nicht gesagt hat; Lücken als offene Fragen benennen.\n\nIDEE DES AUTORS:\n${st.briefing}\n${rev?`\nBISHERIGER ENTWURF (vom Autor ggf. von Hand geändert, diese Änderungen beibehalten):\n${st.entwurf}\n\nRÜCKMELDUNG DES AUTORS: ${fb}\nÜberarbeite den Entwurf genau nach dieser Rückmeldung.`:''}\n\nAntwort NUR als JSON: {"kernidee":"ein Satz","leser":"Leser-Persona in 2-3 Sätzen","text":"Projektkonzept als Text mit diesen Abschnitten, jeweils als eigene Zeile mit Doppelpunkt: Worum es geht: … / Für wen: … / Was Leser danach können: … / Was es besonders macht: … / Offene Fragen: …"}`,{modelTier:'complex'});
st.entwurf=String(r.text||'');st.kernidee=r.kernidee||'';st.leser=r.leser||'';st.status='entwurf';kz.msg=rev?'Überarbeitet. Prüfe den Entwurf und gib ihn frei, wenn er passt.':'Entwurf fertig. Ändere ihn von Hand oder sag unten, was anders werden soll.'}
else if(key==='module'){const st=k.module,w=WB(p);
const vorl=st.vorlage==='wissen'&&w?`VORDEFINIERTE MODULE (Ausgangspunkt, möglichst beibehalten und nur begründet ändern): ${J(w.module.map(m=>({name:m.name,leitfrage:m.leitfrage,begriff:m.begriff})))}`:`Gewünschte Anzahl: ${st.anzahl} Module.`;
const r=await sample.json(`${base}\n\nRolle: Programmleitung. Schlage die Modulstruktur des Projekts vor: eine logische Reise vom Ausgangspunkt zum Ziel des Lesers, jedes Modul mit klarem Namen (1-3 Wörter, einprägsam, zur Bildwelt des Projekts passend) und einer Leitfrage aus Lesersicht.\n${vorl}\nWÜNSCHE DES AUTORS: ${st.briefing||'–'}\n${rev?`\nBISHERIGER VORSCHLAG (ggf. von Hand geändert): ${J(st.liste)}\nRÜCKMELDUNG: ${fb}`:''}\n\nAntwort NUR als JSON: {"begruendung":"2-3 Sätze zur Logik der Reihenfolge","module":[{"name":"…","leitfrage":"…"}]}`);
st.liste=(r.module||[]).map(m=>({name:String(m.name||''),leitfrage:String(m.leitfrage||'')}));st.begruendung=r.begruendung||'';st.status='entwurf';kz.msg='Vorschlag fertig. Namen und Leitfragen kannst du direkt ändern.'}
else if(key==='material'){const st=k.material,M=MATof(p);if(!M)throw {text:'Material lädt noch.'};
const vorhanden=M.items.filter(i=>!st.scope||i.modul===st.scope).map(i=>i.thema).join('; ');
const r=await sample.json(`${base}\n\nRolle: Rechercheur im ResonanzDesigner. Erstelle eine Materialsammlung als Arbeitsgrundlage für ${st.scope?'das Modul „'+st.scope+'“':'das ganze Projekt'}. 12-20 Einträge, jeder ein konkreter, verwendbarer Baustein (Befund, Modell, Expertenposition, Praxisbeispiel, Zahl, Gegenposition).\nINHALTLICHE SCHWERPUNKTE: ${st.schwerpunkte||'aus dem Konzept ableiten'}\nBESONDERS WICHTIG: ${st.wichtig.join(', ')||'–'}\nGEZIELT EINBEZIEHEN: ${st.personen||'–'}\n${vorhanden?'SCHON VORHANDEN (nicht wiederholen): '+vorhanden:''}\n${rev?'DER AUTOR VERMISST NOCH: '+fb+' – liefere gezielt Einträge dazu.':''}\n\nEHRLICHKEIT IST PFLICHT: Du kannst nicht im Internet suchen. Nenne eine Quelle (Autor, Titel, Jahr) nur, wenn du dir sicher bist, dass es sie gibt; dann beleg "sicher". Wenn du dir bei Details unsicher bist: beleg "pruefen". Wenn du keine sichere Quelle kennst: beleg "auftrag", quelle leer, und beschreibe im inhalt, wonach gesucht werden muss. Keine wörtlichen Zitate, außer sie sind weithin dokumentiert. Bei genannten Personen: ihre bekannten Kernaussagen und Bücher sinngemäß zusammenfassen, Beleg "pruefen".\n\nAntwort NUR als JSON: {"items":[{"thema":"kurz","inhalt":"1-3 Sätze","art":"${ARTEN.slice(0,7).join('|')}","quelle":"","beleg":"sicher|pruefen|auftrag"}]}`,{modelTier:'complex'});
const neu=(r.items||[]).map(i=>({id:uid(),modul:st.scope||'',thema:String(i.thema||''),inhalt:String(i.inhalt||''),art:ARTEN.includes(i.art)?i.art:'Praxis',quelle:String(i.quelle||''),beleg:['sicher','pruefen','auftrag'].includes(i.beleg)?i.beleg:'pruefen'}));
M.items.push(...neu);saveMat(p);st.status='entwurf';kz.msg=neu.length+' Einträge ergänzt. Entferne, was nicht passt, oder sag, was noch fehlt.'}
else if(key.startsWith('modkonz|')){const name=key.slice(8),st=MK(p,name),w=WB(p),bm=w&&w.module.find(m=>m.name===name),lm=(k.module.liste||[]).find(m=>m.name===name);
const r=await sample.json(`${base}\n\nRolle: Programmleitung und Lektorat. Entwickle das Konzept für das Modul „${name}“${lm&&lm.leitfrage?' (Leitfrage: '+lm.leitfrage+')':''} als Grundlage für ein Impulsbuch mit 8 Kapiteln. Schreibe in der Sprache des Autors, natürlich, ohne Werbesprech. Seine Schwerpunkte haben Vorrang.\nSCHWERPUNKTE DES AUTORS:\n${st.briefing}\n${bm?'VORLAGE AUS DER WISSENSBASIS (als Ausgangspunkt nutzen, nach den Schwerpunkten anpassen): '+J({leitfrage:bm.leitfrage,leitsatz:bm.leitsatz,triade:bm.triade,unterthemen:bm.unterthemen.map(u=>({titel:u.titel,leitfrage:u.leitfrage,ziel:u.kernfunktion}))}):''}\nMATERIAL:\n${materialText(p,name,30)||'–'}\n${rev?`\nBISHERIGER ENTWURF (ggf. von Hand geändert, Änderungen beibehalten): ${J({kern:st.kern,leitsatz:st.leitsatz,text:st.text,kapitel:st.kapitel})}\nRÜCKMELDUNG: ${fb}`:''}\n\nAntwort NUR als JSON: {"kern":"Kernbotschaft in 2-3 Sätzen","leitsatz":"ein merkfähiger Satz","text":"Modulbeschreibung, 120-200 Wörter","kapitel":[{"titel":"…","leitfrage":"aus Lesersicht","ziel":"Was kann der Leser danach?"}]} mit genau 8 Kapiteln.`,{modelTier:'complex'});
st.kern=String(r.kern||'');st.leitsatz=String(r.leitsatz||'');st.text=String(r.text||'');st.kapitel=(r.kapitel||[]).slice(0,8).map(c=>({titel:String(c.titel||''),leitfrage:String(c.leitfrage||''),ziel:String(c.ziel||'')}));st.status='entwurf';kz.msg='Entwurf für '+name+' fertig. Ändere ihn direkt oder sag, was anders werden soll.'}
persist()}
catch(err){kz.msg=err&&err.code==='not_granted'?'Du hast der KI keinen Zugriff erlaubt.':(err&&err.text&&!err.code)?err.text:'Die KI konnte gerade nicht antworten'+(err&&err.code==='rate_limited'?' (zu viele Anfragen, bitte kurz warten).':'. Bitte noch einmal versuchen.')}
kz.busy='';rerender()}
function kzFreigeben(key){const p=P(),k=KZ(p),st=stageOf(p,key);st.status='frei';st.frei=new Date().toISOString();
if(key==='idee'){if(!p.idee&&st.kernidee)p.idee=st.kernidee;if(!p.leser&&st.leser)p.leser=st.leser;kz.msg='Projektidee freigegeben. Weiter mit den Modulen.';kz.tab='module'}
else if(key==='module'){p.module=st.liste.map(m=>m.name).filter(Boolean);kz.msg='Module freigegeben und ins Projekt übernommen. Weiter mit Material oder Modul-Konzepten.';kz.tab='material'}
else if(key==='material'){kz.msg='Materialsammlung freigegeben. Sie fließt in Modul-Konzepte, Exposés und Texte ein.';kz.tab='modkonz'}
else kz.msg='Modul freigegeben. Seine Kapitel gelten jetzt in der Kapitelwerkstatt.';
persist();rerender()}

