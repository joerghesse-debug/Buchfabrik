/* ---------- Agententeam: benannte Experten mit trainierbarem Profil ---------- */
const AC=JSON.parse($('acfg').textContent),AGT={};AC.abteilungen.forEach(d=>d.agenten.forEach(a=>AGT[a.id]={...a,abt:d.name}));
let AT={},atT=null,expSel='mentor',teamOpen=false,teamSel='',expOut='',expBusy=false,trIn={},lastMainId='';
const KZA={idee:'programmleitung',module:'strukturarchitekt',material:'rechercheur',modkonz:'programmleitung'};
const MAIN=()=>{if(S.step===6&&typeof ck!=='undefined'){const x=ckProd();if(x)return stageAgent(x,ck.st)}if(S.step===10&&typeof mk!=='undefined'){const x=ckProd();if(x&&(mk.tab==='veroeff'||mk.tab==='vermarktung'))return stageAgent(x,mk.tab);return 'kundenstimme'}return AC.studio_hauptagent[String(S.step)]||'mentor'};
const AN=id=>(AGT[id]&&AGT[id].name)||id;
function T(id){return AT[id]=AT[id]||{profil:'',zusatz:'',regeln:[],beispiele:[]}}
function trained(id){const t=AT[id];return !!t&&(!!t.profil||!!t.zusatz||(t.regeln||[]).length>0||(t.beispiele||[]).length>0)}
function saveAT(){clearTimeout(atT);if(!col){setSave('Nicht gespeichert (Speicher nicht verfügbar)');return}setSave('Speichert …');atT=setTimeout(async()=>{try{await col.doc('agenten').set(JSON.parse(JSON.stringify(AT)));setSave('Gespeichert ✓')}catch(e){setSave('Speichern fehlgeschlagen')}},600)}
function agentSystem(id){const a=AGT[id];if(!a)return '';const t=AT[id]||{};
return `DU BIST: ${a.name} (Abteilung ${a.abt}) im Agententeam im ResonanzDesigner. Aufgabe: ${a.aufgabe}
DEINE STÄRKEN: ${t.profil||a.kann.join('; ')}
ARBEITSWEISE: ${a.arbeitsweise}
GRENZEN: ${a.grenzen}${t.zusatz?'\nSO SOLLST DU FÜR DIESEN AUTOR ARBEITEN (vom Autor festgelegt, hat Vorrang): '+t.zusatz:''}${t.regeln&&t.regeln.length?'\nREGELN, DIE DER AUTOR DIR BEIGEBRACHT HAT (immer einhalten):\n'+t.regeln.map(r=>'- '+r.text).join('\n'):''}${t.beispiele&&t.beispiele.length?'\nANTWORTEN, DIE DEM AUTOR GEFALLEN HABEN (Ton, Tiefe und Form übernehmen, nicht kopieren):\n'+t.beispiele.map(b=>'---\n'+b.text).join('\n'):''}`}
function stepContent(){const p=P();let s='';try{switch(S.step){
case 0:s=JSON.stringify(S.mandant);break;case 1:s=JSON.stringify(S.brand);break;case 2:s=JSON.stringify(S.layout);break;
case 3:{if(!p)break;const d=IDX[p.id];s='KERNIDEE: '+(p.idee||'–')+'\nPERSONA: '+(p.leser||'–')+'\n'+ideenText(p)+(d?'\nSAMMLUNG:\n'+sammelText(d,4000)+'\nRECHERCHE:\n'+rechercheText(d,3000):'');break}
case 4:{if(!p)break;const k=KZ(p);s='PROJEKTIDEE ('+k.idee.status+'):\n'+(k.idee.entwurf||k.idee.briefing)+'\nMODULE ('+k.module.status+'): '+JSON.stringify(k.module.liste)+'\nMATERIAL:\n'+materialText(p,'',25)+'\nMODULKONZEPTE: '+JSON.stringify(Object.fromEntries(Object.entries(k.modkonz).map(([n,m])=>[n,{status:m.status,kern:m.kern,briefing:m.briefing,kapitel:(m.kapitel||[]).map(c=>c.titel)}])));break}
case 5:s=p?JSON.stringify(p.produkte.map(x=>({typ:TYPEN[x.typ]?.[0],titel:x.titel,modul:x.modul,format:x.format,preis:x.preis,ziel:x.ziel||undefined,merkmale:x.merkmale||undefined}))):'';break;
case 6:s=ckContent();break;
case 9:s=JSON.stringify(AN_());break;
case 10:{const x=ckProd();if(!x)break;const pd=PRD[x.id],fb=FBD[x.id];s='PRODUKT: '+pname(x)+'\n'+steckText(x)+['veroeff','vermarktung'].map(k=>{const st=pd&&pd.stages&&pd.stages[k];return (STG[k][0]).toUpperCase()+' ('+(st?st.status:'offen')+'):\n'+(st&&st.entwurf||'–').slice(0,2500)}).join('\n')+(fb&&fb.antworten.length?'\nKUNDENFEEDBACK:\n'+fbSummary(x,fb,3000):'\nKUNDENFEEDBACK: noch keine Antworten');break}
case 7:{const x=p&&p.produkte.find(b=>b.id===kap.pid);if(!x)break;const m=modOf(p,x),u=m?m.unterthemen[kap.k]:null,nr=u&&u.nr;s='BUCH: '+(x.titel||'')+'\nKAPITEL: '+JSON.stringify(u)+'\nZIEL DES AUTORS: '+((x.kapbrief||{})[nr]||'–')+'\nSEITENPLAN: '+JSON.stringify(x.plan&&x.plan.seiten.map(pg=>pg.map(n=>BK(n).name)))+'\nEXPOSÉ:\n'+((x.exposes||{})[nr]||'–');break}
case 8:{const c=curText();if(!c||!c.t)break;s='KAPITEL '+c.nr+' '+c.u.titel+'\nAKTUELLE SEITE '+(kap.sp+1)+':\n'+c.t.seiten[kap.sp]+'\n\nALLE SEITEN DES KAPITELS:\n'+c.t.seiten.map((x,i)=>'SEITE '+(i+1)+':\n'+x).join('\n\n');break}}}catch(e){}
return s.slice(0,9000)}
const ASK={pruef:'Prüfe aus deiner Fachsicht den aktuellen Stand dieses Schritts. Nenne zuerst kurz, was gut ist, dann höchstens 5 konkrete Verbesserungen, nummeriert, jeweils mit Begründung.',next:'Was sollte der Autor aus deiner Fachsicht als Nächstes tun? Höchstens 3 konkrete Schritte.'};
async function runExpert(kind){const id=expSel,q=kind==='frei'?($('mq')||{value:''}).value.trim():ASK[kind];if(!q||!sample||!AGT[id])return;
expBusy=true;expOut=AN(id)+' denkt nach …';pult();
try{const r=await sample(`${RULES}\n\n${agentSystem(id)}\n\nDER AUTOR IST GERADE IM STUDIO-SCHRITT: ${STEPS[S.step][0]} – ${STEPS[S.step][1]}\nINHALT DIESES SCHRITTS:\n${stepContent()||'–'}\n\n${ctx()}\n\n${kind==='frei'?'FRAGE DES AUTORS: ':'AUFTRAG: '}${q}\n\nAntworte als ${AN(id)} aus deiner Fachsicht, konkret, höchstens 250 Wörter. Liegt etwas außerhalb deines Fachgebiets, sag, welcher Kollege zuständig ist (${Object.values(AGT).map(a=>a.name).join(', ')}).`,{onText:({text})=>{expOut=text;const o=$('mout');if(o)o.textContent=text}});expOut=r.text}
catch(err){expOut=err&&err.code==='not_granted'?'Du hast den Agenten keinen Zugriff erlaubt.':AN(id)+' konnte gerade nicht antworten'+(err&&err.code==='rate_limited'?' (zu viele Anfragen, bitte kurz warten).':'.')}
expBusy=false;pult()}
function trainBar(id,which){const n=esc(AN(id));return `<div class="train"><div class="bar" style="margin:0"><button class="btn sec sm" data-good="${which}" data-gid="${id}">👍 Als gutes Beispiel merken</button><button class="btn sec sm" data-tsel="${id}">Profil von ${n}</button></div>
<div class="bar" style="flex-wrap:nowrap"><input id="tr-${which}" data-tr="${id}" value="${esc(trIn[id]||'')}" placeholder="Was soll sich ${n} merken?"><button class="btn sec" data-trsave="${id}">Merken</button></div></div>`}
function expertPanel(){const here=Object.values(AGT).filter(a=>a.schritte.includes(S.step)&&(teamOpen||a.id!==MAIN()));if(!AGT[expSel])expSel='mentor';const a=AGT[expSel];
return `<h3 style="margin-top:22px">${teamOpen?'Agent befragen':'Experten für diesen Schritt'}</h3><p class="muted">${teamOpen?'Bezogen auf deinen aktuellen Schritt „'+esc(STEPS[S.step][0])+'“.':'Jeder ist Spezialist für sein Gebiet. Wähle, wen du fragen willst.'}</p>
${teamOpen?'':`<div class="opt">${here.map(x=>`<button data-exp="${x.id}" aria-pressed="${x.id===expSel}">${esc(x.name)}${trained(x.id)?' ★':''}</button>`).join('')}</div>`}
<label class="sub" for="allag">Alle ${Object.keys(AGT).length} Agenten</label><select id="allag" data-allag="1">${AC.abteilungen.map(d=>`<optgroup label="${esc(d.name)}">${d.agenten.map(x=>`<option value="${x.id}" ${x.id===expSel?'selected':''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select>
<div class="agc"><b>${esc(a.name)}</b> <span class="muted">· ${esc(a.abt)}${trained(a.id)?' · von dir trainiert ★':''}</span><ul>${(AT[a.id]&&AT[a.id].profil?AT[a.id].profil.split('\n').filter(Boolean):a.kann).map(k=>`<li>${esc(k)}</li>`).join('')}</ul></div>
<div class="bar"><button class="btn sec" data-ask="pruef" ${expBusy||!sample?'disabled':''}>Prüf meinen Stand</button><button class="btn sec" data-ask="next" ${expBusy||!sample?'disabled':''}>Was ist als Nächstes dran?</button></div>
<div class="bar" style="flex-wrap:nowrap"><input id="mq" placeholder="Deine Frage an ${esc(a.name)} …"><button class="btn sec" data-ask="frei" ${expBusy||!sample?'disabled':''}>Fragen</button></div>
<div class="out" id="mout">${esc(expOut)}</div>${expOut&&!expBusy?trainBar(expSel,'exp'):''}`}

const STAND={da:'im Studio',teil:'teilweise im Studio',agent:'Agent beratbar, Arbeitsfläche folgt'};
function viewTeam(){const a=AGT[teamSel];
const ed=a?(()=>{const t=T(a.id);return `<div class="tedit"><div class="kzh"><h3>${esc(a.name)}</h3><span class="kzs ${trained(a.id)?'frei':''}">${trained(a.id)?'von dir trainiert':'Standardprofil'}</span></div><p class="muted" style="margin:0 0 10px">${esc(a.abt)} · ${esc(a.aufgabe)}</p>
${fld('at_profil','Was kann dieser Agent? (Profil, eine Stärke pro Zeile)',`<textarea id="at-profil" data-at="profil">${esc(t.profil||a.kann.join('\n'))}</textarea>`)}
<p class="info"><b>Arbeitsweise:</b> ${esc(a.arbeitsweise)}<br><b>Grenzen:</b> ${esc(a.grenzen)}</p>
${fld('at_zusatz','So soll er für dich arbeiten',`<textarea id="at-zusatz" data-at="zusatz" placeholder="z. B. Sprich mich mit Du an. Sei direkt. Nutze Beispiele aus dem Vertrieb. Maximal fünf Punkte.">${esc(t.zusatz)}</textarea>`)}
${fld('at_regeln','Gelernte Regeln ('+t.regeln.length+')',`${t.regeln.length?`<div class="rules">${t.regeln.map((r,i)=>`<div><span>${esc(r.text)}</span><button class="x" data-atdel="${i}" aria-label="Regel entfernen">×</button></div>`).join('')}</div>`:'<p class="muted">Noch keine. Regeln entstehen, wenn du nach einer Antwort „Merken“ nutzt, oder hier:</p>'}<div class="bar" style="flex-wrap:nowrap"><input id="at-neu" data-atnew="1" value="${esc(trIn._neu||'')}" placeholder="Neue Regel, z. B. Zitiere nie ohne Quelle"><button class="btn sec" data-atadd="1">Hinzufügen</button></div>`)}
${fld('at_bsp','Gute Beispiele ('+t.beispiele.length+' von 3)',t.beispiele.length?`<div class="rules">${t.beispiele.map((b,i)=>`<div><span>${esc(b.text.slice(0,220))}${b.text.length>220?' …':''}</span><button class="x" data-atbdel="${i}" aria-label="Beispiel entfernen">×</button></div>`).join('')}</div>`:'<p class="muted">Tippe nach einer Antwort, die dir gefällt, auf „👍 Als gutes Beispiel merken“. Der Agent übernimmt dann Ton und Tiefe.</p>')}
<p class="info">Wird angeboten in: ${a.schritte.map(i=>`<button class="lnk" data-step="${i}">${esc(STEPS[i][0])}</button>`).join(', ')}</p>
<div class="bar"><button class="btn sec" data-atreset="1">Auf Standard zurücksetzen</button><button class="btn sec" data-tsel="">Zur Übersicht</button></div></div>`})():'';
return `<h2>Agententeam</h2><p class="lead">${Object.keys(AGT).length} Spezialisten, jeder mit Profil. Passe an, was sie können und wie sie für dich arbeiten. Was du ihnen beibringst, gilt bei jeder Anfrage.</p>${ed}
<h3 style="margin-top:8px">Der Weg eines Buchs</h3><div class="weg">${AC.produktionsweg.map(w=>`<div class="${w.stand}"><em>${w.nr}</em><div><b>${esc(w.phase)}</b><small>${esc(w.studio)}</small><span>${w.agenten.map(id=>`<button class="lnk" data-tsel="${id}">${esc(AN(id))}</button>`).join(' · ')}</span></div><i>${STAND[w.stand]}</i></div>`).join('')}</div>
${AC.abteilungen.map(d=>`<h3>${esc(d.name)}</h3><div class="team">${d.agenten.map(x=>`<button data-tsel="${x.id}" aria-pressed="${teamSel===x.id}"><b>${esc(x.name)}${trained(x.id)?' ★':''}</b><small>${esc(x.aufgabe)}</small></button>`).join('')}</div>`).join('')}
<div class="nav"><button class="btn sec" data-team="0">← Zurück zum Studio</button><span></span></div>`}

