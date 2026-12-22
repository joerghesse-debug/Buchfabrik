# SogReels

Verkaufsfertiges Produktpaket im Corporate Design des 8×8-ResonanzSystems: Videokurs (22 Lektionen) mit zwei KI-Werkzeugen.

| Ordner in `ausgabe/` | Inhalt |
|---|---|
| `landingpage/` | Verkaufsseite, stellt nach `einfuehrung_bis` selbst auf den späteren Preis um |
| `kundenbereich/` | Plattform für Käufer: Kurs, Sogwerk, Bildwerk, Nachrichten, Logbuch, drei PDFs. **Kein eigener Passwortschutz**, gehört in einen geschützten Bereich |
| `verkaufszentrale/` | nur für Jörg: Startliste, Teleprompter, Beitragsplan, E-Mails, Einwände, Rechner |
| `verkauf/` | Startanleitung, Angebotsbeschreibung, Flyer, Verkaufsstrategie, Leck-Check (Gratis-Impuls) |
| `videovorlagen/` | 28 PowerPoint-Dateien mit Kamerafeld und Notizen, Vorspann, Abspann |
| `sprechertexte/` | 28 Textdateien und alle zusammen als PDF |

**Ändern:** Texte in `inhalte/`, Aussehen und Werkzeuge in `src/`. Links, Preise, Frist, Videos und Kundenstimmen in `inhalte/angebot.json`. `ausgabe/` nie von Hand ändern.

**Bauen:** `pip install markdown python-pptx`, dann `python3 bauen.py` (nur Seiten: `--html`).

**Prüfen:** `node tests/plattform.test.js` und `node tests/verkauf.test.js`, Ende jeweils `errors []`.
