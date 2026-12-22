// Gemeinsame Helfer für Kundenplattform und Verkaufszentrale
const $=(q,w=document)=>w.querySelector(q),$$=(q,w=document)=>[...w.querySelectorAll(q)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const euro=n=>Number(n).toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sicherUrl=u=>/^https:\/\//.test(u||'')?u:'';
let mt;function melde(t){const m=$('.meldung');m.textContent=t;m.hidden=false;clearTimeout(mt);mt=setTimeout(()=>m.hidden=true,4200)}
async function kopiere(t){try{await navigator.clipboard.writeText(t);melde('Kopiert.')}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();melde(ok?'Kopiert.':'Kopieren wurde blockiert. Bitte den Text markieren und von Hand kopieren.')}}
function lade(k,std){try{return{...std,...JSON.parse(localStorage.getItem(k)||'{}')}}catch{return std}}
let speicherOk=true;
function sichere(k,v){try{localStorage.setItem(k,JSON.stringify(v));speicherOk=true}catch{if(speicherOk)melde('Dein Browser speichert gerade nichts. Bitte den Stand als Datei sichern.');speicherOk=false}}
const faehig=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
async function ausgeben(blob,name){
  if(window.claude?.use){const d=await faehig('downloads');if(!d)return melde('Herunterladen ist in dieser Ansicht nicht möglich.');try{await d.save({filename:name,data:blob});melde('Gesichert: '+name)}catch{melde('Nicht gesichert.')}return}
  const f=new File([blob],name,{type:blob.type});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);melde('Heruntergeladen: '+name)}
function leseJson(t){const s=String(t).replace(/```(?:json)?/g,'');const a=s.search(/[\[{]/),b=Math.max(s.lastIndexOf(']'),s.lastIndexOf('}'));if(a<0||b<=a)throw Error('kein JSON');return JSON.parse(s.slice(a,b+1))}
function sichten(std){const zeig=()=>{let h=location.hash.slice(1);if(!$('#s-'+CSS.escape(h||'-')))h=std;$$('section.sicht').forEach(s=>s.hidden=s.id!=='s-'+h);$$('nav.tabs a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0);dispatchEvent(new CustomEvent('sicht',{detail:h}))};addEventListener('hashchange',zeig);zeig()}
// Teleprompter: absaetze = [{folie}|{text}]
const Prompter={an:false,pos:0,
  bau(){const d=document.createElement('div');d.className='prompter';d.hidden=true;d.innerHTML=`<div class="lauf" tabindex="0"></div><div class="st"><button class="kor" data-p="an">Start</button><button data-p="oben">Anfang</button><button data-p="spiegel">Spiegeln</button><label>Tempo<input id="p-tempo" type="range" min="10" max="140" value="46"></label><label>Schrift<input id="p-schrift" type="range" min="22" max="84" value="40"></label><button data-p="zu">Schließen</button></div>`;document.body.append(d);this.el=d;this.lauf=$('.lauf',d);
    d.onclick=e=>{const p=e.target.dataset?.p;if(p==='an')this.an?this.stopp():this.start();if(p==='oben'){this.stopp();this.lauf.scrollTop=0}if(p==='spiegel')d.classList.toggle('spiegel');if(p==='zu'){this.stopp();d.hidden=true}};
    $('#p-schrift',d).oninput=e=>this.lauf.style.fontSize=e.target.value+'px';if(innerWidth<600){$('#p-schrift',d).value=30;this.lauf.style.fontSize='30px'}
    addEventListener('keydown',e=>{if(d.hidden||e.target.tagName==='BUTTON')return;if(e.code==='Space'){e.preventDefault();this.an?this.stopp():this.start()}if(e.key==='Escape'){this.stopp();d.hidden=true}})},
  zeige(abs){if(!this.el)this.bau();this.lauf.innerHTML=abs.map(a=>a.folie?`<p class="folie">Folie: ${esc(a.folie)}</p>`:`<p>${esc(a.text)}</p>`).join('');this.el.hidden=false;this.lauf.scrollTop=0;this.stopp()},
  start(){this.an=true;$('[data-p=an]',this.el).textContent='Pause';this.pos=this.lauf.scrollTop;let v=performance.now();const tick=n=>{if(!this.an)return;if(Math.abs(this.lauf.scrollTop-this.pos)>3)this.pos=this.lauf.scrollTop;this.pos+=(n-v)/1000*$('#p-tempo').value;v=n;this.lauf.scrollTop=this.pos;if(this.pos>=this.lauf.scrollHeight-this.lauf.clientHeight-1)return this.stopp();requestAnimationFrame(tick)};requestAnimationFrame(tick)},
  stopp(){this.an=false;if(this.el)$('[data-p=an]',this.el).textContent='Start'}};
