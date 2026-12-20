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
    const SI = STILMAP[L.stil], A = SI ? anpassung(L) : null;
    const rf = A ? ({ kompakt: .82, normal: 1, weit: 1.2 }[A.raum] || 1) : 1, rd = x => Math.round(x * rf * 10) / 10;
    const li = rd(recto ? F.innen : F.aussen), re = rd(recto ? F.aussen : F.innen);
    const pt = Math.round((F.pt + (A ? (SI.pt || 0) + ({ klein: -.5, normal: 0, gross: .8 }[A.groesse] || 0) : 0)) * 10) / 10;
    const auft = SI && o.auftakt && A.auftakt !== 'aus';
    const blocks = parse(o.text);
    let inhalt;
    if (L.spalten === 'rand') {
      const side = blocks.filter(b => b.t === 'box' || b.t === 'flip' || b.t === 'leitsatz');
      const main = blocks.filter(b => !side.includes(b));
      inhalt = `<div class="mitrand"><div class="flow">${main.map(b => blockHTML(c, b)).join('')}</div><div class="flow">${side.map(b => blockHTML(c, b)).join('')}</div></div>`;
    } else inhalt = `<div class="flow ${L.spalten === 'zwei' ? 'zwei' : ''}">${blocks.map(b => blockHTML(c, b)).join('')}</div>`;
    let auftHTML = '';
    if (auft) {
      const kt = inl(o.kapitelTitel || ''), mod = esc(o.modul || '');
      auftHTML = `<div class="auft"><i class="aorn"></i><span class="anr"><em>Kapitel</em> <b>${esc(o.kapitelNr || '')}</b></span><div class="atit">${kt}</div>${mod ? `<span class="amod">Modul ${mod}</span>` : ''}</div>`;
    }
    const st = [
      `width:${F.w + 2 * B}mm`, `height:${F.h + 2 * B}mm`, `font-size:${pt}pt`,
      `--c1:${c.C[0]}`, `--c2:${c.C[1]}`, `--c3:${c.C[2]}`, `--c4:${c.C[3]}`, `--c5:${c.C[4]}`,
      `--B:${B}mm`, `--li:${li}mm`, `--re:${re}mm`, `--ob:${rd(F.oben)}mm`, `--un:${rd(F.unten)}mm`,
      `--f1:${font(state, 1)}`, `--f2:${font(state, 2)}`
    ];
    if (A) st.push(`--ak:var(--${A.akzent})`, `--tp:${{ zart: 8, mittel: 15, kraeftig: 26 }[A.farbe] || 15}%`,
      `--pap:${{ weiss: '#fff', creme: 'color-mix(in srgb,var(--c5) 55%,#fdf8ee)', grau: '#f5f6f8' }[A.papier] || '#fff'}`);
    const cls = SI ? ` stil st-${SI.id} g-${GATTUNG[L.gattung] ? L.gattung : 'buch'} fa-${A.farbe}${auft ? ' aseite' : ''}` : '';
    return `<section class="sz-page ${recto ? 'recto' : 'verso'} ${o.beschnittZeigen ? 'zeigen' : ''}${cls}" style="${st.join(';')}"><div class="satz">${kopfHTML(c, o)}${auftHTML}<div class="text">${inhalt}</div>${fussHTML(c, o)}</div>${o.beschnittZeigen ? '<i class="trim"></i>' : ''}</section>`;
  }
  // Ganzes Kapitel: Überschriften- und Bildnummern laufen über alle Seiten weiter
  // k: {seiten:[Text], ersteSeite, kapitelNr, kapitelTitel, projekt, modul, badge, marke}
  function kapitel(state, k, extra) {
    let h = 0, b = 0, x = 0;
    return (k.seiten || []).map((text, i) => {
      const html = seite(state, { ...k, ...(extra || {}), text, auftakt: i === 0 && k.auftakt !== false, seitenzahl: (k.ersteSeite || 1) + i, hStart: h, bildStart: b, boxStart: x });
      const bl = parse(text);
      h += bl.filter(q => q.t === 'h').length; b += bl.filter(q => q.t === 'bild').length; x += bl.filter(q => q.t === 'box').length;
      return html;
    });
  }
  function font(state, n) {
    const L = state.layout || {}, si = STILMAP[L.stil];
    if (si && anpassung(L).schrift === 'stil') { const f = si.f[n - 1]; return `'${f}',` + (SERIF.includes(f) ? 'Georgia,serif' : 'sans-serif'); }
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


  /* ---------- Stilvorlagen: 15 fertige Seitengestaltungen, je für Minibuch, Buch und Workbook ----------
     Ein Stil legt Schriften, Ornamente, Kapitelauftakt und die Grundwahl aller Gestaltungsoptionen fest.
     Farben kommen immer aus der Marke (--c1 … --c5); der Stil bestimmt nur, welche Farbe Akzent ist. */
  const GATTUNG = {
    mini: { name: 'Minibuch', info: 'Kleine Formate wie 12,5 × 19 oder A6. Kurze Seiten, eine Spalte, wenig Elemente je Seite.', format: 's1219', basis: { spalten: 'eins', flipchart: 'breit', nummerierung: 'keine', tabelle: 'linien' } },
    buch: { name: 'Buch', info: 'Lesebuch, Sach- oder Impulsbuch in 13,5 × 21,5 oder A5. Ruhiger Textfluss.', format: 's1352', basis: { spalten: 'eins', flipchart: 'rand' } },
    work: { name: 'Workbook', info: 'A4 zum Ausfüllen: Schreiblinien, Tabellen zum Eintragen, Randspalte für Tipps.', format: 'a4', basis: { spalten: 'rand', tabelle: 'schreib', flipchart: 'breit' } }
  };
  const STILE = [
    { id: 'resonanz', name: 'Resonanz Klassik', kurz: 'Dein Hausstil: Themenzeile, Goldlinie, warme Boxen.', passt: 'Impulsbücher und Workbooks der 8×8-Reihe', f: ['Manrope', 'Source Sans 3'], ak: 'c2',
      basis: { kopf: 'standard', fuss: 'dreifeld', ueberschrift: 'koralle', nummerierung: 'mehrstufig', aufzaehlung: 'seil', boxstil: 'flaeche', tabelle: 'kopf', bildrand: 'weich', bildunterschrift: 'unten' }, g: { mini: { fuss: 'zahl' } } },
    { id: 'klar', name: 'Klar', kurz: 'Viel Weiß, große ruhige Überschriften, eine Akzentfarbe. Aufgeräumt wie ein Apple-Handbuch.', passt: 'Ratgeber, Business-Themen, Leser mit wenig Zeit', f: ['Inter', 'Inter'], ak: 'c3', raum: 'weit', farbe: 'zart',
      basis: { kopf: 'ohne', fuss: 'zahl', ueberschrift: 'linie', nummerierung: 'keine', aufzaehlung: 'punkt', boxstil: 'flaeche', tabelle: 'linien', bildrand: 'rund', bildunterschrift: 'unten' }, g: {} },
    { id: 'editorial', name: 'Editorial', kurz: 'Magazin-Optik mit Serifen, Initiale und großen Zitaten.', passt: 'Sachbücher mit Geschichten, Interviews, Gemeinschaftsbücher', f: ['Fraunces', 'Source Serif 4'], ak: 'c3',
      basis: { kopf: 'minimal', fuss: 'aussen', ueberschrift: 'linie', nummerierung: 'keine', aufzaehlung: 'punkt', boxstil: 'rahmen', tabelle: 'linien', bildrand: 'ohne', bildunterschrift: 'nummeriert' }, g: { mini: { fuss: 'zahl' } } },
    { id: 'lotse', name: 'Lotsenkarte', kurz: 'Seekarten-Raster am Rand, Kompassrose, Doppellinie. Das ResonanzSystem als Navigation.', passt: 'Alle Module der Reihe, besonders Anker, Kompass, Hafen', f: ['Barlow', 'Lato'], ak: 'c2',
      basis: { kopf: 'standard', fuss: 'aussen', ueberschrift: 'balken', nummerierung: 'einfach', aufzaehlung: 'seil', boxstil: 'rahmen', tabelle: 'linien', bildrand: 'fein', bildunterschrift: 'unten' }, g: { mini: { fuss: 'zahl' } } },
    { id: 'kante', name: 'Moderne Kante', kurz: 'Kräftige Farbflächen, große Ziffern, klare Kanten.', passt: 'Junge Zielgruppen, Vertrieb, Motivation, Social-Media-nahe Themen', f: ['Space Grotesk', 'DM Sans'], ak: 'c3', farbe: 'kraeftig',
      basis: { kopf: 'band', fuss: 'zahl', ueberschrift: 'balken', nummerierung: 'einfach', aufzaehlung: 'kreis', boxstil: 'flaeche', tabelle: 'kopf', bildrand: 'fest', bildunterschrift: 'unten' }, g: {} },
    { id: 'manufaktur', name: 'Manufaktur', kurz: 'Cremepapier, Garamond, Ornamente. Wie ein gebundenes Buch aus dem Antiquariat.', passt: 'Romane, Business-Fabeln, Geschenkbücher', f: ['EB Garamond', 'EB Garamond'], ak: 'c2', papier: 'creme', pt: 0.6,
      basis: { kopf: 'minimal', fuss: 'zahl', ueberschrift: 'linie', nummerierung: 'keine', aufzaehlung: 'punkt', boxstil: 'rahmen', tabelle: 'linien', bildrand: 'fein', bildunterschrift: 'unten' }, g: {} },
    { id: 'werkstatt', name: 'Werkstatt-Notizbuch', kurz: 'Punktraster, Handschrift, Klebezettel. Fühlt sich an wie dein eigenes Notizbuch.', passt: 'Workbooks, Kreativ-Übungen, Seminarunterlagen', f: ['Kalam', 'Nunito'], ak: 'c3',
      basis: { kopf: 'minimal', fuss: 'zahl', ueberschrift: 'flip', nummerierung: 'keine', aufzaehlung: 'haken', boxstil: 'postit', pibefestigung: 'tape', pifarbe: 'marke', pilook: 'flach', tabelle: 'gitter', bildrand: 'polaroid', bildunterschrift: 'unten' }, g: { work: { tabelle: 'schreib' } } },
    { id: 'bauhaus', name: 'Bauhaus', kurz: 'Kreis, Quadrat, Dreieck in deinen Markenfarben. Geometrisch und selbstbewusst.', passt: 'Strategie, Modelle, Methodenbücher', f: ['Josefin Sans', 'Work Sans'], ak: 'c3',
      basis: { kopf: 'register', fuss: 'aussen', ueberschrift: 'balken', nummerierung: 'einfach', aufzaehlung: 'kreis', boxstil: 'balken', tabelle: 'gitter', bildrand: 'fest', bildunterschrift: 'unten' }, g: { mini: { fuss: 'zahl' } } },
    { id: 'stille', name: 'Stille', kurz: 'Zentriert, zarte Farben, viel Luft. Lädt zum langsamen Lesen ein.', passt: 'Achtsamkeit, Affirmationen, Impulse für den Tag', f: ['Cormorant Garamond', 'Lato'], ak: 'c2', raum: 'weit', farbe: 'zart',
      basis: { kopf: 'ohne', fuss: 'zahl', ueberschrift: 'linie', nummerierung: 'keine', aufzaehlung: 'punkt', boxstil: 'flaeche', tabelle: 'linien', bildrand: 'weich', bildunterschrift: 'unten' }, g: {} },
    { id: 'akademie', name: 'Akademie', kurz: 'Serifen im Text, Randspalte für Hinweise, mehrstufige Nummern. Wie ein gutes Fachbuch.', passt: 'Fachbücher, Seminarskripte, Nachschlagewerke', f: ['Source Sans 3', 'Literata'], ak: 'c2',
      basis: { kopf: 'minimal', fuss: 'aussen', ueberschrift: 'nummer', nummerierung: 'mehrstufig', spalten: 'rand', aufzaehlung: 'punkt', boxstil: 'balken', tabelle: 'gitter', bildrand: 'fein', bildunterschrift: 'nummeriert' }, g: { buch: { spalten: 'rand' } } },
    { id: 'business', name: 'Business', kurz: 'Sachlich und modern: Karten mit Schatten, Akzentstriche, klare Tabellen.', passt: 'Unternehmer, Führungskräfte, Angebote und Leistungsbilder', f: ['Outfit', 'Figtree'], ak: 'c3',
      basis: { kopf: 'standard', fuss: 'dreifeld', ueberschrift: 'linie', nummerierung: 'einfach', aufzaehlung: 'kreis', boxstil: 'flaeche', tabelle: 'kopf', bildrand: 'rund', bildunterschrift: 'unten' }, g: { mini: { fuss: 'zahl' } } },
    { id: 'leuchtturm', name: 'Leuchtturm', kurz: 'Dunkler Kapitelauftakt mit Lichtkegel, starke Kontraste.', passt: 'Orientierung, Krisen, Führung, große Botschaften', f: ['Montserrat', 'Open Sans'], ak: 'c2',
      basis: { kopf: 'standard', fuss: 'band', ueberschrift: 'koralle', nummerierung: 'einfach', aufzaehlung: 'punkt', boxstil: 'flaeche', tabelle: 'kopf', bildrand: 'schatten', bildunterschrift: 'unten' }, g: { mini: { fuss: 'zahl' } } },
    { id: 'gezeiten', name: 'Gezeiten', kurz: 'Weiche Wellen am Seitenfuß, runde Formen, freundliche Schrift.', passt: 'Coaching, Familie, Gesundheit, persönliche Entwicklung', f: ['Quicksand', 'Nunito'], ak: 'c3',
      basis: { kopf: 'minimal', fuss: 'zahl', ueberschrift: 'koralle', nummerierung: 'keine', aufzaehlung: 'kreis', boxstil: 'flaeche', tabelle: 'zebra', bildrand: 'weich', bildunterschrift: 'unten' }, g: {} },
    { id: 'raster', name: 'Plakat-Raster', kurz: 'Schweizer Raster, schmale Großbuchstaben, riesige Kapitelziffer.', passt: 'Klare Thesen, Manifeste, Checklisten-Bücher', f: ['Oswald', 'Work Sans'], ak: 'c3',
      basis: { kopf: 'minimal', fuss: 'aussen', ueberschrift: 'nummer', nummerierung: 'einfach', aufzaehlung: 'punkt', boxstil: 'balken', tabelle: 'linien', bildrand: 'ohne', bildunterschrift: 'nummeriert' }, g: { mini: { fuss: 'zahl' } } },
    { id: 'logbuch', name: 'Logbuch', kurz: 'Doppelrahmen, Stempel, Slab-Schrift. Wie das Bordbuch eines Kapitäns.', passt: 'Reise- und Entwicklungstagebücher, 30-Tage-Programme', f: ['Zilla Slab', 'Lora'], ak: 'c3', papier: 'creme',
      basis: { kopf: 'standard', fuss: 'zahl', ueberschrift: 'linie', nummerierung: 'einfach', aufzaehlung: 'seil', boxstil: 'rahmen', tabelle: 'gitter', bildrand: 'polaroid', bildunterschrift: 'unten' }, g: {} }
  ];
  const STILMAP = Object.fromEntries(STILE.map(s => [s.id, s]));
  // Feinanpassung eines Stils. Werte, die nicht gesetzt sind, kommen aus dem Stil.
  const ANPASSUNG = {
    schrift: { name: 'Schriften', opt: [['stil', 'Schriften des Stils'], ['marke', 'Meine Markenschriften']], warum: 'Die Schriften des Stils sind auf ihn abgestimmt. Mit deinen Markenschriften wirken alle Produkte wie aus einem Guss, der Stil verliert aber etwas von seinem Charakter.' },
    akzent: { name: 'Akzentfarbe', opt: [['c2', 'Farbe 2'], ['c3', 'Farbe 3'], ['c1', 'Hauptfarbe']], warum: 'Die Akzentfarbe trägt Linien, Ziffern und Ornamente. Alle Farben kommen aus deinem Brand-Kit, hier wählst du nur, welche den Ton angibt.' },
    farbe: { name: 'Farbstärke', opt: [['zart', 'Zart'], ['mittel', 'Ausgewogen'], ['kraeftig', 'Kräftig']], warum: 'Zart wirkt ruhig und hochwertig, kräftig lenkt den Blick und passt zu Arbeitsheften. Kräftige Flächen kosten im Druck etwas mehr Farbe, aber nicht mehr Geld.' },
    raum: { name: 'Weißraum', opt: [['kompakt', 'Kompakt'], ['normal', 'Normal'], ['weit', 'Großzügig']], warum: 'Mehr Rand und Luft wirkt edel und liest sich leichter, kostet aber Seiten. Kompakt spart Seiten und damit Druckkosten.' },
    groesse: { name: 'Schriftgröße', opt: [['klein', 'Etwas kleiner'], ['normal', 'Normal'], ['gross', 'Größer']], warum: 'Größere Schrift hilft Lesern ab etwa 50 und bei Büchern, die man abends liest. Kleiner passt mehr auf die Seite.' },
    papier: { name: 'Papierton', opt: [['weiss', 'Weiß'], ['creme', 'Creme'], ['grau', 'Hellgrau']], warum: 'Creme wirkt wärmer und blendet weniger, Weiß ist sachlicher. Im echten Druck bestimmt das Papier den Ton; die Wahl hier zeigt, wie es wirken wird, und färbt bei weißem Papier den Hintergrund.' },
    auftakt: { name: 'Kapitelauftakt', opt: [['an', 'Mit Auftakt'], ['aus', 'Ohne Auftakt']], warum: 'Der Auftakt ist die gestaltete erste Seite jedes Kapitels mit Nummer und Titel. Er gibt dem Buch Rhythmus und kostet etwa ein Drittel der ersten Seite.' }
  };
  function anpassung(L) {
    const s = STILMAP[(L || {}).stil] || {}, a = (L && L.anp) || {};
    return { schrift: a.schrift || 'stil', akzent: a.akzent || s.ak || 'c2', farbe: a.farbe || s.farbe || 'mittel', raum: a.raum || s.raum || 'normal', groesse: a.groesse || 'normal', papier: a.papier || s.papier || 'weiss', auftakt: a.auftakt || 'an' };
  }
  // Neues Layout aus Stil + Gattung. Boxen, Boards und eigene Felder bleiben erhalten.
  function stilLayout(L, id, g) {
    const s = STILMAP[id], G = GATTUNG[g] || GATTUNG.buch;
    if (!s) return L;
    const n = { ...(L || {}), ...s.basis, ...G.basis, ...((s.g || {})[g] || {}), stil: id, gattung: G === GATTUNG[g] ? g : 'buch', anp: {}, format: G.format };
    return n;
  }
  // Schriftfamilien, die eine Seite mit diesem Stand braucht (für den Druck-Setzer und das Nachladen im Studio)
  function schriften(state) {
    const L = state.layout || {}, s = STILMAP[L.stil], b = state.brand || {};
    const clean = f => String(f || '').replace(/[^\w \-]/g, '').trim();
    const out = [];
    if (s && anpassung(L).schrift === 'stil') out.push(...s.f); else out.push(clean(b.schrift1) || 'Manrope', clean(b.schrift2) || 'Source Sans 3');
    return [...new Set(out.filter(Boolean))];
  }
  const SERIF = ['Fraunces', 'Source Serif 4', 'EB Garamond', 'Cormorant Garamond', 'Literata', 'Lora', 'Zilla Slab', 'Merriweather', 'Libre Baskerville', 'Playfair Display', 'Crimson Pro', 'Bitter', 'Roboto Slab'];

  const svgUrl = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const KOMPASS = svgUrl("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='none' stroke='#000' stroke-width='3'/><circle cx='50' cy='50' r='37' fill='none' stroke='#000' stroke-width='1.2' stroke-dasharray='2 3'/><path d='M50 3 58 42 97 50 58 58 50 97 42 58 3 50 42 42Z'/><path d='M50 22 54 46 78 50 54 54 50 78 46 54 22 50 46 46Z' fill='#fff' fill-opacity='.0'/><circle cx='50' cy='50' r='4' fill='#fff'/></svg>");
  const WELLE = svgUrl("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 80' preserveAspectRatio='none'><path d='M0 34C70 6 130 8 205 30S335 58 400 24V80H0Z' fill-opacity='.45'/><path d='M0 52C80 30 150 34 220 50S350 68 400 46V80H0Z'/></svg>");

  const STIL_CSS = `
.sz-page.stil{background:var(--pap);color:var(--ink,#1c2530);line-height:var(--lh,1.45)}
.sz-page.stil .text{z-index:1}
.sz-page .auft{position:relative;margin-bottom:.4em;flex:none}
.sz-page .auft .anr{display:block;font:700 .74em/1.2 var(--f1);letter-spacing:.14em;text-transform:uppercase;color:var(--ak)}
.sz-page .auft .anr em{font-style:normal}
.sz-page .auft .atit{font:800 2em/1.08 var(--f1);color:var(--c1);margin-top:.25em;hyphens:manual;-webkit-hyphens:manual}
.sz-page .auft .amod{display:block;font-size:.8em;color:#667;margin-top:.45em}
.sz-page .auft .aorn{display:none}
.sz-page.stil .flow>h2+*{margin-top:.45em}

/* Resonanz Klassik */
.sz-page.st-resonanz .auft::after{content:"";display:block;width:3.5em;height:.22em;background:var(--ak);margin-top:.7em}
.sz-page.st-resonanz .auft .anr b{font-size:1.35em;margin-left:.15em}
.sz-page.st-resonanz h2.koralle{color:var(--c3)}

/* Klar */
.sz-page.st-klar{--ink:#1d1d1f;letter-spacing:-.003em}
.sz-page.st-klar p,.sz-page.st-klar li{color:#3a3a3c}
.sz-page.st-klar h2,.sz-page.st-klar h2.linie{font:650 1.42em/1.15 var(--f1);letter-spacing:-.022em;color:var(--ink);border:0;padding:0}
.sz-page.st-klar h2 .nr{color:var(--ak)}
.sz-page.st-klar .flow>*+h2{margin-top:1.6em}
.sz-page.st-klar .auft{padding-top:3.2em;margin-bottom:1.8em}
.sz-page.st-klar .auft .anr{color:var(--ak);letter-spacing:.01em;text-transform:none;font-weight:600;font-size:.9em}
.sz-page.st-klar .auft .atit{font-weight:700;font-size:2.45em;letter-spacing:-.035em;line-height:1.04;color:var(--ink)}
.sz-page.st-klar .auft .amod{color:#86868b}
.sz-page.st-klar .bx{background:color-mix(in srgb,var(--ak) calc(var(--tp) * .35),#f5f5f7)!important;border:0!important;border-radius:.9em;padding:.9em 1.05em}
.sz-page.st-klar .bx b:first-of-type{color:var(--ink)!important;font-weight:650}
.sz-page.st-klar .bx b:first-of-type::before{content:"";display:inline-block;width:.5em;height:.5em;border-radius:50%;background:var(--ak);margin-right:.45em;vertical-align:.08em}
.sz-page.st-klar .leitsatz{font:650 1.45em/1.2 var(--f1);letter-spacing:-.02em;border:0;text-align:left;padding:.1em 0 .1em .8em;border-left:.16em solid var(--ak);color:var(--ink)}
.sz-page.st-klar ul.punkt li::before{color:#86868b}
.sz-page.st-klar table.linien th{border-bottom:.06em solid #d2d2d7;font-weight:600;color:#6e6e73}.sz-page.st-klar table td{border-color:#e5e5ea!important}
.sz-page.st-klar figure .ph{border:0;background:#f0f0f3}
.sz-page.st-klar .fuss{color:#86868b}.sz-page.st-klar .fuss.zahl{font-weight:500}
.sz-page.st-klar blockquote{border-left-color:var(--ak);font-style:normal;color:#3a3a3c}

/* Editorial */
.sz-page.st-editorial{text-align:justify;line-height:1.5}
.sz-page.st-editorial .flow>p+p{margin-top:0;text-indent:1.2em}
.sz-page.st-editorial h2,.sz-page.st-editorial h2.linie{font:italic 600 1.38em/1.15 var(--f1);color:var(--c1);text-align:left;border:0;padding:0}
.sz-page.st-editorial .kopf.minimal{font-style:normal;text-transform:uppercase;letter-spacing:.2em;font-size:.6em;border-bottom:.06em solid var(--c1);color:var(--c1)}
.sz-page.st-editorial .auft{border-top:.28em solid var(--c1);padding-top:.7em}
.sz-page.st-editorial .auft .anr{font:italic 400 1.05em var(--f1);text-transform:none;letter-spacing:0;color:var(--ak)}
.sz-page.st-editorial .auft .atit{font:600 2.45em/1.02 var(--f1);letter-spacing:-.02em;text-align:left}
.sz-page.st-editorial.aseite .text>.flow>p:first-of-type{text-indent:0}
.sz-page.st-editorial.aseite .text>.flow>p:first-of-type::first-letter{float:left;font:700 3.5em/.78 var(--f1);color:var(--ak);margin:.05em .08em 0 0}
.sz-page.st-editorial .leitsatz{font:italic 500 1.35em/1.3 var(--f1);border:0;text-align:left;padding:.3em 0 .3em 1.6em;position:relative;color:var(--c1)}
.sz-page.st-editorial .leitsatz::before{content:"\\201C";position:absolute;left:-.04em;top:-.2em;font-size:2.6em;line-height:1;color:var(--ak)}
.sz-page.st-editorial .bx,.sz-page.st-editorial .bx.rahmen{border:0;border-top:.07em solid var(--c1);border-bottom:.07em solid var(--c1);border-radius:0;padding:.6em 0;background:transparent;text-align:left}
.sz-page.st-editorial .bx b:first-of-type{font:700 .7em var(--f2);letter-spacing:.14em;text-transform:uppercase;color:var(--ak)!important}
.sz-page.st-editorial blockquote{border:0;padding:0 1.2em;text-align:center;font:italic 1.1em/1.35 var(--f1)}
.sz-page.st-editorial ul.punkt li::before{content:"–";color:var(--ak)}

/* Lotsenkarte */
.sz-page.st-lotse::after{content:"";position:absolute;top:0;bottom:0;right:0;width:calc(var(--B) + var(--re) * .62);background-image:linear-gradient(color-mix(in srgb,var(--c1) 11%,transparent) .06em,transparent .06em),linear-gradient(90deg,color-mix(in srgb,var(--c1) 11%,transparent) .06em,transparent .06em);background-size:1.5em 1.5em;pointer-events:none}
.sz-page.st-lotse.verso::after{right:auto;left:0}
.sz-page.st-lotse .kopf .k1{text-transform:uppercase;letter-spacing:.16em;font-size:.6em;color:var(--c1)}
.sz-page.st-lotse .kopf .k1::before{content:"\\2726  ";color:var(--ak)}
.sz-page.st-lotse .kopf .k2{border-bottom:0;padding-bottom:.6em;background:linear-gradient(var(--c1),var(--c1)) left bottom/100% .07em no-repeat,linear-gradient(var(--ak),var(--ak)) left bottom .22em/100% .07em no-repeat}
.sz-page.st-lotse h2,.sz-page.st-lotse h2.balken{font:700 1.12em/1.2 var(--f1);text-transform:uppercase;letter-spacing:.06em;color:var(--c1);border-left:.3em solid var(--ak)}
.sz-page.st-lotse .bx,.sz-page.st-lotse .bx.rahmen{border:.09em dashed var(--c1);border-radius:.2em;background:color-mix(in srgb,var(--c4) 50%,#fff)}
.sz-page.st-lotse .auft{display:grid;grid-template-columns:auto 1fr;column-gap:.9em;align-items:center;padding:.9em 0;border-top:.07em solid var(--c1);border-bottom:.07em solid var(--c1)}
.sz-page.st-lotse .auft .aorn{display:block;grid-column:1;grid-row:1/4;width:3.8em;height:3.8em;background:var(--ak);-webkit-mask:${KOMPASS} center/contain no-repeat;mask:${KOMPASS} center/contain no-repeat}
.sz-page.st-lotse .auft .anr,.sz-page.st-lotse .auft .atit,.sz-page.st-lotse .auft .amod{grid-column:2}
.sz-page.st-lotse .auft .atit{font:700 1.75em/1.08 var(--f1);text-transform:uppercase;letter-spacing:.02em}
.sz-page.st-lotse .leitsatz{border-top:.22em double var(--c1);border-bottom:.22em double var(--c1);font-family:var(--f1);text-transform:uppercase;letter-spacing:.03em;font-size:1.15em}

/* Moderne Kante */
.sz-page.st-kante h2,.sz-page.st-kante h2.balken{font:700 1.3em/1.1 var(--f1);letter-spacing:-.02em;border-left:0;padding-left:0;color:var(--c1)}
.sz-page.st-kante h2::after{content:"";display:block;width:2.2em;height:.26em;background:var(--ak);margin-top:.3em}
.sz-page.st-kante h2 .nr{color:var(--ak)}
.sz-page.st-kante.aseite .kopf{display:none}
.sz-page.st-kante .auft{margin:calc(-1 * (var(--B) + var(--ob))) calc(-1 * (var(--B) + var(--re))) 1.4em calc(-1 * (var(--B) + var(--li)));padding:calc(var(--B) + var(--ob) + 1.2em) calc(var(--B) + var(--re)) 1.5em calc(var(--B) + var(--li));background:var(--c1);color:#fff}
.sz-page.st-kante.aseite .auft{margin-bottom:.6em}
.sz-page.st-kante .auft .anr{color:var(--ak);text-transform:none;letter-spacing:-.04em}
.sz-page.st-kante .auft .anr em{display:block;font-size:.95em;letter-spacing:.2em;text-transform:uppercase;color:#fff;opacity:.75}
.sz-page.st-kante .auft .anr b{display:block;font:700 5.6em/0.9 var(--f1)}
.sz-page.st-kante .auft .atit{color:#fff;font-weight:700;letter-spacing:-.02em}
.sz-page.st-kante .auft .amod{color:var(--ak)}
.sz-page.st-kante .bx,.sz-page.st-kante .bx.flaeche{border-radius:0;background:color-mix(in srgb,var(--bc) var(--tp),#fff)}
.sz-page.st-kante .bx b:first-of-type{text-transform:uppercase;letter-spacing:.06em;font-size:.85em}
.sz-page.st-kante .leitsatz{background:var(--ak);color:#fff;border:0;text-align:left;padding:.6em .8em;font-weight:700}
.sz-page.st-kante .fuss.zahl{text-align:left;font:700 1.9em/1 var(--f1);color:var(--ak)}.sz-page.st-kante.recto .fuss.zahl{text-align:right}
.sz-page.st-kante table.kopf th{background:var(--c1)}

/* Manufaktur */
.sz-page.st-manufaktur{text-align:justify;line-height:1.48;--ink:#2a2622}
.sz-page.st-manufaktur .flow>p+p{margin-top:0;text-indent:1.3em}
.sz-page.st-manufaktur h2,.sz-page.st-manufaktur h2.linie{font:600 1.3em/1.2 var(--f1);text-align:center;border:0;padding:0;color:var(--c1);letter-spacing:.01em}
.sz-page.st-manufaktur h2::after{content:"\\2766";display:block;font-size:.7em;color:var(--ak);margin-top:.15em}
.sz-page.st-manufaktur .kopf.minimal{text-align:center!important;border:0;font-style:normal;text-transform:uppercase;letter-spacing:.22em;font-size:.6em;color:#7a7066}
.sz-page.st-manufaktur .fuss.zahl{font-weight:400;color:#7a7066}.sz-page.st-manufaktur .fuss.zahl::before{content:"\\2014  "}.sz-page.st-manufaktur .fuss.zahl::after{content:"  \\2014"}
.sz-page.st-manufaktur .auft{text-align:center;padding:2.6em 0 .6em}
.sz-page.st-manufaktur .auft .anr{font:500 .78em var(--f1);letter-spacing:.3em;color:#7a7066}
.sz-page.st-manufaktur .auft .atit{font:italic 500 2.15em/1.1 var(--f1);margin-top:.5em}
.sz-page.st-manufaktur .auft::after{content:"\\2042";display:block;color:var(--ak);font-size:1.4em;margin-top:.5em}
.sz-page.st-manufaktur.aseite .text>.flow>p:first-of-type{text-indent:0}
.sz-page.st-manufaktur.aseite .text>.flow>p:first-of-type::first-line{font-variant:small-caps;letter-spacing:.05em}
.sz-page.st-manufaktur .bx,.sz-page.st-manufaktur .bx.rahmen{border:.06em solid var(--ak);outline:.06em solid var(--ak);outline-offset:.22em;border-radius:0;background:transparent;margin:.3em}
.sz-page.st-manufaktur .bx b:first-of-type{font-variant:small-caps;letter-spacing:.08em;font-weight:600;color:var(--c1)!important;text-align:center}
.sz-page.st-manufaktur .leitsatz{font:italic 500 1.3em/1.3 var(--f1);border-top:.05em solid var(--ak);border-bottom:.05em solid var(--ak)}
.sz-page.st-manufaktur blockquote{border:0;text-align:center;padding:0 1.5em}
.sz-page.st-manufaktur ul.punkt li::before{content:"\\00B7";font-size:1.4em;line-height:.8;color:var(--ak)}

/* Werkstatt-Notizbuch */
.sz-page.st-werkstatt{background:var(--pap) radial-gradient(color-mix(in srgb,var(--c1) 24%,transparent) .07em,transparent .09em) 0 0/1.25em 1.25em}
.sz-page.st-werkstatt h2,.sz-page.st-werkstatt h2.flip{font:700 1.5em/1.1 var(--f1);color:var(--c1);width:fit-content;background:linear-gradient(transparent 56%,color-mix(in srgb,var(--ak) 40%,transparent) 0);padding:0 .15em;border:0}
.sz-page.st-werkstatt .kopf.minimal{font:400 1em var(--f1);border-bottom:.08em dashed color-mix(in srgb,var(--c1) 40%,transparent)}
.sz-page.st-werkstatt .auft{padding-top:.6em}
.sz-page.st-werkstatt .auft .anr{display:inline-block;border:.12em solid var(--ak);border-radius:.35em;padding:.15em .6em;transform:rotate(-3deg);font:700 1em var(--f1);text-transform:none;letter-spacing:0}
.sz-page.st-werkstatt .auft .atit{font:700 2.45em/1.05 var(--f1);text-decoration:underline wavy var(--ak);text-decoration-thickness:.05em;text-underline-offset:.18em}
.sz-page.st-werkstatt .leitsatz{font:700 1.45em/1.2 var(--f1);border:.12em dashed var(--ak);border-radius:.5em;padding:.4em .6em}
.sz-page.st-werkstatt .fuss.zahl{font:700 1.15em var(--f1)}
.sz-page.st-werkstatt .bx:not(.postit){background:#fff;border:.1em solid var(--c1);border-radius:.6em .2em .7em .3em}
.sz-page.st-werkstatt figure .ph{background:#fff}

/* Bauhaus */
.sz-page.st-bauhaus h2,.sz-page.st-bauhaus h2.balken{font:700 1.18em/1.18 var(--f1);text-transform:uppercase;letter-spacing:.05em;border-left:0;padding-left:1.25em;position:relative;color:var(--c1)}
.sz-page.st-bauhaus h2::before{content:"";position:absolute;left:0;top:.16em;width:.72em;height:.72em;background:var(--ak)}
.sz-page.st-bauhaus .flow>h2:nth-of-type(2n)::before{border-radius:50%;background:var(--c2)}
.sz-page.st-bauhaus .flow>h2:nth-of-type(3n)::before{border-radius:0;background:linear-gradient(to top right,var(--c1) 50%,transparent 50.5%)}
.sz-page.st-bauhaus .auft{min-height:8.6em;padding-right:8em}
.sz-page.st-bauhaus .auft .aorn{display:block;position:absolute;right:0;top:0;width:7.4em;height:7.4em;background:radial-gradient(circle,var(--c3) 0 1.7em,transparent 1.75em) 3.6em 0/3.6em 3.6em no-repeat,linear-gradient(var(--c2),var(--c2)) .2em 1.6em/3.2em 3.2em no-repeat,linear-gradient(to top right,var(--c1) 50%,transparent 50.5%) 3.6em 3.8em/3.5em 3.5em no-repeat}
.sz-page.st-bauhaus .auft .anr em{display:block;letter-spacing:.24em}
.sz-page.st-bauhaus .auft .anr b{display:block;font:700 3.4em/1 var(--f1);color:var(--c1);letter-spacing:0}
.sz-page.st-bauhaus .auft .atit{font:700 1.85em/1.08 var(--f1);text-transform:uppercase;letter-spacing:.02em}
.sz-page.st-bauhaus .reg{border-radius:0!important;background:var(--c1)!important}
.sz-page.st-bauhaus .bx.balken{background:color-mix(in srgb,var(--bc) var(--tp),#fff);border-left-width:.55em}
.sz-page.st-bauhaus .leitsatz{border:0;background:linear-gradient(var(--ak),var(--ak)) left/.5em 100% no-repeat;padding-left:1.2em;text-align:left;text-transform:uppercase;letter-spacing:.03em}

/* Stille */
.sz-page.st-stille{--ink:#3b4350;line-height:1.62}
.sz-page.st-stille h2,.sz-page.st-stille h2.linie{font:500 1.45em/1.2 var(--f1);text-align:center;color:var(--c1);letter-spacing:.01em;border:0;padding:0}
.sz-page.st-stille h2::before{content:"";display:block;width:.4em;height:.4em;border:.07em solid var(--ak);border-radius:50%;margin:0 auto .5em}
.sz-page.st-stille .flow>*+h2{margin-top:1.6em}
.sz-page.st-stille .auft{text-align:center;padding:3.6em 0 1.6em}
.sz-page.st-stille .auft .anr{font-weight:400;letter-spacing:.34em;font-size:.68em}
.sz-page.st-stille .auft .atit{font:italic 400 2.3em/1.15 var(--f1);margin-top:.5em}
.sz-page.st-stille .auft::after{content:"";display:block;width:.06em;height:2.4em;background:var(--ak);margin:1.1em auto 0}
.sz-page.st-stille.g-work .auft{padding:1.4em 0 .4em}.sz-page.st-stille.g-work .auft::after{height:1.4em;margin-top:.7em}
.sz-page.st-stille .bx,.sz-page.st-stille .bx.flaeche{background:color-mix(in srgb,var(--ak) var(--tp),#fff)!important;border:0;border-radius:1.4em;text-align:center;padding:1em 1.3em}
.sz-page.st-stille .bx b:first-of-type{font:italic 500 1.12em var(--f1);color:var(--c1)!important}
.sz-page.st-stille .leitsatz{border:0;font:italic 500 1.45em/1.3 var(--f1)}
.sz-page.st-stille .fuss.zahl{font-weight:400;letter-spacing:.24em;color:#9aa3ad}
.sz-page.st-stille ul.punkt li::before{content:"\\25E6";color:var(--ak)}
.sz-page.st-stille blockquote{border:0;text-align:center}

/* Akademie */
.sz-page.st-akademie{line-height:1.5}
.sz-page.st-akademie h2,.sz-page.st-akademie h2.nummer{font:700 1.1em/1.22 var(--f1);color:var(--c1);border-bottom:.05em solid #c3c9d1;padding-bottom:.25em}
.sz-page.st-akademie h2 .nr,.sz-page.st-akademie h2.nummer .nr{font-size:1em;vertical-align:0;color:var(--ak);margin-right:.5em}
.sz-page.st-akademie .kopf.minimal{font:600 .72em var(--f1);font-style:normal;letter-spacing:.05em;text-transform:uppercase;border-bottom:.05em solid var(--c1);color:var(--c1)}
.sz-page.st-akademie .mitrand>.flow:last-child{font-size:.86em;border-left:.05em solid #c3c9d1;padding-left:.9em}
.sz-page.st-akademie .auft{border-bottom:.07em solid var(--c1);padding-bottom:.9em;display:grid;grid-template-columns:auto 1fr;column-gap:.7em;align-items:end}
.sz-page.st-akademie .auft .anr{grid-row:1/3;color:var(--ak)}
.sz-page.st-akademie .auft .anr em{display:block;font:600 .9em var(--f1);color:#667}
.sz-page.st-akademie .auft .anr b{display:block;font:300 4.2em/0.85 var(--f2);letter-spacing:-.03em}
.sz-page.st-akademie .auft .atit{font:700 1.6em/1.1 var(--f1)}
.sz-page.st-akademie .auft .amod{grid-column:2}
.sz-page.st-akademie .bx.balken{background:color-mix(in srgb,var(--c4) 55%,#fff);font-family:var(--f1);font-size:.88em}
.sz-page.st-akademie .leitsatz{font:italic 400 1.2em/1.3 var(--f2);border-top:.05em solid var(--c1);border-bottom:.05em solid var(--c1)}
.sz-page.st-akademie figcaption{font-style:normal;font-family:var(--f1)}

/* Business */
.sz-page.st-business h2,.sz-page.st-business h2.linie{font:700 1.2em/1.2 var(--f1);border:0;padding:.5em 0 0;position:relative;color:var(--c1)}
.sz-page.st-business h2::before{content:"";position:absolute;top:0;left:0;width:1.7em;height:.2em;background:var(--ak);border-radius:.1em}
.sz-page.st-business .kopf .k2{border-bottom:.08em solid #d5dbe2}
.sz-page.st-business .bad{background:var(--ak);border-radius:1em}
.sz-page.st-business .bx,.sz-page.st-business .bx.flaeche{background:#fff!important;border:.06em solid #dbe0e6;border-top:.26em solid var(--bc);border-radius:.45em;box-shadow:0 .2em .5em rgba(13,27,42,.08)}
.sz-page.st-business .auft{display:grid;grid-template-columns:4.6em 1fr;column-gap:1em;align-items:center}
.sz-page.st-business .auft .anr{grid-row:1/3;background:var(--c1);color:#fff;border-radius:.5em;text-align:center;padding:.6em 0;letter-spacing:.1em}
.sz-page.st-business .auft .anr em{display:block;font-size:.8em;opacity:.7}
.sz-page.st-business .auft .anr b{display:block;font:700 3em/1 var(--f1);color:var(--ak);letter-spacing:0}
.sz-page.st-business .auft .atit{font:700 1.8em/1.1 var(--f1);margin:0}
.sz-page.st-business .auft .amod{grid-column:2;margin-top:.2em}
.sz-page.st-business .leitsatz{border:0;background:color-mix(in srgb,var(--c4) 60%,#fff);border-radius:.5em;text-align:left;padding:.6em .9em;border-left:.3em solid var(--ak)}

/* Leuchtturm */
.sz-page.st-leuchtturm.aseite .kopf{display:none}
.sz-page.st-leuchtturm .auft{margin:calc(-1 * (var(--B) + var(--ob))) calc(-1 * (var(--B) + var(--re))) 1.4em calc(-1 * (var(--B) + var(--li)));padding:calc(var(--B) + var(--ob) + 2.4em) calc(var(--B) + var(--re)) 1.8em calc(var(--B) + var(--li));background:linear-gradient(165deg,var(--c1) 40%,color-mix(in srgb,var(--c1) 70%,#000));color:#fff;overflow:hidden}
.sz-page.st-leuchtturm .auft .aorn{display:block;position:absolute;right:calc(var(--B) + var(--re) - .15em);top:calc(var(--B) + 1.25em);width:78%;height:8em;background:linear-gradient(255deg,color-mix(in srgb,var(--ak) 60%,transparent),transparent 80%);clip-path:polygon(100% 0,0 18%,0 80%)}
.sz-page.st-leuchtturm .auft::before{content:"";position:absolute;right:calc(var(--B) + var(--re) - .6em);top:calc(var(--B) + .8em);width:.9em;height:.9em;border-radius:50%;background:var(--ak);box-shadow:0 0 1.2em .5em color-mix(in srgb,var(--ak) 60%,transparent)}
.sz-page.st-leuchtturm .auft .anr,.sz-page.st-leuchtturm .auft .atit,.sz-page.st-leuchtturm .auft .amod{position:relative}
.sz-page.st-leuchtturm .auft .atit{color:#fff;font-weight:800}
.sz-page.st-leuchtturm .auft .amod{color:rgba(255,255,255,.72)}
.sz-page.st-leuchtturm h2,.sz-page.st-leuchtturm h2.koralle{font:800 1.13em/1.2 var(--f1);color:var(--c1)}
.sz-page.st-leuchtturm h2 .nr,.sz-page.st-leuchtturm h2.koralle .nr{color:var(--ak)}
.sz-page.st-leuchtturm .leitsatz{background:var(--c1);color:#fff;border:0;border-left:.35em solid var(--ak);text-align:left;padding:.7em 1em}
.sz-page.st-leuchtturm .bx b:first-of-type{text-transform:uppercase;letter-spacing:.06em;font-size:.82em}

/* Gezeiten */
.sz-page.st-gezeiten::after{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(var(--B) + var(--un) + 2.4em);background:color-mix(in srgb,var(--c1) calc(var(--tp) * 1.1),var(--c4));-webkit-mask:${WELLE} bottom/100% 100% no-repeat;mask:${WELLE} bottom/100% 100% no-repeat;pointer-events:none}
.sz-page.st-gezeiten .satz{z-index:1}
.sz-page.st-gezeiten h2,.sz-page.st-gezeiten h2.koralle{font:700 1.2em/1.2 var(--f1);color:var(--c1);background:color-mix(in srgb,var(--ak) var(--tp),#fff);border-radius:2em;padding:.28em .85em;width:fit-content}
.sz-page.st-gezeiten .bx{border-radius:1.2em}
.sz-page.st-gezeiten .auft{padding-top:1.2em}
.sz-page.st-gezeiten .auft .anr{display:inline-block;background:var(--ak);color:#fff;border-radius:2em;padding:.3em .9em;letter-spacing:.08em}
.sz-page.st-gezeiten .auft .atit{font:700 2.25em/1.1 var(--f1);margin-top:.45em}
.sz-page.st-gezeiten .leitsatz{border:0;background:color-mix(in srgb,var(--c4) 70%,#fff);border-radius:2em;padding:.6em 1em}
.sz-page.st-gezeiten figure .ph{border-radius:1.2em}

/* Plakat-Raster */
.sz-page.st-raster{--ink:#151515}
.sz-page.st-raster h2,.sz-page.st-raster h2.nummer{font:600 1.45em/1.04 var(--f1);text-transform:uppercase;letter-spacing:.01em;color:#151515;border-top:.14em solid #151515;padding-top:.3em}
.sz-page.st-raster h2 .nr,.sz-page.st-raster h2.nummer .nr{display:block;font-size:1em;vertical-align:0;color:var(--ak);margin:0 0 .05em}
.sz-page.st-raster .kopf.minimal{font-style:normal;text-transform:uppercase;letter-spacing:.14em;font-size:.6em;border-bottom:.14em solid #151515;color:#151515;text-align:left!important}
.sz-page.st-raster .auft .anr em{display:block;letter-spacing:.22em;font-size:1em;color:#151515;border-top:.14em solid #151515;padding-top:.45em;margin-bottom:.2em}
.sz-page.st-raster .auft .anr b{display:block;font:700 7.2em/.82 var(--f1);color:var(--ak);margin-left:-.04em;letter-spacing:-.02em}
.sz-page.st-raster .auft .atit{font:600 2.3em/1 var(--f1);text-transform:uppercase;color:#151515;margin-top:.3em}
.sz-page.st-raster .bx,.sz-page.st-raster .bx.balken{background:transparent;border-left:0;border-top:.14em solid var(--bc);border-radius:0;padding:.45em 0 0}
.sz-page.st-raster .bx b:first-of-type{text-transform:uppercase;letter-spacing:.08em}
.sz-page.st-raster .leitsatz{text-align:left;font:600 1.65em/1.04 var(--f1);text-transform:uppercase;border:0;color:var(--ak);padding:0}
.sz-page.st-raster ul.punkt li::before{content:"\\25A0";font-size:.62em;top:.42em;color:var(--ak)}
.sz-page.st-raster table.linien th{border-bottom:.14em solid #151515;text-transform:uppercase;letter-spacing:.06em;font-size:.85em}

/* Logbuch */
.sz-page.st-logbuch{--ink:#2b2a27}
.sz-page.st-logbuch .satz::before{content:"";position:absolute;inset:-1em -1em;border:.06em solid var(--c1);outline:.16em solid var(--c1);outline-offset:.22em;pointer-events:none}
.sz-page.st-logbuch .kopf .k1{text-transform:uppercase;letter-spacing:.18em;font-size:.6em}
.sz-page.st-logbuch .kopf .k2{border-bottom:.07em dashed var(--c1)}
.sz-page.st-logbuch .bad{background:transparent;color:var(--ak);border:.12em solid var(--ak);transform:rotate(-4deg);text-transform:uppercase;letter-spacing:.1em;font-weight:700}
.sz-page.st-logbuch h2,.sz-page.st-logbuch h2.linie{font:700 1.2em/1.2 var(--f1);border-bottom:.08em dashed var(--c1);padding-bottom:.2em;color:var(--c1)}
.sz-page.st-logbuch .auft{text-align:center;border:.12em solid var(--c1);padding:1.3em 1em;outline:.05em solid var(--c1);outline-offset:-.42em}
.sz-page.st-logbuch .auft .anr{display:inline-block;border:.12em solid var(--ak);border-radius:50%;padding:.9em .8em;transform:rotate(-8deg);line-height:1.05}
.sz-page.st-logbuch .auft .anr em{display:block;font-size:.8em}
.sz-page.st-logbuch .auft .anr b{display:block;font:700 2em/1 var(--f1)}
.sz-page.st-logbuch .auft .atit{font:700 1.9em/1.1 var(--f1);margin-top:.4em}
.sz-page.st-logbuch .bx,.sz-page.st-logbuch .bx.rahmen{border:.12em solid var(--c1);border-radius:0;background:color-mix(in srgb,var(--c5) 55%,#fff);box-shadow:.28em .28em 0 color-mix(in srgb,var(--c1) 22%,transparent)}
.sz-page.st-logbuch .bx b:first-of-type{text-transform:uppercase;letter-spacing:.1em;font-size:.84em}
.sz-page.st-logbuch .leitsatz{border-top:.12em double var(--c1);border-bottom:.12em double var(--c1);font-style:italic;font-family:var(--f2)}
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
  const API = { STILE, STILMAP, GATTUNG, ANPASSUNG, anpassung, stilLayout, schriften, eigene, formatAus, BOXKEYS, kapitel, FORMATE, PRODUKTFORMAT, BESCHNITT, MM, SYNTAX, CSS: CSS + STIL_CSS, parse, seite, laeuftUeber, format: s => FORMATE[(s.layout || {}).format] || FORMATE.a5 };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Satz = API;
})(typeof window !== 'undefined' ? window : globalThis);
