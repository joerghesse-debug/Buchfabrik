#!/usr/bin/env python3
"""Baut SogReels komplett: Landingpage, Kundenbereich, Verkaufszentrale, PDFs, Videovorlagen.
Aufruf: python3 bauen.py            alles
        python3 bauen.py --html     nur die Seiten
Braucht: pip install markdown python-pptx pillow, node mit playwright, ffmpeg, setzer/node_modules (Schriften)."""
import base64, html, json, re, shutil, subprocess, sys
from pathlib import Path
W = Path(__file__).resolve().parent; AUS = W/'ausgabe'; SCHR = W.parent/'setzer/node_modules/@fontsource'
lies = lambda p: (W/p).read_text('utf8'); J = lambda n: json.loads(lies(f'inhalte/{n}.json'))

def kurs(datei):
    module = []
    for z in lies(datei).splitlines():
        z = z.strip()
        if not z: continue
        if z.startswith('@@'):
            k, t = [x.strip() for x in z[2:].split('|', 1)]; module.append(dict(kopf=k.capitalize(), titel=t, ergebnis='', lektionen=[]))
        elif z.startswith('= '): module[-1]['ergebnis'] = z[2:]
        elif z.startswith('## '):
            n, t = [x.strip() for x in z[3:].split('|', 1)]; module[-1]['lektionen'].append(dict(nr=n, titel=t, folien=[]))
        elif z.startswith('ziel:'): module[-1]['lektionen'][-1]['ziel'] = z[5:].strip()
        elif z.startswith('aufgabe:'): module[-1]['lektionen'][-1]['aufgabe'] = z[8:].strip()
        elif z.startswith('# '):
            t, *p = [x.strip() for x in z[2:].split('|')]; module[-1]['lektionen'][-1]['folien'].append(dict(titel=t, punkte=p, text=[]))
        else: module[-1]['lektionen'][-1]['folien'][-1]['text'].append(z)
    for m in module:
        for l in m['lektionen']:
            w = sum(len(t.split()) for f in l['folien'] for t in f['text'] if not t.startswith('['))
            l['minuten'] = max(.5, round(w/125*2)/2); l['minuten'] = int(l['minuten']) if l['minuten'] % 1 == 0 else str(l['minuten']).replace('.', ',')
    return module

def schriften():
    o = ''
    for fam, ordner, gew in [('Manrope','manrope',(700,800)),('Source Sans 3','source-sans-3',(400,600,700)),('Source Serif 4','source-serif-4',(800,))]:
        for g in gew:
            d = base64.b64encode((SCHR/ordner/f'files/{ordner}-latin-{g}-normal.woff2').read_bytes()).decode()
            o += f"@font-face{{font-family:'{fam}';font-weight:{g};font-display:swap;src:url(data:font/woff2;base64,{d}) format('woff2')}}\n"
    return o

A, KURS, EXTRA = J('angebot'), kurs('inhalte/kurs.txt'), kurs('inhalte/extravideos.txt')
assert sum(len(m['lektionen']) for m in KURS) == 22, 'Der Kurs verspricht 22 Videos'
KDOK = [dict(datei='workbook.pdf',titel='Workbook',text='Alle Handgriffe zum Ausfüllen, mit Drehliste und Wochenplan.'),dict(datei='nachrichten-bauanleitung.pdf',titel='Bauanleitung Nachrichten',text='Die vier Vorlagen Schritt für Schritt, zum Danebenlegen.'),dict(datei='probe-reels.pdf',titel='Probe-Reel-Fahrplan',text='Einstiege sauber testen, in zwei Wochen.')]
CSS = dict(FONTS=schriften(), MARKE=lies('src/marke.css'), APP=lies('src/app.css'))

def seite(quelle, ziel, daten=None, **teile):
    s = lies(quelle)
    for k, v in {**CSS, **teile}.items(): s = s.replace(f'/*{k}*/', v)
    if daten is not None: s = s.replace('/*DATEN*/', json.dumps(daten, ensure_ascii=False).replace('<', '\\u003c'))
    ziel.parent.mkdir(parents=True, exist_ok=True); ziel.write_text(s, 'utf8')

