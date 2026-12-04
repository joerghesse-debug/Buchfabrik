#!/usr/bin/env node
/* Buchfabrik Setzer: Kapitel → druckfertige PDF
   Aufruf:
     node setzen.js --stand stand.json --kapitel ../beispiele/kapitel-1-1.json --out kapitel.pdf
       [--format a5]        Endformat überschreiben (a4, a5, s1352, s1219, s1522, s1724, a6)
       [--vorschau ordner]  zusätzlich PNG je Seite (Korrektur am Bildschirm)
       [--beschnitt-zeigen] Beschnittzone und Schnittkante einzeichnen (nur Korrekturabzug!)
   stand.json  = Studio-Stand (Mandant, Marke, Gestaltung) aus der Datenbank
   kapitel.json = {kapitelNr, kapitelTitel, modul, buch, ersteSeite, seiten:[Text je Seite]}
   Ergebnis: PDF mit Seitengröße Endformat + 3 mm Beschnitt rundum, Schriften eingebettet. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const Satz = require('../satz/satz.js');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const ROOT = path.join(__dirname, '..');
const stand = JSON.parse(fs.readFileSync(arg('stand', path.join(ROOT, 'beispiele/stand-beispiel.json')), 'utf8'));
const kap = JSON.parse(fs.readFileSync(arg('kapitel', path.join(ROOT, 'beispiele/kapitel-1-1.json')), 'utf8'));
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/gestaltung.json'), 'utf8'));
const out = arg('out', 'kapitel.pdf');
if (arg('format')) stand.layout = { ...(stand.layout || {}), format: arg('format') };
const F = Satz.format(stand);

// Schriften lokal einbetten (keine Abhängigkeit vom Internet beim Setzen)
const fdir = n => path.join(__dirname, 'node_modules/@fontsource', n, 'files');
const face = (fam, pkg, file, w, st = 'normal') => {
  const p = path.join(fdir(pkg), file);
  return fs.existsSync(p) ? `@font-face{font-family:"${fam}";font-weight:${w};font-style:${st};src:url("data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}") format("woff2")}` : '';
};
const FONTS = [
  ['Manrope', 'manrope', [600, 700, 800]],
  ['Source Sans 3', 'source-sans-3', [400, 600, 700]],
  ['Caveat', 'caveat', [600]]
].flatMap(([fam, pkg, ws]) => ws.flatMap(w => [
  face(fam, pkg, `${pkg}-latin-${w}-normal.woff2`, w),
  face(fam, pkg, `${pkg}-latin-ext-${w}-normal.woff2`, w),
  pkg === 'source-sans-3' ? face(fam, pkg, `${pkg}-latin-${w}-italic.woff2`, w, 'italic') : ''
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
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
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
  console.log(over.length ? `ACHTUNG Überlauf auf Seite(n): ${over.join(', ')} – kürzen oder Folgeseite` : 'Kein Überlauf.');
  process.exitCode = over.length ? 2 : 0;
})().catch(e => { console.error(e); process.exit(1); });
