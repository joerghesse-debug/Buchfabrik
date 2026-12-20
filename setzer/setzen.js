#!/usr/bin/env node
/* ResonanzDesigner Setzer: Kapitel → druckfertige PDF
   Aufruf:
     node setzen.js --stand stand.json --kapitel ../beispiele/kapitel-1-1.json --out kapitel.pdf
       [--format a5]        Endformat überschreiben (a4, a5, s1352, s1219, s1522, s1724, a6 oder eigenes Format f_… aus stand.formate)
       [--vorschau ordner]  zusätzlich PNG je Seite (Korrektur am Bildschirm)
       [--beschnitt-zeigen] Beschnittzone und Schnittkante einzeichnen (nur Korrekturabzug!)
       [--cmyk]             Druck-PDF in CMYK: Brand-Farben exakt mit den CMYK-Werten aus dem Brand-Kit,
                            alles andere (Grautöne, Bilder) über ein ICC-Profil umgerechnet.
                            Braucht qpdf und Ghostscript (apt-get install qpdf ghostscript).
       [--icc profil.icc]   ICC-Profil der Druckerei (z. B. PSOcoated_v3.icc von eci.org).
                            Ohne Angabe: generisches Ghostscript-CMYK-Profil (nur Richtwert).
       [--produkt id]       Gestaltung dieses Produkts nehmen: Layout aus dem letzten Druckauftrag
                            (enthält Stil, Anpassungen und Format) oder die eigene Gestaltung des Produkts.
   stand.json  = Studio-Stand (Mandant, Marke, Gestaltung) aus der Datenbank
   kapitel.json = {kapitelNr, kapitelTitel, modul, buch, ersteSeite, seiten:[Text je Seite]}
   Ergebnis: PDF mit Seitengröße Endformat + 3 mm Beschnitt rundum, Schriften eingebettet. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const os = require('os');
const Satz = require('../satz/satz.js');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const ROOT = path.join(__dirname, '..');
const stand = JSON.parse(fs.readFileSync(arg('stand', path.join(ROOT, 'beispiele/stand-beispiel.json')), 'utf8'));
const kap = JSON.parse(fs.readFileSync(arg('kapitel', path.join(ROOT, 'beispiele/kapitel-1-1.json')), 'utf8'));
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/gestaltung.json'), 'utf8'));
const out = arg('out', 'kapitel.pdf');
Satz.eigene(stand, G);
if (arg('produkt')) {
  const x = (stand.projekte || []).flatMap(p => p.produkte || []).find(y => y.id === arg('produkt'));
  if (!x) { console.error('Produkt ' + arg('produkt') + ' nicht im Stand gefunden.'); process.exit(1); }
  const L = (x.druckauftrag && x.druckauftrag.layout) || x.gest;
  if (L) stand.layout = JSON.parse(JSON.stringify(L));
  else { const f = Satz.PRODUKTFORMAT[x.format]; if (f) stand.layout = { ...(stand.layout || {}), format: f }; }
}
if (arg('format')) stand.layout = { ...(stand.layout || {}), format: arg('format') };
const F = Satz.format(stand);

// Schriften lokal einbetten (keine Abhängigkeit vom Internet beim Setzen)
const fdir = n => path.join(__dirname, 'node_modules/@fontsource', n, 'files');
const face = (fam, pkg, file, w, st = 'normal') => {
  const p = path.join(fdir(pkg), file);
  return fs.existsSync(p) ? `@font-face{font-family:"${fam}";font-weight:${w};font-style:${st};src:url("data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}") format("woff2")}` : '';
};
// Markenschriften aus dem Stand (z. B. aus der Markenwerkstatt) zusätzlich einbetten,
// sofern das passende @fontsource-Paket installiert ist.
const pkgOf = n => String(n || '').trim().toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/ +/g, '-');
// dazu die Schriften eines gewählten Stils (Satz.schriften liefert, was die Seiten wirklich verwenden)
const marke = [...new Set([stand.brand?.schrift1, stand.brand?.schrift2].map(f => String(f || '').replace(/[^\w \-]/g, '').trim()).concat(Satz.schriften(stand)).filter(Boolean))];
const FLISTE = [
  ['Manrope', 'manrope', [600, 700, 800]],
  ['Source Sans 3', 'source-sans-3', [400, 600, 700]],
  ['Caveat', 'caveat', [600]]
];
for (const f of marke) {
  if (FLISTE.some(x => x[0] === f)) continue;
  if (fs.existsSync(fdir(pkgOf(f)))) FLISTE.push([f, pkgOf(f), [300, 400, 500, 600, 700, 800]]);
  else console.warn(`Hinweis: Schrift „${f}“ ist im Setzer nicht installiert (npm i @fontsource/${pkgOf(f)}). Ersatzschrift wird verwendet.`);
}
const FONTS = FLISTE.flatMap(([fam, pkg, ws]) => ws.flatMap(w => [
  face(fam, pkg, `${pkg}-latin-${w}-normal.woff2`, w),
  face(fam, pkg, `${pkg}-latin-ext-${w}-normal.woff2`, w),
  pkg !== 'manrope' && pkg !== 'caveat' ? face(fam, pkg, `${pkg}-latin-${w}-italic.woff2`, w, 'italic') : ''
])).join('\n');

const seiten = Satz.kapitel(stand, {
  ...kap, G,
  projekt: (stand.projekte || []).find(p => p.id === stand.aktiv)?.name || kap.projekt || '',
  badge: kap.badge || 'Impuls', marke: kap.marke || '8×8'
}, { beschnittZeigen: !!arg('beschnitt-zeigen', false) });

const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONTS}
@page{size:${F.w + 2 * Satz.BESCHNITT}mm ${F.h + 2 * Satz.BESCHNITT}mm;margin:0}
html,body{margin:0;padding:0;background:#fff}
.sz-page{break-after:page;page-break-after:always}
${Satz.CSS}
</style></head><body>${seiten.join('')}</body></html>`;


/* RGB-PDF → CMYK-PDF. Schritt 1: Brand-Farben in den Seiteninhalten durch die festgelegten
   CMYK-Werte ersetzen (DeviceCMYK, bleibt bei Schritt 2 unverändert). Schritt 2: Ghostscript
   rechnet alle übrigen Farben und Bilder über das ICC-Profil nach CMYK um. */