def bauen_html():
    oeff = {k: v for k, v in A.items() if not k.startswith('_') and k != 'lektion_videos'}
    seite('src/landing.html', AUS/'landingpage/index.html', dict(angebot=oeff, kurs=[dict(kopf=m['kopf'],titel=m['titel'],ergebnis=m['ergebnis'],lektionen=[l['titel'] for l in m['lektionen']]) for m in KURS]))
    seite('src/plattform.html', AUS/'kundenbereich/index.html', dict(angebot=dict(lektion_videos=A['lektion_videos']), kurs=KURS, vorlagen=J('vorlagen'), beispiel=J('beispiel'), dokumente=KDOK), GEMEINSAM=lies('src/gemeinsam.js'), PLATTFORM=lies('src/plattform.js'))
    seite('src/zentrale.html', AUS/'verkaufszentrale/index.html', dict(angebot=oeff, kurs=KURS, extra=EXTRA, vorlagen=J('vorlagen'), social=J('social'), startliste=J('startliste')), GEMEINSAM=lies('src/gemeinsam.js'), ZENTRALE=lies('src/zentrale.js'))
    (AUS/'landingpage/bilder').mkdir(exist_ok=True)
    for b in (W/'bilder').glob('*.jpg'): shutil.copy(b, AUS/'landingpage/bilder')

DOKCSS = '''@page{size:A4;margin:22mm 18mm 26mm 25mm}body{font-size:12pt;line-height:1.45}h1{font-size:23pt;margin:0 0 4mm}h2{font-size:15pt;color:#B93A1C;margin:6mm 0 2mm;break-after:avoid}h1+h2{margin-top:0}h3{font-size:12.5pt;break-after:avoid;margin:4mm 0 1mm}p,li{max-width:none}p{margin:0 0 3mm}table{border-collapse:collapse;width:100%;margin:2mm 0 5mm}th,td{border-bottom:.3mm solid #b9c4cf;text-align:left;padding:1.7mm 2mm;vertical-align:top}th{border-bottom:.6mm solid #0D1B2A;font-family:Manrope}tr{break-inside:avoid}thead:has(th:empty:first-child + th:empty){display:none}
.tipp{background:#F7F4EE;padding:4mm 5mm;margin:5mm 0;break-inside:avoid}.tipp b{font-family:Manrope;display:block;color:#B93A1C}.tipp p{margin:0}.li{border-bottom:.3mm solid #8795a5;height:9mm}.lb{margin-bottom:6mm}blockquote{margin:3mm 0;padding:4mm 5mm;background:#E6EEF6}blockquote p{margin:0}code{font-size:11pt}.c{list-style:none;margin:0 0 2mm -5mm}.um{break-before:page}ul:has(li:first-child){padding-left:6mm}pre{white-space:pre-wrap;font:inherit;background:#F7F4EE;padding:3mm 4mm;break-inside:avoid}'''
def dokument(md):
    import markdown
    md = re.sub(r':::tipp\n(.*?)\n:::', lambda m: f'<div class="tipp"><b>Jörgs Lotsentipp</b><p>{m[1]}</p></div>', md, flags=re.S)
    md = re.sub(r':::linien (\d+)', lambda m: '\n<div class="lb">'+'<div class="li"></div>'*int(m[1])+'</div>\n', md)
    teile = [markdown.markdown(t, extensions=['tables','sane_lists']) for t in re.split(r'\n===\n', md)]
    teile = [t.replace('<li>☐', '<li class="c">☐') for t in teile]
    return f'<!DOCTYPE html><html lang="de"><meta charset="utf-8"><style>{CSS["FONTS"]}{CSS["MARKE"]}{DOKCSS}</style><body>' + '<div class="um"></div>'.join(teile) + '</body></html>'

