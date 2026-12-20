$('form').addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.fbfile&&t.files&&t.files[0]){const f=t.files[0];t.value='';fbFile(f);return}if(t.dataset&&t.dataset.bdfile&&t.files&&t.files.length){const fs=[...t.files];t.value='';bdFiles(fs);return}if(t.id==='dprof'){rerender();return}if(t.dataset&&t.dataset.idfile&&t.files&&t.files.length){const fs=[...t.files];t.value='';idFiles(fs);return}if(t.dataset&&t.dataset.bkfile&&t.files&&t.files[0]){const f=t.files[0];t.value='';readBackup(f);return}if(t.dataset&&t.dataset.msfile&&t.files&&t.files.length){const fs=[...t.files];t.value='';msFiles(fs)}});
function setPath(path,v){const [o,k]=path.split('.');if(o==='p'){P()[k]=v}else S[o][k]=v}
$('form').addEventListener('input',e=>{const t=e.target,p=P();
if(t.dataset.kz){const path=t.dataset.kz,f=path.split('|').pop();setDeep(KZ(p),path,t.value);const st=stageOf(p,path);
if(['scope','anzahl'].includes(f)){persist();return rerender()}
if(f!=='briefing'&&f!=='schwerpunkte'&&f!=='personen'&&st&&st.status==='frei'){st.status='entwurf';delete st.frei;const c=document.querySelector('.kzh .kzs');if(c){c.className='kzs entwurf';c.textContent='Geändert, bitte erneut freigeben'}}
persist();return}
if(t.dataset.at){const a=AGT[teamSel],f=t.dataset.at,tt=T(teamSel);tt[f]=(f==='profil'&&t.value.trim()===a.kann.join('\n'))?'':t.value;saveAT();return}
if(t.dataset.atnew){trIn._neu=t.value;return}
if(t.dataset.kzfb!==undefined){kzFb[t.dataset.kzfb]=t.value;return}
if(t.dataset.kzw){const w=KZ(p).material.wichtig,v=t.dataset.kzw;t.checked?w.includes(v)||w.push(v):w.splice(w.indexOf(v),1);persist();return}
if(t.dataset.kzown){kzOwn=t.value;return}
if(t.dataset.ck){const x=ckProd(),st=x&&SG(x,ck.st);if(st){st[t.dataset.ck]=t.value;if(t.dataset.ck==='entwurf'&&st.status==='frei'){st.status='entwurf';delete st.frei;const c=document.querySelector('.kzh .kzs');if(c){c.className='kzs entwurf';c.textContent='Geändert, bitte erneut freigeben'}}savePD(x)}return}
if(t.dataset.id&&t.tagName==='TEXTAREA'&&IDT){IDE(p)[t.dataset.id]=t.value;persist();return}
if(t.dataset.idp){const [k,fld2]=t.dataset.idp.split('|');const x=IDE(p).paare[+k];if(x){x[fld2]=t.value;delete x.ki}persist();return}
if(t.dataset.idnote){idw.note=t.value;return}
if(t.dataset.idrf){idw.rFrage=t.value;return}
if(t.dataset.idre){const dd=IDX[p.id],r=dd&&dd.recherche.find(x=>x.id===t.dataset.idre);if(r){r.ergebnis=t.value;saveIDD(p)}return}
if(t.dataset.idpp){const dd=IDX[p.id];if(dd){dd.papier[t.dataset.idpp]=t.value;if(t.dataset.idpp==='entwurf'&&dd.papier.status==='frei'){dd.papier.status='entwurf';delete dd.papier.frei}saveIDD(p)}return}
if(t.dataset.idpfb){idPfb=t.value;return}
if(t.dataset.bkfile||t.dataset.idfile)return;
if(t.dataset.mspaste){msUI.paste=t.value;return}
if(t.dataset.mszuo!==undefined){const x=ckProd(),dd=x&&MS[x.id];if(dd&&dd.abschnitte[+t.dataset.mszuo]){dd.abschnitte[+t.dataset.mszuo].zu=t.value;saveMS(x)}return}
if(t.dataset.msfile)return;
if(t.dataset.ckfb!==undefined){ckFb[t.dataset.ckfb]=t.value;return}
if(t.dataset.ckp){ck.pid=t.value;ck.msg='';return rerender()}
if(t.dataset.ckk){ck.kap=t.value;return}
if(anInput(t))return;
if(mwInput(t))return;
if(pvInput(t))return;
if(stInput(t))return;
if(medInput(t))return;
if(mkInput(t))return;
if(t.dataset.bd){bdInput(t);return}
if(t.dataset.bwahl){S.layout.bwahl=S.layout.bwahl||{};t.value?S.layout.bwahl[t.dataset.bwahl]=t.value:delete S.layout.bwahl[t.dataset.bwahl];persist();return}
if(t.dataset.fm&&fmE){fmE[t.dataset.fm]=t.value;if(t.dataset.fm==='w'||t.dataset.fm==='h'){const e2=$('fm-pt');if(e2)e2.placeholder='automatisch: '+String(Satz.formatAus(fmE).pt).replace('.',',')+' pt'}return}
if(t.dataset.bxe&&bxE){bxE[t.dataset.bxe]=t.value;return}
if(t.dataset.pt&&ptE){const k=t.dataset.pt;if(k==='cover')ptE.cover=t.checked;else if(k==='formate')ptE.formate=t.value.split(',').map(v=>v.trim()).filter(Boolean);else ptE[k]=t.value;if(k==='art')rerender();return}

if(t.dataset.kapz){const x=p.produkte.find(b=>b.id===kap.pid);x.kapbrief=x.kapbrief||{};x.kapbrief[t.dataset.kapz]=t.value;persist();return}
if(t.dataset.kapex){const x=p.produkte.find(b=>b.id===kap.pid);x.exposes[t.dataset.kapex]=t.value;if(x.exfrei&&x.exfrei[t.dataset.kapex]){delete x.exfrei[t.dataset.kapex];const c=$('exchip');if(c){c.className='kzs entwurf';c.textContent='Geändert, bitte erneut freigeben'}}persist();return}
if(t.dataset.p)setPath(t.dataset.p,t.value);
else if(t.dataset.z){const z=S.mandant.ziele;t.checked?z.push(t.dataset.z):z.splice(z.indexOf(t.dataset.z),1)}
else if(t.dataset.cm!==undefined){const f=S.brand.farben[+t.dataset.cm],v=t.value.replace(/[^\d]/g,'');f.cmyk=f.cmyk||{c:0,m:0,y:0,k:0};f.cmyk[t.dataset.ck2]=Math.min(100,+v||0);f.cmykQuelle='eigen';const i=+t.dataset.cm,h=$('cmh'+i),w=$('cmw'+i);if(h)h.innerHTML=cmHead(f,i);if(w)w.innerHTML=cmWarnHtml(f);persist();return}
else if(t.dataset.c){S.brand.farben[+t.dataset.c][t.dataset.k]=t.value}
else if(t.dataset.m){p.module[+t.dataset.m]=t.value}
else if(t.dataset.wsel){p.wissen=t.value;if(W[t.value]&&!p.module.some(Boolean))p.module=W[t.value].module.map(m=>m.name);persist();return rerender()}
else if(t.dataset.kbuch){kap.pid=t.value;kap.k=0;kap.sp=0;agentOut='';return rerender()}
else if(t.dataset.st){const c=curText();if(c){c.t.seiten[kap.sp]=t.value;saveText(c)}clearTimeout(prevT);prevT=setTimeout(()=>{pult();requestAnimationFrame(satzCheck)},250);return}
else if(t.dataset.ss){const c=curText();if(c){c.x.startSeite=Math.max(1,parseInt(t.value,10)||1)}persist();clearTimeout(prevT);prevT=setTimeout(()=>{pult();requestAnimationFrame(satzCheck)},250);return}
else if(t.dataset.bx){const L=LTw().boxen,k=t.dataset.bx;t.checked?L.includes(k)||L.push(k):L.splice(L.indexOf(k),1);S.layoutOk=true;persist();return rerender()}
else if(t.dataset.sk){skIn[t.dataset.sk]=t.value;return}
else if(t.dataset.pr){const x=p.produkte[+t.dataset.pr];x[t.dataset.k]=t.value;if(t.dataset.k==='typ'){x.format=TYPEN[t.value][1][0];x.preis=TYPEN[t.value][2];rerender()}}
persist();steps()});
$('form').addEventListener('change',e=>{if(e.target.dataset.sk){skIn[e.target.dataset.sk]=e.target.value}if(e.target.dataset.k==='preis'||e.target.type==='color')rerender()});
function rerender(){const y=scrollY;render();scrollTo(0,y)}
new ResizeObserver(()=>checkOver()).observe(document.body);
$('pult').addEventListener('change',e=>{if(e.target.dataset.allag){expSel=e.target.value;expOut='';pult()}});
$('pult').addEventListener('input',e=>{if(e.target.dataset.tr)trIn[e.target.dataset.tr]=e.target.value});

