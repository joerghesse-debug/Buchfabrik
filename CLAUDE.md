# ResonanzDesigner (Repo „Buchfabrik“)

Mandantenfähiges KI-Studio, das aus einer Wissensbasis Bücher und weitere Produkte macht. Läuft als claude.ai-Artifact
https://claude.ai/artifact/CrejCEbq3zQUwNVFKNhYLR, gebaut aus `app/studio.html`. Fachlicher Aufbau: `KONZEPT.md`.

## Bauen und prüfen
- Einmal je Sitzung, falls `.testlibs/` fehlt: `tools/testlibs.sh` (mammoth, pdfjs-dist, qrcode-generator für die Tests).
- Bauen und alle Tests: `tools/pruefen.sh`. Erwartung: jede Zeile `ok:`. Nimmt `.testlibs/node_modules` automatisch als `LIBS`.
- Einzelner Test: `python3 tools/einbetten.py && LIBS=$PWD/.testlibs/node_modules node tests/markt.test.js` (Ende: `errors []`).
- Vor „fertig“: `tools/pruefen.sh` laufen lassen und die Ausgabe zeigen. Bei sichtbaren Änderungen zusätzlich einen
  Screenshot in Handybreite (390 px) mit Playwright ansehen.

## Wo was liegt (nicht offensichtlich)
- Der App-Code steht in `app/src/*.js` (in Namensreihenfolge zusammengefügt). `tools/einbetten.py` schreibt ihn,
  `satz/satz.js` und `config/*.json` in `app/studio.html`. Die Skript-Blöcke in `studio.html` nie von Hand ändern,
  sie werden überschrieben. Das CSS dagegen steht nur im `<style>` von `studio.html` und wird dort bearbeitet.
- Der App-Code läuft in einem Block-Scope. Tests greifen über `window.__store`, `__q` und das DOM zu.
- `satz/satz.js` ist derselbe Seitenrenderer wie im Druck-Setzer `setzer/setzen.js` (`cd setzer && npm install`).
- Speicher: Artifact-Datenbank unter `data/users/<id>`, Seitendokumente je Produkt (z. B. `fb-<pid>` für Feedback).
- Schritte: `STEPS`/`ORD` in `00-grundlagen.js`; Index 9 = Markenkommunikation, Index 10 = Markt (Stufe 7).
- Master-Check: `config/mastercheck.json` (Daten, wird ins Studio gebettet) und `MASTERCHECK.md` (Runden, Begründung).

## Regeln für Inhalt und Oberfläche
- Oberfläche, Texte, Commits und Antworten auf Deutsch.
- Jede Einstellung bekommt eine „?“-Hilfe (`HELP`-Schlüssel), die erklärt, warum man so entscheidet.
- Texte dürfen nicht nach KI klingen: keine Floskeln, keine Gedankenstrich-Ketten, keine Dreierlisten aus Gewohnheit.
- Bedienung zuerst für das iPhone: große Tippflächen, nichts, was nur mit Maus oder Hover geht.
- Kunden haben keinen Zugang zum Studio. Was Kunden ausfüllen, läuft über externe Formulare plus CSV-Import.
- Neue Funktion = neuer oder erweiterter Test in `tests/`, Eintrag in `tests/README.md`, kurzer Abschnitt in `KONZEPT.md`.

## Veröffentlichen
Ablauf steht im Skill `/veroeffentlichen`. Immer aus `app/studio.html` veröffentlichen, damit der Link gleich bleibt.
