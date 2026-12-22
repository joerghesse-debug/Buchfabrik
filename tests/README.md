# Browsertests

Die Tests öffnen das Studio in Chromium und bilden `window.claude` nach (Speicher, KI, Downloads). Echte KI-Antworten prüfen sie nicht.

    cd setzer && npm install   # einmalig, bringt Playwright mit
    node ../tests/cockpit.test.js
    node ../tests/bereinigen.test.js
    node ../tests/agententeam.test.js
    node ../tests/ansprache.test.js      # Modul Ansprache (VAKOG, DISG, BASF-WEG, NLP, Formeln)
    node ../tests/markenwerkstatt.test.js # Markenwerkstatt (Richtungen, Logos, Übernehmen)
    node ../tests/kommunikation.test.js  # Markenkommunikation, Produktkommunikation, 4 DISG-Fassungen
    node ../tests/medien.test.js         # Kostenlose Impulse, Präsentationsformate, Roll-Up, Seminar-Ableitungen
    node ../tests/markt.test.js          # Vorlagen, Stufe 7 Markt, Kundenfeedback (LIBS für den QR-Code)
    node ../tests/boards.test.js         # Boards, eigene Formate und Boxen (PDF-Teil mit LIBS=…)
    node ../tests/stile.test.js          # 15 Stilvorlagen × 3 Bucharten, Überlauf, Anpassen, Gestaltung je Produkt (SHOTS=ordner FONTS=echt für Bilder)
    node ../tests/produktarten.test.js   # eigene Produktarten anlegen, nutzen, nach Neustart wiederfinden, löschen

Erwartung: Am Ende steht `errors []` (bzw. `errs: []`).

`manuskript.test.js` braucht die Lese-Bibliotheken lokal (statt cdnjs):

    npm i --prefix /tmp/libs mammoth@1.6.0 pdfjs-dist@3.11.174
    LIBS=/tmp/libs/node_modules node manuskript.test.js

## SogReels (eigener Ordner `sogreels/tests/`, läuft nicht in `tools/pruefen.sh`)
- `plattform.test.js`: KI-Antworten einlesen, Prüffragen, Karussell- und Reel-Export, Logbuch, Sicherung, 390 px
- `verkauf.test.js`: Preis und Frist der Landingpage, Vorschau-Hinweis, Teleprompter, Beitragsplan, Rechner
