# Setzer

Macht aus einem Kapitel des ResonanzDesigners eine druckfertige PDF.

- Endformat plus **3 mm Beschnitt** rundum (z. B. A5: 154 × 216 mm Seitengröße)
- Satzspiegel mit breiterem Bundsteg innen; rechte Seiten = ungerade Seitenzahlen
- Schriften (Manrope, Source Sans 3, Caveat) werden **eingebettet**
- Prüft jede Seite auf Überlauf (Markenregel: kürzen statt Schrift verkleinern)

Der Seitenrenderer `../satz/satz.js` ist derselbe wie in der Studio-Vorschau.
Nach Änderungen daran `python3 tools/einbetten.py` ausführen, damit das Studio ihn übernimmt.

## Aufruf

```bash
cd setzer && npm install
node setzen.js --stand ../beispiele/stand-beispiel.json \
               --kapitel ../beispiele/kapitel-1-1.json \
               --format a5 --out kapitel-1-1.pdf --vorschau vorschau/
```

Formate: a4, a5, a6, s1352 (13,5 × 21,5), s1219 (12,5 × 19), s1522 (15,5 × 22), s1724 (17 × 24).

Noch offen: echte Bilder statt Platzhalter, Titelei/Inhaltsverzeichnis, ganzes Buch in einem Lauf,
PDF/X-Prüfung und CMYK-Umwandlung (macht bisher die Druckerei bzw. KDP/BoD beim Upload).

## Druck-PDF in CMYK

    node setzen.js --stand stand.json --kapitel kapitel.json --format a5 --cmyk [--icc PSOuncoated_v3_FOGRA52.icc] --out kapitel-cmyk.pdf

- Die Markenfarben werden **exakt** mit den CMYK-Werten aus dem Brand-Kit gesetzt (Studio → Marke → Druckfarben).
- Farben ohne festgelegten CMYK-Wert, Grautöne und Bilder rechnet Ghostscript über ein ICC-Profil um. Ohne `--icc` nimmt er ein allgemeines Profil. Das ergibt nur Richtwerte. Die ECI-Profile (PSO Coated v3, PSO Uncoated v3) gibt es kostenlos bei eci.org oder von der Druckerei.
- Jede Seite bekommt eine TrimBox (Endformat) und eine BleedBox (3 mm Beschnitt).
- Der Bericht zeigt je Markenfarbe den Farbauftrag und warnt, wenn er über der Grenze des Druckprofils liegt.
- Voraussetzung: `apt-get install qpdf ghostscript`. Eine PDF/X-Datei entsteht noch nicht; das Ausgabeprofil ist nicht eingebettet.