const PROF = { psoc3: ['PSO Coated v3 (FOGRA51)', 300], isoc2: ['ISO Coated v2 (FOGRA39)', 330], psou3: ['PSO Uncoated v3 (FOGRA52)', 300], kdp: ['Amazon KDP', 240], frag: ['noch offen', 300] };
function toCmyk(rgbPdf, outPdf) {
  const tmp = path.join(os.tmpdir(), 'satz-' + process.pid);
  const farben = ((stand.brand || {}).farben || []).filter(f => /^#[0-9a-f]{6}$/i.test(f.hex || ''));
  const map = farben.filter(f => f.cmyk).map(f => { const n = parseInt(f.hex.slice(1), 16); return { f, rgb: [n >> 16 & 255, n >> 8 & 255, n & 255] }; });
  map.push({ f: { name: 'Papierweiß', cmyk: { c: 0, m: 0, y: 0, k: 0 } }, rgb: [255, 255, 255] });
  execFileSync('qpdf', ['--qdf', '--object-streams=disable', rgbPdf, tmp + '-q.pdf']);
  let s = fs.readFileSync(tmp + '-q.pdf').toString('latin1'); const hits = {};
  s = s.replace(/(^|[\s\n])(\d*\.?\d+) (\d*\.?\d+) (\d*\.?\d+) (rg|RG)(?=[\s\n])/g, (all, pre, r, g, b, op) => {
    const v = [r, g, b].map(x => Math.round(parseFloat(x) * 255));
    const m = map.find(e => e.rgb.every((x, i) => Math.abs(x - v[i]) <= 1)); if (!m) return all;
    hits[m.f.name] = (hits[m.f.name] || 0) + 1; const c = m.f.cmyk, q = x => ((+x || 0) / 100).toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
    return `${pre}${q(c.c)} ${q(c.m)} ${q(c.y)} ${q(c.k)} ${op === 'rg' ? 'k' : 'K'}`; });
  fs.writeFileSync(tmp + '-m.pdf', Buffer.from(s, 'latin1'));
  execFileSync('fix-qdf', [tmp + '-m.pdf'], { stdio: ['ignore', fs.openSync(tmp + '-f.pdf', 'w'), 'inherit'] });
  const icc = arg('icc', '') || '/usr/share/color/icc/ghostscript/default_cmyk.icc';
  execFileSync('gs', ['-q', '-dSAFER', '-dBATCH', '-dNOPAUSE', '-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.6', '-sColorConversionStrategy=CMYK', '-sProcessColorModel=DeviceCMYK', '-sOutputICCProfile=' + icc, '-dEmbedAllFonts=true', '-sOutputFile=' + outPdf, tmp + '-f.pdf']);
  // Nachbearbeitung: Transparenzgruppen auf CMYK, TrimBox (Endformat) und BleedBox (mit Beschnitt) je Seite
  execFileSync('qpdf', ['--qdf', '--object-streams=disable', outPdf, tmp + '-q.pdf']);
  const B = Satz.BESCHNITT * 72 / 25.4;
  let t = fs.readFileSync(tmp + '-q.pdf').toString('latin1').replace(/\/CS \/DeviceRGB/g, '/CS /DeviceCMYK')
    .replace(/\/MediaBox \[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/g, (m, a, b, c, d) => `${m} /BleedBox [${a} ${b} ${c} ${d}] /TrimBox [${(+a + B).toFixed(3)} ${(+b + B).toFixed(3)} ${(+c - B).toFixed(3)} ${(+d - B).toFixed(3)}]`);
  fs.writeFileSync(tmp + '-m.pdf', Buffer.from(t, 'latin1'));
  execFileSync('fix-qdf', [tmp + '-m.pdf'], { stdio: ['ignore', fs.openSync(tmp + '-f.pdf', 'w'), 'inherit'] });
  execFileSync('qpdf', ['--compress-streams=y', '--object-streams=generate', tmp + '-f.pdf', outPdf]);
  ['-q', '-m', '-f'].forEach(x => { try { fs.unlinkSync(tmp + x + '.pdf'); } catch (e) {} }); try { fs.unlinkSync(rgbPdf); } catch (e) {}
  const prof = PROF[(stand.brand || {}).druckprofil || 'frag'] || PROF.frag, rep = [`CMYK: Druckprofil ${prof[0]}, ICC ${arg('icc', '') ? path.basename(icc) : 'generisch (Ghostscript, nur Richtwert)'}`];
  map.forEach(({ f }) => { if (f.name === 'Papierweiß') return; const t = ['c', 'm', 'y', 'k'].reduce((a, k) => a + (+f.cmyk[k] || 0), 0);
    rep.push(`  ${f.name || f.hex}: C${f.cmyk.c} M${f.cmyk.m} Y${f.cmyk.y} K${f.cmyk.k} (Auftrag ${t} %) – ${hits[f.name] ? hits[f.name] + ' Stellen exakt gesetzt' : 'auf diesen Seiten nicht verwendet'}${t > prof[1] ? `  ACHTUNG über ${prof[1]} %` : ''}`); });
  const ohne = farben.filter(f => !f.cmyk); if (ohne.length) rep.push('  Ohne festgelegten CMYK-Wert (über ICC umgerechnet): ' + ohne.map(f => f.name || f.hex).join(', '));
  return rep;
}
let cmykReport = null;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // Überlauf prüfen
  const over = await page.evaluate(src => {
    const fn = new Function('return ' + src)();
    return [...document.querySelectorAll('.sz-page')].map((s, i) => fn(s) ? i + 1 : 0).filter(Boolean);
  }, Satz.laeuftUeber.toString());
  const fonts = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight));
  const wantCmyk = !!arg('cmyk', false);
  const rgbOut = wantCmyk ? path.join(os.tmpdir(), 'satz-rgb-' + process.pid + '.pdf') : out;
  await page.pdf({ path: rgbOut, preferCSSPageSize: true, printBackground: true });
  if (wantCmyk) cmykReport = toCmyk(rgbOut, out);
  const vdir = arg('vorschau', '');
  if (vdir) {
    fs.mkdirSync(vdir, { recursive: true });
    const els = await page.$$('.sz-page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(vdir, `seite-${String(i + 1).padStart(2, '0')}.png`) });
  }
  await browser.close();
  console.log(`PDF: ${out}`);
  console.log(`Format: ${F.name} (${F.w} × ${F.h} mm), Seitengröße mit Beschnitt ${F.w + 6} × ${F.h + 6} mm, ${seiten.length} Seiten`);
  console.log(`Schriften geladen: ${[...new Set(fonts)].join(', ') || 'keine'}`);
  if (cmykReport) cmykReport.forEach(l => console.log(l));
  console.log(over.length ? `ACHTUNG Überlauf auf Seite(n): ${over.join(', ')} – kürzen oder Folgeseite` : 'Kein Überlauf.');
  process.exitCode = over.length ? 2 : 0;
})().catch(e => { console.error(e); process.exit(1); });