def bauen_pdf():
    tmp = AUS/'_tmp'; tmp.mkdir(exist_ok=True); shutil.copytree(W/'bilder', tmp/'bilder', dirs_exist_ok=True)
    d = {p.stem: p.read_text('utf8') for p in (W/'inhalte/dokumente').glob('*.md')}
    d['angebotsbeschreibung'] = d['angebotsbeschreibung'].replace('[[KURS]]', '\n\n'.join(f"## {m['kopf']}: {m['titel']}\n{m['ergebnis']}\n\n" + '\n'.join(f"- {l['nr']} {l['titel']}" for l in m['lektionen']) for m in KURS))
    d['nachrichten-bauanleitung'] = '# Vier Nachrichten-Vorlagen\n## Bauanleitung für ManyChat\n\nDie Knöpfe in ManyChat können anders heißen, weil der Anbieter seine Oberfläche ändert. Der Ablauf bleibt gleich. Texte mit deinem Wort und deinen Links findest du auf der Plattform unter „Nachrichten“.\n\n' + '\n===\n'.join(f"# {v['titel']}\n**Wann:** {v['wann']}\n\n" + '\n'.join(f'{i}. {s}' for i, s in enumerate(v['schritte'], 1)) + '\n\n' + '\n\n'.join(f'### {t}\n\n<pre>{html.escape(x)}</pre>' for t, x in v['texte']) + '\n' for v in J('vorlagen'))
    d['sprechertexte'] = '# Alle Sprechertexte\n\n' + '\n===\n'.join(f"# {l['nr']} {l['titel']}\n**Ziel:** {l['ziel']}\n\n**Sprechzeit:** etwa {l['minuten']} Minuten\n\n" + '\n\n'.join(f"## Folie: {f['titel']}\n\n" + '\n\n'.join(f['text']) for f in l['folien']) + '\n' for m in KURS+EXTRA for l in m['lektionen'])
    ziel = dict(workbook='kundenbereich/dokumente', **{'nachrichten-bauanleitung':'kundenbereich/dokumente','probe-reels':'kundenbereich/dokumente','leck-check':'verkauf','angebotsbeschreibung':'verkauf','verkaufsstrategie':'verkauf','startanleitung':'verkauf','sprechertexte':'sprechertexte'})
    auftrag = []
    for n, md in d.items():
        (tmp/f'{n}.html').write_text(dokument(md), 'utf8'); (AUS/ziel[n]).mkdir(parents=True, exist_ok=True); auftrag.append([str(tmp/f'{n}.html'), str(AUS/ziel[n]/f'{n}.pdf'), True])
    b = f"{A['preis_netto']*(1+A['mwst']/100):.2f} €".replace('.', ','); start = f"Schreib {A['wort']} unter einen meiner Beiträge auf Instagram oder schick mir eine E-Mail an {A['mail']}." 
    f = lies('src/flyer.html')
    for k, v in CSS.items(): f = f.replace(f'/*{k}*/', v)
    for k, v in dict(NETTO=A['preis_netto'], BRUTTO=b, MWST=A['mwst'], SPAETER=A['preis_spaeter_netto'], MAIL=A['mail'], WEB=A['website'], START=start).items(): f = f.replace('{{'+k+'}}', str(v))
    (tmp/'angebotsflyer.html').write_text(f, 'utf8'); auftrag.append([str(tmp/'angebotsflyer.html'), str(AUS/'verkauf/angebotsflyer.pdf'), False])
    subprocess.run(['node', str(W/'pdf.js'), json.dumps(auftrag), f"{A['mail']}"], check=True); shutil.rmtree(tmp)