function newProd(typ,modul,titel){return{id:uid(),typ,modul:modul||'',titel:titel||'',format:TYPEN[typ][1][0],preis:TYPEN[typ][2]}}
document.addEventListener('click',async e=>{const mb=e.target.closest('[data-mic]');if(mb){micClick(mb.dataset.mic);return}const pr=e.target.closest('[data-kp]');if(pr&&!e.target.closest('button')){kap.page=+pr.dataset.kp;return rerender()}const b=e.target.closest('button');if(!b)return;const d=b.dataset,p=P();
if(d.bk!==undefined){bkOpen=d.bk==='1';mcOpen=false;teamOpen=false;render();scrollTo(0,0);return}
if(d.act==='bkexp'){return exportAll()}
if(d.act==='bkimp'){return importAll()}
if(d.act==='snap'){const c=curText();verOpen=true;if(c){await snapText(c,'von Hand gesichert');}return pult()}
if(d.verback!==undefined){const c=curText(),v=c&&TV[c.key]&&TV[c.key].v[+d.verback];verOpen=true;if(!v)return;if(verArm!==+d.verback){verArm=+d.verback;return pult()}verArm=-1;await snapText(c,'vor dem Wiederherstellen');c.t.seiten=v.seiten.slice().concat(Array(8).fill('')).slice(0,8);saveText(c);agentOut='Fassung vom '+new Date(v.am).toLocaleString('de-DE')+' wiederhergestellt. Die vorherige Fassung ist gesichert.';return rerender()}
if(d.ovgo){const [pid,st]=d.ovgo.split('|');ck.pid=pid;ck.msg='';if(st==='veroeff'||st==='vermarktung'){mk.tab=st;S.step=10}else{ck.st=st;S.step=6};render();scrollTo(0,0);persist();return}
if(d.pdrop){const q=S.projekte.find(x=>x.id===d.pdrop);if(!q)return;if(projArm!==q.id){projArm=q.id;return rerender()}projArm='';S.projekte=S.projekte.filter(x=>x.id!==q.id);S.aktiv=S.projekte[0]?S.projekte[0].id:null;dropProject(q);idw.msg='„'+(q.name||'Ohne Namen')+'“ gelöscht.';persist();return rerender()}
if(d.idt){idw.tab=d.idt;idw.msg='';return rerender()}
if(d.idai){return runIdee(d.idai)}
if(d.idadd){IDE(p).paare.push({schmerz:'',wunsch:''});persist();return rerender()}
if(d.iddel!==undefined){IDE(p).paare.splice(+d.iddel,1);persist();return rerender()}
if(d.idnadd){const dd=IDD(p),t=idw.note.trim();if(!dd)return;if(!t){idw.msg='Schreib oder sprich zuerst etwas.';return rerender()}dd.notizen.push({id:uid(),am:new Date().toISOString(),art:d.idnadd,quelle:'',text:t});idw.note='';saveIDD(p);idw.msg='Gespeichert.';return rerender()}
if(d.idndel){const dd=IDD(p);if(dd){dd.notizen=dd.notizen.filter(n=>n.id!==d.idndel);saveIDD(p)}return rerender()}
if(d.idopen){idw.open=idw.open===d.idopen?'':d.idopen;return rerender()}
if(d.idrart){idw.rArt=d.idrart;return rerender()}
if(d.idradd){const dd=IDD(p),t=idw.rFrage.trim();if(!dd)return;if(!t){idw.msg='Formuliere zuerst die Frage.';return rerender()}dd.recherche.push({id:uid(),art:idw.rArt,frage:t,status:'offen',ergebnis:'',am:new Date().toISOString()});idw.rFrage='';saveIDD(p);return rerender()}
if(d.idrki){return runIdee('rki',d.idrki)}
if(d.idrweb){const dd=IDD(p),r=dd&&dd.recherche.find(x=>x.id===d.idrweb);if(r){r.status='angefordert';r.angefordert=new Date().toISOString();saveIDD(p);idw.msg='Angefordert. Sag Claude im Chat: „Mach die offenen Rechercheaufträge für '+(p.name||'meine Idee')+'.“'}return rerender()}
if(d.idrok){const dd=IDD(p),r=dd&&dd.recherche.find(x=>x.id===d.idrok);if(r){r.status='erledigt';saveIDD(p)}return rerender()}
if(d.idrdel){const dd=IDD(p);if(dd){dd.recherche=dd.recherche.filter(x=>x.id!==d.idrdel);saveIDD(p)}return rerender()}
if(d.idpok){const dd=IDD(p);if(dd&&dd.papier.entwurf){dd.papier.status='frei';dd.papier.frei=new Date().toISOString();saveIDD(p);idw.msg='Ideenpapier freigegeben. Weiter zum Konzept.'}return rerender()}
if(d.kzpap){const dd=IDX[p.id],st=KZ(p).idee;if(dd&&dd.papier.entwurf){st.briefing=dd.papier.entwurf;persist();kz.msg='Ideenpapier übernommen. Jetzt „KI-Entwurf erstellen“, um daraus das Projektkonzept zu machen.'}return rerender()}
if(d.mc!==undefined){mcOpen=d.mc==='1';bkOpen=false;teamOpen=false;render();scrollTo(0,0);return}
{const r=anClick(d);if(r==='async')return;if(r)return rerender()}
if(await bdClick(d))return;
if(await mwClick(d))return;
if(p&&pvClick(d,p))return;
if(medClick(d))return;
if(stClick(d))return;
if(await mkClick(d))return;
if(eoClick(d))return rerender();
if(d.ckbd){const x=ckProd(),st=x&&SG(x,ck.st);if(st){st.boards=st.boards||[];const i=st.boards.indexOf(d.ckbd);i<0?st.boards.push(d.ckbd):st.boards.splice(i,1);savePD(x)}return rerender()}
if(d.ptnew){ptE=ptNeu();ptMsg='';return rerender()}
if(d.ptedit){const t=(S.typen||[]).find(x=>x.id===d.ptedit);if(t){ptE=JSON.parse(JSON.stringify(t));ptMsg=''}return rerender()}
if(d.ptcancel){ptE=null;ptMsg='';return rerender()}
if(d.ptsave){ptSave();return rerender()}
if(d.ptki){return ptKI()}
if(d.ptdel){const t=(S.typen||[]).find(x=>x.id===d.ptdel);if(!t)return;const n=ptUsed(t.id);if(n){ptArm='';ptMsg='„'+t.name+'“ wird noch von '+n+' Produkt'+(n>1?'en':'')+' genutzt. Ändere dort zuerst den Typ oder lösche die Produkte.';return rerender()}if(ptArm!==t.id){ptArm=t.id;ptMsg='';return rerender()}ptArm='';S.typen=S.typen.filter(x=>x.id!==t.id);applyTypen();if(ptE&&ptE.id===t.id)ptE=null;ptMsg='„'+t.name+'“ gelöscht.';persist();return rerender()}
if(d.padd){const x=newProd(d.padd,'',TYPEN[d.padd][0]);p.produkte.push(x);prodPick=false;prodMsg='„'+TYPEN[d.padd][0]+'“ angelegt. Titel ändern oder gleich mit Öffnen ins Cockpit.';persist();return rerender()}
if(d.popen){ck.pid=d.popen;ck.st='vorlage';ck.msg='';teamOpen=false;mcOpen=false;S.step=6;agentOut='';render();scrollTo(0,0);persist();return}
if(d.msadd){const x=ckProd(),t=msUI.paste.trim();if(x&&t){msUI.paste='';await msAdd(x,t,'Eingefügter Text '+new Date().toLocaleDateString('de-DE'))}else{ck.msg='Füge zuerst Text ein.';rerender()}return}
if(d.mszu){return runZuordnung()}
if(d.msopen!==undefined){msUI.open=msUI.open===+d.msopen?-1:+d.msopen;return rerender()}
if(d.msdel!==undefined){const x=ckProd(),dd=x&&MS[x.id];if(dd){dd.abschnitte.splice(+d.msdel,1);saveMS(x)}return rerender()}
if(d.msclear){const x=ckProd(),dd=x&&MS[x.id];if(!msUI.arm){msUI.arm=true;return rerender()}msUI.arm=false;if(dd){dd.abschnitte=[];dd.quellen=[];await saveMS(x);ck.msg='Vorlage geleert.'}return rerender()}
if(d.cks){msUI.arm=false;ck.st=d.cks;ck.msg='';agentOut='';return rerender()}
if(d.ckai){return runCK(d.ckai)}
if(d.ckrev){const fb=(ckFb[d.ckrev]||'').trim();if(!fb){ck.msg='Schreib oder sprich zuerst, was anders werden soll.';return rerender()}ckFb[d.ckrev]='';return runCK(d.ckrev,fb)}
if(d.ckok){const x=ckProd(),st=x&&SG(x,d.ckok);if(st&&st.entwurf){st.status='frei';st.frei=new Date().toISOString();savePD(x);ck.msg='Freigegeben. Weiter mit der nächsten Station.'}return rerender()}
if(d.ckdl){return ckDownload(d.ckdl,false)}
if(d.ckdlh){return ckDownload(d.ckdlh,true)}
if(d.ckcsv){return ckCsv()}
if(d.ckgo){const x=ckProd();if(x)kap.pid=x.id;teamOpen=false;S.step=+d.ckgo;render();scrollTo(0,0);persist();return}
if(d.ckweb){const x=ckProd(),dd=x&&PD(x);if(dd){dd.webanfrage={am:new Date().toISOString(),briefing:(SG(x,'markt')||{}).briefing||''};savePD(x);ck.msg='Recherche angefordert. Sag Claude im Chat: „Mach die Markt- und Titelrecherche für '+(x.titel||'mein Produkt')+'.“'}return rerender()}
if(d.ckder){const src=ckProd();if(src){const [t,bu]=d.ckder.split(':'),n=newProd(t,src.modul,(bu==='flipchart'?'Flipchart-Serie':TYPEN[t][0])+' zu '+(src.titel||''));if(bu)n.buehne=bu; n.quelle=src.id;p.produkte.push(n);ck.pid=n.id;ck.st='inhalt';S.step=6;ck.msg='„'+n.titel+'“ angelegt und mit „'+(src.titel||'')+'“ verknüpft. Schreib ein kurzes Briefing und lass den Entwurf erstellen.';persist()}return rerender()}
if(d.team!==undefined){mcOpen=false;bkOpen=false;teamOpen=d.team==='1';if(teamOpen)teamSel='';render();scrollTo(0,0);return}
if(d.tsel!==undefined){teamOpen=true;teamSel=d.tsel;if(d.tsel){expSel=d.tsel;expOut=''}render();scrollTo(0,0);return}
if(d.exp){expSel=d.exp;expOut='';return pult()}
if(d.ask){return runExpert(d.ask)}
if(d.good){const txt=d.good==='main'?agentOut:expOut;if(txt){const t=T(d.gid);t.beispiele.push({text:txt.slice(0,1500),am:new Date().toISOString()});if(t.beispiele.length>3)t.beispiele.shift();saveAT();b.textContent='Gemerkt ✓';b.disabled=true}return}
if(d.trsave){const inp=b.closest('.bar').querySelector('input'),v=(inp&&inp.value||'').trim();if(v){T(d.trsave).regeln.push({text:v,am:new Date().toISOString()});inp.value='';trIn[d.trsave]='';saveAT();b.textContent='Gemerkt ✓'}return}
if(d.atdel!==undefined){T(teamSel).regeln.splice(+d.atdel,1);saveAT();return rerender()}
if(d.atbdel!==undefined){T(teamSel).beispiele.splice(+d.atbdel,1);saveAT();return rerender()}
if(d.atadd){const v=(trIn._neu||'').trim();if(v){T(teamSel).regeln.push({text:v,am:new Date().toISOString()});trIn._neu='';saveAT()}return rerender()}
if(d.atreset){delete AT[teamSel];saveAT();return rerender()}
if(d.step!==undefined){anFor=null;mcOpen=false;bkOpen=false;projArm='';teamOpen=false;S.step=+d.step;agentOut='';sugg=[];render();scrollTo(0,0);persist();return}
if(d.h){open=open===d.h?null:d.h;rerender();return}
if(d.kzt){kz.tab=d.kzt;kz.msg='';return rerender()}
if(d.kzai){return runKZ(d.kzai)}
if(d.kzrev){const fb=(kzFb[d.kzrev]||'').trim();if(!fb){kz.msg='Schreib oder sprich zuerst, was anders werden soll.';return rerender()}kzFb[d.kzrev]='';return runKZ(d.kzrev,fb)}
if(d.kzok){return kzFreigeben(d.kzok)}
if(d.kzv){KZ(p).module.vorlage=d.kzv;persist();return rerender()}
if(d.kzm!==undefined){kz.mod=+d.kzm;kz.msg='';return rerender()}
if(d.kzdel!==undefined){const st=KZ(p).module;st.liste.splice(+d.kzdel,1);if(st.status==='frei')st.status='entwurf';persist();return rerender()}
if(d.kzadd){const st=KZ(p).module;st.liste.push({name:'',leitfrage:''});if(st.status==='frei')st.status='entwurf';persist();return rerender()}
if(d.matdel){const M=MATof(p);if(M){M.items=M.items.filter(i=>i.id!==d.matdel);saveMat(p)}return rerender()}
if(d.act==='matOwn'){const M=MATof(p),v=kzOwn.trim();if(M&&v){M.items.push({id:uid(),modul:KZ(p).material.scope||'',thema:v.split(/[.!?\n]/)[0].slice(0,60),inhalt:v,art:'Eigenes',quelle:S.mandant.name||'',beleg:'eigen'});kzOwn='';saveMat(p);kz.msg='Hinzugefügt.'}return rerender()}
if(d.act==='webRech'){const M=MATof(p);if(M){const st=KZ(p).material;M.anfrage={am:new Date().toISOString(),scope:st.scope||'',schwerpunkte:st.schwerpunkte,wichtig:st.wichtig,personen:st.personen};saveMat(p);kz.msg='Web-Recherche angefordert. Sag Claude im Chat: „Mach die Web-Recherche für '+(p.name||'mein Projekt')+'.“ Die Ergebnisse erscheinen dann hier mit Quellen und Links.'}return rerender()}
if(d.exrev){const fb=(kzFb.expose||'').trim();if(!fb){agentOut='Schreib oder sprich zuerst, was am Exposé anders werden soll.';return pult()}kzFb.expose='';exFb=fb;return runAgent()}
if(d.exok){const x=p.produkte.find(b=>b.id===kap.pid);x.exfrei=x.exfrei||{};x.exfrei[d.exok]=new Date().toISOString();persist();return rerender()}
if(d.kv){const x=p.produkte.find(b=>b.id===kap.pid),v=KB.seitenplaene.find(q=>q.id===d.kv);x.plan={vorlage:v.id,seiten:JSON.parse(JSON.stringify(v.seiten))}}
else if(d.kph!==undefined){kap.ph=d.kph;return rerender()}
else if(d.kadd){const x=p.produkte.find(b=>b.id===kap.pid),pg=x.plan.seiten[kap.page];if(!pg.includes(+d.kadd))pg.push(+d.kadd);x.plan.vorlage='eigen'}
else if(d.krm){const [i,n]=d.krm.split(':').map(Number),x=p.produkte.find(b=>b.id===kap.pid),pg=x.plan.seiten[i];pg.splice(pg.indexOf(n),1);x.plan.vorlage='eigen'}
else if(d.kk!==undefined){kap.k=+d.kk;kap.sp=0;agentOut='';return rerender()}
else if(d.sp!==undefined){kap.sp=+d.sp;return rerender()}
else if(d.act==='bsp'){const c=curText();if(c){await snapText(c,'vor dem Laden des Beispieltexts');const B=JSON.parse($('bsp').textContent);c.t.seiten=B.seiten.slice();saveText(c);agentOut='Beispieltext geladen. Er zeigt alle Elemente des Setzers und ist ein Entwurf, kein lektorierter Text.'}return rerender()}
else if(d.act==='beschnitt'){satzOpt.beschnitt=!satzOpt.beschnitt;return pult(),requestAnimationFrame(satzCheck)}
else if(d.act==='kuerzen'){return runKuerzen()}
else if(d.act==='druck'){const c=curText();if(c){c.x.druckauftrag={kapitel:c.nr,am:new Date().toISOString(),layout:satzState(c.x).layout};druckMsg='Druckauftrag für Kapitel '+c.nr+' gespeichert. Sag Claude im Chat: „Setz Kapitel '+c.nr+' als PDF.“ Der Setzer erzeugt dann die Druckdatei.'}persist();return rerender()}
else if(d.lg){const L=LTw();L[d.lg]=d.lo;if(d.lg.startsWith('pi'))L.boxstil='postit';S.layoutOk=true}
else if(d.skf){skIn.form=d.skf;return rerender()}
else if(d.cdel){S.brand.farben.splice(+d.cdel,1)}
else if(d.cmcalc!==undefined){const f=S.brand.farben[+d.cmcalc];f.cmyk=hex2cmyk(f.hex);f.cmykQuelle='rechnung'}
else if(d.cmhex!==undefined){const f=S.brand.farben[+d.cmhex];if(f.cmyk)f.hex=cmyk2hex(f.cmyk)}
else if(d.proj){S.aktiv=d.proj}
else if(d.pdel){const x=p.produkte[+d.pdel];if(!x)return;if(pScore(x)>0&&delArm!==x.id){delArm=x.id;prodMsg='„'+(x.titel||TYPEN[x.typ][0])+'“ enthält schon Inhalte. Tippe noch einmal auf ×, um es mit allen Texten zu löschen.';return rerender()}delArm='';p.produkte.splice(+d.pdel,1);dropDocs(x);prodMsg='„'+(x.titel||TYPEN[x.typ][0])+'“ gelöscht.'}
else switch(d.act){
case 'farbblatt':{if(dl)dl.save({filename:'farbblatt.md',data:farbblatt()}).catch(()=>{});return}
case 'addColor':S.brand.farben.push({hex:'#888888',name:'',rolle:''});break;
case 'newProj':{const n={id:uid(),name:'',idee:'',module:[],leser:'',disg:'keine',produkte:[],sketche:[]};S.projekte.push(n);S.aktiv=n.id;break}
case 'addMod':p.module.push('');break;
case 'delMod':p.module.pop();break;
case 'addProd':p.produkte.push(newProd('impuls'));break;
case 'perMod':{let n=0;p.module.filter(Boolean).forEach(m=>{[['impuls','Impulsbuch '],['work','Workbook ']].forEach(([t,pre])=>{if(!p.produkte.some(x=>x.typ===t&&x.modul===m)){p.produkte.push(newProd(t,m,pre+m));n++}})});prodMsg=n?n+' Produkte angelegt.':'Für jedes Modul gibt es Impulsbuch und Workbook schon. Nichts doppelt angelegt.';break}
case 'pick':prodPick=!prodPick;prodMsg='';break;
case 'dedupe':{const n=dedupe(p);prodMsg=n+' doppelte Produkte entfernt. Behalten wurde jeweils das mit den meisten Inhalten.';break}
case 'takeSugg':sugg.forEach(s=>{const t=TYPEN[s.typ]?s.typ:'sach';const x=newProd(t,s.modul,s.titel);if(TYPEN[t][1].includes(s.format))x.format=s.format;if(s.preis!==undefined&&!isNaN(+s.preis))x.preis=+s.preis;p.produkte.push(x)});sugg=[];agentOut='Übernommen. Du kannst alles in der Tabelle anpassen.';break;
case 'dropSugg':sugg=[];agentOut='';break;
case 'agent':return runAgent();
case 'sketch':return runSketch();
case 'saveSketch':{if(p&&lastSketch){p.sketche.push(lastSketch);sketchMsg='Im Projekt gespeichert ('+p.sketche.length+').'}break}
case 'resetLayout':{const x=stZiel();if(x)delete x.gest;else S.layout=JSON.parse(JSON.stringify(LDEF));stUI.msg='';break}
case 'mentor':return runMentor();
case 'tpl':return loadTemplate();
default:return}
persist();rerender()});

