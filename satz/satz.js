/* ResonanzDesigner Setzer – gemeinsamer Seitenrenderer
   Wird im Studio (Vorschau) und im Druck-Setzer (setzer/setzen.js, PDF) verwendet,
   damit die Vorschau exakt der Druckdatei entspricht.

   Eingabe je Seite: Seitentext in einfacher Auszeichnung (siehe SYNTAX unten).
   Ausgabe: HTML-Seiten in Millimetern, Endformat + 3 mm Beschnitt rundum. */
(function (root) {
  'use strict';
  const MM = 96 / 25.4; // CSS-Pixel je Millimeter
  const BESCHNITT = 3;  // mm rundum

  // Endformat (Breite × Höhe) und Satzspiegel-Ränder in mm, Grundschrift in pt
  const FORMATE = {
    a4:    { name: 'DIN A4', w: 210, h: 297, innen: 22, aussen: 18, oben: 16, unten: 14, pt: 11 },
    a5:    { name: 'DIN A5', w: 148, h: 210, innen: 17, aussen: 13, oben: 12, unten: 11, pt: 9.5 },
    s1352: { name: '13,5 × 21,5 cm', w: 135, h: 215, innen: 17, aussen: 13, oben: 12, unten: 11, pt: 9.5 },
    s1219: { name: '12,5 × 19 cm', w: 125, h: 190, innen: 16, aussen: 12, oben: 11, unten: 10, pt: 9.5 },
    s1522: { name: '15,5 × 22 cm', w: 155, h: 220, innen: 18, aussen: 14, oben: 13, unten: 12, pt: 10 },
    s1724: { name: '17 × 24 cm', w: 170, h: 240, innen: 19, aussen: 15, oben: 14, unten: 13, pt: 10.5 },
    a6:    { name: 'DIN A6', w: 105, h: 148, innen: 12, aussen: 9, oben: 9, unten: 8, pt: 8.5 }
  };
  // Produktformat aus der Produktfamilie (z. B. "DIN A5", "13,5 × 21,5") → Formatschlüssel
  const PRODUKTFORMAT = { 'DIN A4': 'a4', 'DIN A5': 'a5', 'DIN A6': 'a6', '13,5 × 21,5': 's1352', '12,5 × 19': 's1219', '15,5 × 22': 's1522', '17 × 24': 's1724' };

  const BOXKEYS = { TIPP: 'tipp', LOTSENTIPP: 'tipp', KI: 'ki', EXPERTE: 'experte', MERKE: 'merke', ACHTUNG: 'achtung', STOLPERSTELLE: 'achtung', STUDIE: 'studie', FORSCHUNG: 'studie', UEBUNG: 'uebung', 'ÜBUNG': 'uebung', FRAGE: 'frage', AFFIRMATION: 'affirmation', QR: 'qr', DISG: 'disg' };

  const SYNTAX = [
    '## Überschrift',
    'Normaler Text. Leerzeile = neuer Absatz. **fett**, *kursiv*.',
    '- Listenpunkt',
    '[ ] Ankreuzpunkt',
    '[TIPP] Text  (auch KI, EXPERTE, MERKE, ACHTUNG, STUDIE, UEBUNG, FRAGE, AFFIRMATION, QR)',
    '[LEITSATZ] Der eine Satz zum Merken',
    '[ZITAT] Zitat | Quelle',
    '[FLIPCHART] Titel | Zeile 1 | Zeile 2 | …',
    '[BILD] Was zu sehen ist | Bildunterschrift',
    '[TABELLE] Kopf A | Kopf B | Kopf C   (folgende Zeilen mit | sind weitere Zeilen)',
    '[SKALA] Wie zufrieden bin ich? (0–10 zum Ankreuzen)',
    '[LINIEN] 5   (Schreiblinien)'
  ].join('\n');

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  const hex = (b, i, d) => (b && b[i] && /^#[0-9a-f]{6}$/i.test(b[i].hex)) ? b[i].hex : d;

  /* ---------- Auszeichnung → Blöcke ---------- */
  function parse(src) {
    const out = []; let para = null, list = null, box = null;
    const flush = () => { para = null; list = null; box = null; };
    String(src || '').replace(/\r/g, '').split('\n').forEach(raw => {
      const line = raw.trim();
      if (!line) { flush(); return; }
      let m;
      if ((m = line.match(/^#{2,3}\s+(.*)$/))) { flush(); out.push({ t: 'h', text: m[1] }); return; }
      if ((m = line.match(/^\[\s?\]\s+(.*)$/))) { para = box = null; if (!list || list.t !== 'check') { list = { t: 'check', items: [] }; out.push(list); } list.items.push(m[1]); return; }
      if ((m = line.match(/^[-•*]\s+(.*)$/))) { para = box = null; if (!list || list.t !== 'ul') { list = { t: 'ul', items: [] }; out.push(list); } list.items.push(m[1]); return; }
      if ((m = line.match(/^\[([A-ZÄÖÜa-zäöü]+)\]\s*(.*)$/))) {
        flush(); const k = m[1].toUpperCase(), rest = m[2], parts = rest.split('|').map(s => s.trim());
        if (BOXKEYS[k]) { box = { t: 'box', id: BOXKEYS[k], text: [rest] }; out.push(box); return; }
        if (k === 'LEITSATZ') { out.push({ t: 'leitsatz', text: rest }); return; }
        if (k === 'ZITAT') { out.push({ t: 'zitat', text: parts[0], quelle: parts[1] || '' }); return; }
        if (k === 'FLIPCHART') { out.push({ t: 'flip', titel: parts[0], zeilen: parts.slice(1) }); return; }
        if (k === 'BILD') { out.push({ t: 'bild', text: parts[0], unter: parts[1] || '' }); return; }
        if (k === 'TABELLE') { list = { t: 'tab', rows: [parts] }; out.push(list); return; }
        if (k === 'SKALA') { out.push({ t: 'skala', text: rest }); return; }
        if (k === 'LINIEN') { out.push({ t: 'linien', n: Math.max(1, Math.min(20, parseInt(rest, 10) || 4)) }); return; }
      }
      if (list && list.t === 'tab' && line.includes('|')) { list.rows.push(line.replace(/^\||\|$/g, '').split('|').map(s => s.trim())); return; }
      if (box) { box.text.push(line); return; }
      list = null;
      if (para) para.text += ' ' + line; else { para = { t: 'p', text: line }; out.push(para); }
    });
    return out;
  }

  /* ---------- Blöcke → HTML ---------- */
  function ctx(state, opt) {
    const L = state.layout || {}, b = (state.brand || {}).farben || [];
    const C = [hex(b, 0, '#0D1B2A'), hex(b, 1, '#C89A27'), hex(b, 2, '#FF6B4A'), hex(b, 3, '#E6EEF6'), hex(b, 4, '#F7F4EE')];
    return { L, C, state, opt, boxIdx: opt.boxStart || 0, hIdx: opt.hStart || 0, bildIdx: opt.bildStart || 0, G: opt.G };
  }

  function boxHTML(c, blk) {
    const { L, C } = c, gb = (c.G && c.G.boxen || []).find(x => x.id === blk.id) || { name: blk.id, symbol: '•', farbe: 0 };
    const name = blk.id === 'tipp' ? ((c.state.brand || {}).signatur || gb.name) : gb.name;
    const body = blk.text.filter(Boolean).map(inl).join('<br>');
    const i = c.boxIdx++;
    if (L.boxstil === 'postit') {
      const PB = { gelb: () => '#fff3a6', marke: j => `color-mix(in srgb,${[C[2], C[1], C[3]][j % 3]} ${j % 3 === 2 ? 100 : 28}%,#fff)`, bunt: j => ['#fff3a6', '#ffd6e0', '#d3ebff', '#d9f5c8'][j % 4] };
      const att = L.pibefestigung === 'ohne' ? '' : L.pibefestigung === 'klammer'
        ? '<svg class="att klammer" viewBox="0 0 22 52" aria-hidden="true"><path d="M7 40V10a5 5 0 0 1 10 0v32a8 8 0 0 1-16 0V14" fill="none" stroke="#5f6b78" stroke-width="3" stroke-linecap="round"/></svg>'
        : `<i class="att ${L.pibefestigung || 'nadel'}"></i>`;
      return `<div class="bx postit ${L.pilook || 'flach'}" style="--bc:${C[0]};--pc:${(PB[L.pifarbe] || PB.gelb)(i)};--rot:${[-1.2, 1, -.6, 1.3][i % 4]}deg">${att}<b>${esc(gb.symbol)} ${esc(name)}</b>${body}</div>`;
    }
    const light = gb.farbe >= 3;
    return `<div class="bx ${L.boxstil || 'flaeche'}" style="--bc:${light ? C[0] : C[gb.farbe]};${light ? '--bb:' + C[gb.farbe] : ''}"><b>${esc(gb.symbol)} ${esc(name)}</b>${body}</div>`;
  }

  function blockHTML(c, blk) {
    const { L } = c;
    switch (blk.t) {
      case 'h': {
        c.hIdx++;
        const n = c.opt.kapitelNr ? `${c.opt.kapitelNr}.${c.hIdx}` : String(c.hIdx);
        const nr = L.nummerierung === 'keine' || !c.opt.kapitelNr ? '' : `<span class="nr">${L.nummerierung === 'einfach' ? c.hIdx : n}</span>`;
        return `<h2 class="${L.ueberschrift || 'koralle'}">${nr}${inl(blk.text)}</h2>`;
      }
      case 'p': return `<p>${inl(blk.text)}</p>`;
      case 'ul': return `<ul class="${L.aufzaehlung || 'punkt'}">${blk.items.map(x => `<li>${inl(x)}</li>`).join('')}</ul>`;
      case 'check': return `<ul class="haken">${blk.items.map(x => `<li>${inl(x)}</li>`).join('')}</ul>`;
      case 'box': return boxHTML(c, blk);
      case 'leitsatz': return `<div class="leitsatz">${inl(blk.text)}</div>`;
      case 'zitat': return `<blockquote>${inl(blk.text)}${blk.quelle ? `<cite>${inl(blk.quelle)}</cite>` : ''}</blockquote>`;
      case 'flip': {
        const cls = L.flipchart === 'rand' ? 'rand' : '';
        return `<div class="fc ${cls}"><div class="fct">${inl(blk.titel)}</div>${blk.zeilen.map((z, i) => `<div><u>${'①②③④⑤⑥⑦⑧⑨'[i] || '•'}</u> ${inl(z)}</div>`).join('')}</div>`;
      }
      case 'bild': {
        const pos = L.bildposition || 'links';
        const cap = L.bildunterschrift === 'keine' || !blk.unter ? '' : `<figcaption>${L.bildunterschrift === 'nummeriert' ? `Abb. ${c.opt.kapitelNr || ''}${c.opt.kapitelNr ? '.' : ''}${++c.bildIdx} – ` : ''}${inl(blk.unter)}</figcaption>`;
        return `<figure class="${pos} ${L.bildrand || 'ohne'}"><div class="ph"><span>Bild</span>${inl(blk.text)}</div>${cap}</figure>`;
      }
      case 'tab': {
        const [head, ...rows] = blk.rows, num = s => /^[\s\d.,%€+\-–]+$/.test(s) && /\d/.test(s);
        const cls = L.tabelle || 'kopf';
        return `<table class="${cls}"><tr>${head.map(x => `<th>${inl(x)}</th>`).join('')}</tr>${(rows.length ? rows : (cls === 'schreib' ? [[], []] : [])).map(r => `<tr>${head.map((_, j) => `<td class="${num(r[j] || '') ? 'n' : ''}">${inl(r[j] || '')}</td>`).join('')}</tr>`).join('')}</table>`;
      }
      case 'skala': return `<div class="skala"><div>${inl(blk.text)}</div><div class="sk">${Array.from({ length: 11 }, (_, i) => `<span>${i}</span>`).join('')}</div></div>`;
      case 'linien': return `<div class="linien">${'<i></i>'.repeat(blk.n)}</div>`;
    }
    return '';
  }

  /* ---------- Kopf und Fuß ---------- */
  function kopfHTML(c, o) {
    const { L } = c, proj = esc(o.projekt || ''), kt = inl(o.kapitelTitel || ''), mod = esc(o.modul || '');
    switch (L.kopf) {
      case 'band': return `<div class="kopf band"><small>${proj}${mod ? ' · ' + mod : ''}</small><b>${kt}</b></div>`;
      case 'minimal': return `<div class="kopf minimal">${o.kapitelNr ? 'Kapitel ' + esc(o.kapitelNr) + ' · ' : ''}${kt}</div>`;
      case 'register': return `<div class="kopf"><div class="k1">${proj}${mod ? ' · ' + mod : ''}</div></div><div class="reg">${esc(o.kapitelNr || '')}</div>`;
      case 'ohne': return '';
      default: return `<div class="kopf"><div class="k1">${proj}${mod ? ' · Modul ' + mod : ''}</div><div class="k2"><b>${kt}</b>${o.badge ? `<span class="bad">${esc(o.badge)}</span>` : ''}</div></div>`;
    }
  }
  function fussHTML(c, o) {
    const { L } = c, s = c.state.mandant || {}, n = esc(o.seitenzahl);
    switch (L.fuss) {
      case 'zahl': return `<div class="fuss zahl">${n}</div>`;
      case 'aussen': return `<div class="fuss aussen"><span>${o.kapitelNr ? 'Kapitel ' + esc(o.kapitelNr) + ' · ' : ''}${inl(o.kapitelTitel || '')}</span><b>${n}</b></div>`;
      case 'band': return `<div class="fuss fband"><span>${esc(s.website || '')}</span><b>${n}</b></div>`;
      default: return `<div class="fuss drei"><div class="pn">${n}</div><div class="tri"><span><b>${esc(s.name || '')}</b></span><span>${esc(s.website || '')}</span><span><b>${esc(o.marke || '8×8')}</b></span></div></div>`;
    }
  }

  /* ---------- Seite ---------- */
  // o: {text, seitenzahl, kapitelNr, kapitelTitel, projekt, modul, badge, marke, G, beschnittZeigen}
  function seite(state, o) {
    const L = state.layout || {}, F = FORMATE[L.format] || FORMATE.a5, B = BESCHNITT;
    const c = ctx(state, o), recto = (+o.seitenzahl || 1) % 2 === 1;
    const li = recto ? F.innen : F.aussen, re = recto ? F.aussen : F.innen;
    const blocks = parse(o.text);
    let inhalt;
    if (L.spalten === 'rand') {
      const side = blocks.filter(b => b.t === 'box' || b.t === 'flip' || b.t === 'leitsatz');
      const main = blocks.filter(b => !side.includes(b));
      inhalt = `<div class="mitrand"><div class="flow">${main.map(b => blockHTML(c, b)).join('')}</div><div class="flow">${side.map(b => blockHTML(c, b)).join('')}</div></div>`;
    } else inhalt = `<div class="flow ${L.spalten === 'zwei' ? 'zwei' : ''}">${blocks.map(b => blockHTML(c, b)).join('')}</div>`;
    const st = [
      `width:${F.w + 2 * B}mm`, `height:${F.h + 2 * B}mm`, `font-size:${F.pt}pt`,
      `--c1:${c.C[0]}`, `--c2:${c.C[1]}`, `--c3:${c.C[2]}`, `--c4:${c.C[3]}`, `--c5:${c.C[4]}`,
      `--B:${B}mm`, `--li:${li}mm`, `--re:${re}mm`, `--ob:${F.oben}mm`, `--un:${F.unten}mm`,
      `--f1:${font(state, 1)}`, `--f2:${font(state, 2)}`
    ].join(';');
    return `<section class="sz-page ${recto ? 'recto' : 'verso'} ${o.beschnittZeigen ? 'zeigen' : ''}" style="${st}"><div class="satz">${kopfHTML(c, o)}<div class="text">${inhalt}</div>${fussHTML(c, o)}</div>${o.beschnittZeigen ? '<i class="trim"></i>' : ''}</section>`;
  }
  // Ganzes Kapitel: Überschriften- und Bildnummern laufen über alle Seiten weiter
  // k: {seiten:[Text], ersteSeite, kapitelNr, kapitelTitel, projekt, modul, badge, marke}
  function kapitel(state, k, extra) {
    let h = 0, b = 0, x = 0;
    return (k.seiten || []).map((text, i) => {
      const html = seite(state, { ...k, ...(extra || {}), text, seitenzahl: (k.ersteSeite || 1) + i, hStart: h, bildStart: b, boxStart: x });
      const bl = parse(text);
      h += bl.filter(q => q.t === 'h').length; b += bl.filter(q => q.t === 'bild').length; x += bl.filter(q => q.t === 'box').length;
      return html;
    });
  }
  function font(state, n) {
    const b = state.brand || {}, f = String((n === 1 ? b.schrift1 : b.schrift2) || '').replace(/[^\w \-]/g, '').trim();
    return (f ? `'${f}',` : '') + (n === 1 ? 'Manrope,' : "'Source Sans 3',") + 'sans-serif';
  }

  /* ---------- Stylesheet (alles relativ zur Grundschrift, Ränder über Variablen) ---------- */
  const CSS = `
.sz-page{position:relative;overflow:hidden;background:#fff;color:#1c2530;font-family:var(--f2);line-height:1.42;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;hyphens:auto;-webkit-hyphens:auto;text-align:left}
.sz-page *{box-sizing:border-box}
.sz-page .satz{position:absolute;left:calc(var(--B) + var(--li));right:calc(var(--B) + var(--re));top:calc(var(--B) + var(--ob));bottom:calc(var(--B) + var(--un));display:flex;flex-direction:column;gap:1em}
.sz-page .text{flex:1;min-height:0;overflow:hidden}
.sz-page.zeigen::before{content:"";position:absolute;inset:0;border:var(--B) solid rgba(255,107,74,.13);pointer-events:none;z-index:5}
.sz-page .trim{position:absolute;inset:var(--B);outline:.2mm dashed rgba(255,107,74,.8);pointer-events:none;z-index:6}
.sz-page .flow{display:flow-root}.sz-page .flow>*+*{margin-top:.75em}.sz-page .flow>figure.links+*,.sz-page .flow>figure.rechts+*,.sz-page .flow>.fc.rand+*{margin-top:0}
.sz-page .flow.zwei{columns:2;column-gap:1.5em}.sz-page .flow.zwei>*{break-inside:avoid}
.sz-page .mitrand{display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:1.2em;align-items:start}
.sz-page .mitrand .fc.rand{float:none;width:auto;margin:0}
.sz-page p{margin:0;orphans:2;widows:2}
.sz-page b{font-weight:700}
.sz-page .kopf .k1{font-size:.72em;color:#667;letter-spacing:.02em}
.sz-page .kopf .k2{display:flex;justify-content:space-between;align-items:center;gap:1em;border-bottom:.22em solid var(--c2);padding-bottom:.4em;margin-top:.2em}
.sz-page .kopf .k2 b{font:800 1.45em/1.1 var(--f1);color:var(--c1)}
.sz-page .bad{background:var(--c1);color:#fff;font-size:.72em;padding:.2em .7em;border-radius:.2em;white-space:nowrap}
.sz-page .kopf.band{background:var(--c1);color:#fff;margin:calc(-1 * (var(--B) + var(--ob))) calc(-1 * (var(--B) + var(--re))) 0 calc(-1 * (var(--B) + var(--li)));padding:calc(var(--B) + var(--ob) * .7) calc(var(--B) + var(--re)) 1em calc(var(--B) + var(--li))}
.sz-page .kopf.band b{font:800 1.55em/1.15 var(--f1);display:block}.sz-page .kopf.band small{color:var(--c2);font-size:.75em}
.sz-page .kopf.minimal{font-size:.78em;font-style:italic;color:#667;border-bottom:.06em solid #c9ced6;padding-bottom:.3em}
.sz-page.recto .kopf.minimal{text-align:right}
.sz-page .reg{position:absolute;top:12%;background:var(--c3);color:#fff;font:800 1em var(--f1);padding:1.2em .6em;z-index:2}
.sz-page.recto .reg{right:calc(-1 * (var(--B) + var(--re)));border-radius:.4em 0 0 .4em;padding-right:calc(var(--B) + .6em)}
.sz-page.verso .reg{left:calc(-1 * (var(--B) + var(--li)));border-radius:0 .4em .4em 0;padding-left:calc(var(--B) + .6em)}
.sz-page h2{margin:0;font:800 1.2em/1.2 var(--f1);color:var(--c1);break-after:avoid}
.sz-page .flow>h2+*{margin-top:.4em}.sz-page .flow>*+h2{margin-top:1.05em}
.sz-page h2.koralle{color:var(--c3)}.sz-page h2.linie{border-bottom:.08em solid var(--c2);padding-bottom:.2em}.sz-page h2.balken{border-left:.3em solid var(--c3);padding-left:.5em}
.sz-page h2.flip{font:600 1.6em/1.1 Caveat,cursive;color:var(--c1)}
.sz-page h2 .nr{color:var(--c3);margin-right:.35em}.sz-page h2.nummer .nr{font-size:1.8em;vertical-align:-.18em}.sz-page h2.koralle .nr{color:var(--c1)}
.sz-page ul{margin:0;padding:0;list-style:none}
.sz-page li{position:relative;padding-left:1.5em}.sz-page li+li{margin-top:.3em}
.sz-page li::before{position:absolute;left:0;top:0;color:var(--c3);font-weight:700}
.sz-page ul.punkt li::before{content:"•"}.sz-page ul.haken li::before{content:"☐";color:var(--c1);font-weight:400}
.sz-page ul.kreis{counter-reset:n}.sz-page ul.kreis li{counter-increment:n}.sz-page ul.kreis li::before{content:counter(n);background:var(--c3);color:#fff;border-radius:50%;width:1.25em;height:1.25em;font-size:.82em;display:grid;place-items:center;top:.12em}
.sz-page ul.seil{border-left:.16em dashed var(--c2);margin-left:.4em;padding-left:.2em}.sz-page ul.seil li::before{content:"";width:.55em;height:.55em;border:.15em solid var(--c2);border-radius:50%;background:#fff;left:-.62em;top:.35em}
.sz-page figure{margin:0;break-inside:avoid}
.sz-page .flow>.bx:not(.postit),.sz-page .flow>.leitsatz,.sz-page .flow>table,.sz-page .flow>.skala,.sz-page .flow>.linien,.sz-page .flow>.fc:not(.rand),.sz-page .flow>figure.breit,.sz-page .flow>figure.angeschnitten{clear:both}
.sz-page .flow>.bx.postit{clear:both}
.sz-page td:empty{height:2.2em}
.sz-page figure .ph{aspect-ratio:16/10;background:repeating-linear-gradient(135deg,var(--c4) 0 .5em,#fff 0 1em);border:.08em dashed #9aa3ad;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:.6em;font-size:.8em;color:#445;overflow:hidden}
.sz-page figure .ph span{font:800 .8em var(--f1);color:var(--c3);text-transform:uppercase;letter-spacing:.08em}
.sz-page figure.links{float:left;width:46%;margin:0 1.1em .5em 0}.sz-page figure.rechts{float:right;width:46%;margin:0 0 .5em 1.1em}
.sz-page.recto figure.angeschnitten{margin-left:0;margin-right:calc(-1 * (var(--B) + var(--re)))}.sz-page.verso figure.angeschnitten{margin-left:calc(-1 * (var(--B) + var(--li)));margin-right:0}
.sz-page figure.fein .ph{outline:.1em solid var(--c2)}.sz-page figure.fest .ph{outline:.3em solid var(--c1);outline-offset:-.3em}
.sz-page figure.weich .ph{-webkit-mask-image:radial-gradient(ellipse 72% 70% at 50% 50%,#000 60%,transparent 100%);mask-image:radial-gradient(ellipse 72% 70% at 50% 50%,#000 60%,transparent 100%);border:0}
.sz-page figure.rund .ph{border-radius:1em}.sz-page figure.schatten .ph{box-shadow:.4em .5em 0 rgba(13,27,42,.18)}
.sz-page figure.polaroid{background:#fff;padding:.5em .5em 1.4em;box-shadow:0 .2em .6em rgba(0,0,0,.25);transform:rotate(-1.5deg)}
.sz-page figcaption{font-size:.75em;font-style:italic;color:#667;margin-top:.3em}
.sz-page .bx{padding:.65em .85em;border-radius:.3em;font-size:.93em;line-height:1.38;break-inside:avoid;position:relative}
.sz-page .bx b:first-of-type{display:block;color:var(--bc);font-family:var(--f1);font-weight:800;margin-bottom:.15em}
.sz-page .bx.flaeche{background:var(--bb,color-mix(in srgb,var(--bc) 13%,#fff))}.sz-page .bx.rahmen{border:.1em solid var(--bc)}.sz-page .bx.balken{border-left:.35em solid var(--bc);background:#fafafa}
.sz-page .text{position:relative;z-index:0}
.sz-page .bx.postit{background:var(--pc);transform:rotate(var(--rot));box-shadow:0 .1em .25em rgba(0,0,0,.18);border-radius:0 0 .15em .15em;margin-left:.3em;margin-right:.3em;margin-top:1em}
.sz-page .bx.postit.wellig{border-radius:0 0 1.6em .4em/0 0 .5em .3em;box-shadow:0 .05em .15em rgba(0,0,0,.15)}
.sz-page .bx.postit.wellig::after{content:"";position:absolute;z-index:-1;right:.5em;bottom:.45em;width:55%;height:35%;box-shadow:.25em .7em .7em rgba(0,0,0,.38);transform:rotate(3deg)}
.sz-page .bx.postit.wellig::before{content:"";position:absolute;z-index:-1;left:.5em;bottom:.45em;width:40%;height:30%;box-shadow:-.2em .6em .6em rgba(0,0,0,.25);transform:rotate(-3deg)}
.sz-page .bx.postit.ecke{background:linear-gradient(315deg,transparent 1.1em,var(--pc) 0);box-shadow:none;filter:drop-shadow(0 .12em .2em rgba(0,0,0,.2))}
.sz-page .bx.postit.ecke::after{content:"";position:absolute;right:0;bottom:0;width:1.55em;height:1.55em;background:linear-gradient(315deg,transparent 50%,color-mix(in srgb,var(--pc) 70%,#000) 50%);border-radius:0 0 0 .2em}
.sz-page .att{position:absolute;pointer-events:none}
.sz-page .att.nadel{top:-.45em;left:50%;width:1em;height:1em;margin-left:-.5em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9a9a,#d1202a 55%,#7a0d13);box-shadow:.15em .3em .25em rgba(0,0,0,.35)}
.sz-page .att.tape{top:-.6em;left:50%;width:4.5em;height:1.2em;margin-left:-2.25em;background:rgba(255,255,255,.55);border:.05em solid rgba(0,0,0,.08);transform:rotate(-3deg)}
.sz-page .att.klammer{top:-1.1em;right:1.4em;width:1.3em;height:3em;filter:drop-shadow(.08em .12em .08em rgba(0,0,0,.35))}
.sz-page .leitsatz{font:800 1.3em/1.25 var(--f1);color:var(--c1);text-align:center;padding:.5em .4em;border-top:.12em solid var(--c2);border-bottom:.12em solid var(--c2);break-inside:avoid}
.sz-page blockquote{margin:0;padding-left:.9em;border-left:.2em solid var(--c2);font-style:italic}.sz-page blockquote cite{display:block;font-style:normal;font-size:.8em;color:#667;margin-top:.2em}
.sz-page .fc{background:#fff;border:.15em solid #c9ced6;border-top:1em solid #9aa3ad;padding:.5em .8em .8em;font:600 1.2em/1.28 Caveat,cursive;color:var(--c1);box-shadow:0 .25em .5em rgba(0,0,0,.12);break-inside:avoid}
.sz-page .fc .fct{font-size:1.2em;color:var(--c3);margin-bottom:.15em}.sz-page .fc u{text-decoration:none;color:var(--c2)}
.sz-page .fc.rand{float:right;width:40%;margin:0 0 .6em 1em;font-size:1.05em}
.sz-page table{width:100%;border-collapse:collapse;font-size:.88em;break-inside:avoid}
.sz-page th,.sz-page td{padding:.35em .5em;text-align:left;vertical-align:top}.sz-page th{font-family:var(--f1);font-weight:800}.sz-page td.n{text-align:right;font-variant-numeric:tabular-nums}
.sz-page table.linien th{border-bottom:.15em solid var(--c1)}.sz-page table.linien td{border-bottom:.06em solid #d5dbe2}
.sz-page table.kopf th{background:var(--c1);color:#fff}.sz-page table.kopf td{border-bottom:.06em solid #d5dbe2}
.sz-page table.zebra th{border-bottom:.15em solid var(--c1)}.sz-page table.zebra tr:nth-child(odd) td{background:var(--c4)}
.sz-page table.gitter th,.sz-page table.gitter td{border:.06em solid #9aa3ad}.sz-page table.gitter th{background:var(--c4)}
.sz-page table.schreib th{background:var(--c1);color:#fff}.sz-page table.schreib td{border:.06em solid #9aa3ad;height:2.4em}
.sz-page .skala{break-inside:avoid}.sz-page .skala .sk{display:grid;grid-template-columns:repeat(11,1fr);gap:.25em;margin-top:.3em}
.sz-page .skala .sk span{border:.08em solid #9aa3ad;border-radius:.25em;text-align:center;font-size:.8em;padding:.25em 0;color:#556}
.sz-page .linien i{display:block;height:2.1em;border-bottom:.06em solid #9aa3ad}
.sz-page .fuss{font-size:.72em;color:#556}
.sz-page .fuss .pn{text-align:center;border-bottom:.12em solid var(--c2);padding-bottom:.3em;margin-bottom:.45em;font-weight:700}
.sz-page .fuss .tri{display:grid;grid-template-columns:1fr 1.4fr 1fr;text-align:center}.sz-page .fuss .tri span+span{border-left:.12em solid var(--c2)}
.sz-page .fuss .tri b{color:var(--c1);font-family:var(--f1)}
.sz-page .fuss.zahl{text-align:center;font-weight:700}
.sz-page .fuss.aussen{display:flex;justify-content:space-between;gap:1em}.sz-page.verso .fuss.aussen{flex-direction:row-reverse}
.sz-page .fuss.fband{background:var(--c1);color:#fff;display:flex;justify-content:space-between;margin:0 calc(-1 * (var(--B) + var(--re))) calc(-1 * (var(--B) + var(--un))) calc(-1 * (var(--B) + var(--li)));padding:1em calc(var(--B) + var(--re)) calc(var(--B) + var(--un) * .6) calc(var(--B) + var(--li))}
.sz-page.verso .fuss.fband{flex-direction:row-reverse}
`;

  // Prüft eine gerenderte Seite (DOM) auf Überlauf
  function laeuftUeber(sectionEl) {
    const t = sectionEl.querySelector('.text');
    if (!t) return false;
    if (t.scrollHeight > t.clientHeight + 1) return true;
    const lim = t.getBoundingClientRect().bottom + 1;
    return [...t.querySelectorAll('.flow > *')].some(el => el.getBoundingClientRect().bottom > lim);
  }


  // Eigene Formate und Boxen des Mandanten (stand.formate, stand.boxen) registrieren
  function formatAus(f) {
    const w = +f.w || 148, h = +f.h || 210, s = Math.min(w, h) / 148, r = x => Math.max(3, Math.min(60, Math.round(x * s)));
    const auto = Math.max(7, Math.min(72, Math.round(9.5 * Math.pow(w * h / 31080, 0.35) * 2) / 2));
    return { name: f.name || (w + ' × ' + h + ' mm'), w, h, innen: r(17), aussen: r(13), oben: r(12), unten: r(11), pt: +f.pt || auto, eigen: true };
  }
  function eigene(st, G) {
    (st && st.formate || []).forEach(f => { FORMATE[f.id] = formatAus(f); PRODUKTFORMAT[f.name] = f.id; });
    (st && st.boxen || []).forEach(b => { const k = String(b.kuerzel || '').toUpperCase().replace(/[^A-ZÄÖÜ]/g, ''); if (k) BOXKEYS[k] = b.id;
      if (G && G.boxen && !G.boxen.some(x => x.id === b.id)) G.boxen.push({ id: b.id, name: b.name, symbol: b.symbol || '•', farbe: +b.farbe || 0, beispiel: b.beispiel || '', warum: b.warum || '' }); });
  }
  const API = { eigene, formatAus, BOXKEYS, kapitel, FORMATE, PRODUKTFORMAT, BESCHNITT, MM, SYNTAX, CSS, parse, seite, laeuftUeber, format: s => FORMATE[(s.layout || {}).format] || FORMATE.a5 };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Satz = API;
})(typeof window !== 'undefined' ? window : globalThis);