def slug(t):
    for a, b in zip('äöüß', ('ae','oe','ue','ss')): t = t.lower().replace(a, b)
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')
def bauen_folien():
    from pptx import Presentation; from pptx.util import Cm, Pt; from pptx.dml.color import RGBColor; from pptx.enum.shapes import MSO_SHAPE
    F = lambda h: RGBColor.from_string(h)
    for o in ('videovorlagen', 'sprechertexte'): (AUS/o).mkdir(parents=True, exist_ok=True)
    for m in KURS+EXTRA:
        for l in m['lektionen']:
            name = f"{l['nr'].replace('.','-')}-{slug(l['titel'])}"
            hoch = l['nr'].startswith('V.') and l['nr'] != 'V.1'
            zeilen = [f"{l['nr']} {l['titel']}", f"Ziel: {l['ziel']}", f"Sprechzeit: etwa {l['minuten']} Minuten", '']
            for f in l['folien']: zeilen += [f"[FOLIE: {f['titel']}]", '', *sum(([t, ''] for t in f['text']), [])]
            (AUS/'sprechertexte'/f'{name}.txt').write_text('\n'.join(zeilen), 'utf8')
            p = Presentation(); p.slide_width, p.slide_height = (Cm(19.05), Cm(33.867)) if hoch else (Cm(33.867), Cm(19.05)); Bp, Hp = p.slide_width, p.slide_height
            def kasten(s, x, y, b, h, t, g, farbe, fett=False, font='Manrope'):
                tf = s.shapes.add_textbox(x, y, b, h).text_frame; tf.word_wrap = True
                for i, z in enumerate(t):
                    a = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); a.space_after = Pt(12); r = a.add_run(); r.text = z; r.font.size = Pt(g); r.font.bold = fett; r.font.name = font; r.font.color.rgb = F(farbe)
            def flaeche(s, x, y, b, h, farbe):
                r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y, b, h); r.fill.solid(); r.fill.fore_color.rgb = F(farbe); r.line.fill.background(); return r
            for i, f in enumerate(l['folien']):
                s = p.slides.add_slide(p.slide_layouts[6]); s.background.fill.solid(); erste = i == 0; s.background.fill.fore_color.rgb = F('0D1B2A' if erste else 'FFFFFF'); hell, text = ('FFFFFF','E6EEF6') if erste else ('0D1B2A','0D1B2A')
                if hoch:
                    kasten(s, Cm(1.6), Cm(3), Cm(15.8), Cm(7), [f['titel']], 40, hell, True); flaeche(s, Cm(1.8), Cm(2.4), Cm(3), Cm(.3), 'FF6B4A')
                    kasten(s, Cm(1.6), Cm(29), Cm(15.8), Cm(2), ['Unten und in der Mitte frei lassen: hier bist du zu sehen'], 13, text, font='Source Sans 3')
                else:
                    kam = flaeche(s, Cm(22.6), 0, Bp-Cm(22.6), Hp, 'E6EEF6' if not erste else '1B3047'); kam.name = 'Kamerafeld'
                    kasten(s, Cm(23.4), Cm(8.8), Cm(9.6), Cm(2), ['Kamerabild hier darüberlegen'], 14, '4C5B6B' if not erste else 'E6EEF6', font='Source Sans 3')
                    flaeche(s, Cm(1.8), Cm(2.2), Cm(3), Cm(.3), 'FF6B4A'); kasten(s, Cm(1.6), Cm(2.9), Cm(20), Cm(4.6), [f['titel']], 38 if len(f['titel']) < 44 else 32, hell, True)
                    kasten(s, Cm(1.6), Cm(7.8), Cm(20), Cm(8.5), f['punkte'], 24, text, font='Source Sans 3')
                    flaeche(s, Cm(1.8), Cm(17), Cm(19.6), Cm(.06), 'C89A27'); kasten(s, Cm(1.6), Cm(17.2), Cm(20), Cm(1.2), [f"SogReels · {l['nr']} {l['titel']} · Jörg Hesse"], 12, text, font='Source Sans 3')
                s.notes_slide.notes_text_frame.text = '\n\n'.join(f['text'])
            p.save(AUS/'videovorlagen'/f'{name}.pptx')
    subprocess.run(['node', str(W/'spann.js'), str(AUS/'videovorlagen')], check=True)

if __name__ == '__main__':
    AUS.mkdir(exist_ok=True); bauen_html()
    if '--html' not in sys.argv: bauen_pdf(); bauen_folien()
    print('gebaut:', AUS)
