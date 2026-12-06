#!/usr/bin/env python3
"""Baut app/studio.html: fügt die Quelltexte aus app/src/*.js (in Namensreihenfolge) als App-Skript ein
und bettet den gemeinsamen Setzer (satz/satz.js) und das Beispielkapitel ins Studio ein.
Nach jeder Änderung an satz/satz.js oder beispiele/kapitel-1-1.json ausführen:
    python3 tools/einbetten.py
"""
import json, re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
studio = R / 'app/studio.html'
s = studio.read_text()
satz = (R / 'satz/satz.js').read_text().replace('</script', '<\\/script')
bsp = json.dumps(json.loads((R / 'beispiele/kapitel-1-1.json').read_text()), ensure_ascii=False).replace('<', '\\u003c')
def put(tag, body):
    global s
    pat = re.compile(r'(<script[^>]*id="%s"[^>]*>).*?(</script>)' % tag, re.S)
    assert pat.search(s), tag
    s = pat.sub(lambda m: m.group(1) + body + m.group(2), s, count=1)
put('satzjs', '\n' + satz + '\n')
put('bsp', bsp)
ag = json.dumps(json.loads((R / 'config/agenten.json').read_text()), ensure_ascii=False).replace('<', '\\u003c')
put('acfg', ag)
mc = json.dumps(json.loads((R / 'config/mastercheck.json').read_text()), ensure_ascii=False).replace('<', '\\u003c')
put('mcfg', mc)
gc = json.dumps(json.loads((R / 'config/gestaltung.json').read_text()), ensure_ascii=False).replace('<', '\\u003c')
put('gcfg', gc)
src = sorted((R / 'app/src').glob('*.js'))
app = ''.join('/* === %s === */\n' % f.name + f.read_text() for f in src)
assert '</script' not in app, 'Quelltext enthält </script'
put('app', '\n' + app)
studio.write_text(s)
print('App aus', len(src), 'Dateien;', 'eingebettet:', len(satz), 'Zeichen Setzer,', len(bsp), 'Zeichen Beispiel')
