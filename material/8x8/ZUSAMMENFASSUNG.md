# Was die Buchfabrik aus der Übergabe „Content-System und Workbook-Standard“ übernimmt

Quelle: `Uebergabe_Content_und_Workbook_Standard.pdf` (Projektübergabe vom 03.12.2026, aus einem ChatGPT-Verlauf). Hier steht, was davon in die Software einfließt.

## 1. Die Grundidee heißt „Content-Maschine“
Aus einem Thema entstehen mehrere aufeinander abgestimmte Formate: Flipchart, Comic, emotionales Bild, Affirmationskarte, Tagesimpuls, Kalender, Social-Media-Text, Workbook-Blätter. Genau das ist der Kern der Buchfabrik: **eine Wissensbasis, viele Produkte.**

## 2. Das 8×8-ResonanzSystem (Beispiel-Mandant Jörg Hesse)
- 8 Module (Resonanz-Elemente): 01 Anker, 02 Kompass, 03 Sextant, 04 Segel, 05 Fernrohr, 06 Schatzplan, 07 Leuchtturm, 08 Hafen.
- Ein Impulsbuch nach 8×8: **8 Kapitel × 8 Seiten = 64 Seiten.**
- Themen werden einem Modul fachlich zugeordnet (z. B. Preisfindung → 03 Sextant), nicht automatisch.

**Annahme, noch zu bestätigen:** Pro Modul ein Impulsbuch (also 8 Impulsbücher) plus je ein Workbook.

## 3. Markenpaket (Brand-Kit des Mandanten)
- Farben: Dunkelblau #0D1B2A (Text, Orientierung), Gold #C89A27 (Akzent), Koralle #FF6B4A (Struktur, Zwischenüberschriften), Hellblau #E6EEF6, Elfenbein #F7F4EE.
- Website www.joerghesse.de, Kontakt im Fuß, Logo Variante 2 links, 8×8-Logo rechts.
- Wiederkehrendes Signaturelement: **„Jörgs Lotsentipp“** mit Originalfoto.
- Identitätsregel: Porträts immer vom Originalfoto aus erzeugen, nie aus einer bereits generierten Version.

→ In der Software heißt das: Jeder Mandant hat ein **Brand-Kit** (Farben, Schriften, Logos, Fotos, Signaturelemente, Regeln). Alle Gestaltungsagenten müssen sich daran halten.

## 4. Die sechs Blattarten (Workbook-Standard)
1. Einstiegsimpuls: Bedeutung erkennen
2. Wissensimpuls: Verstehen
3. Praxisimpuls: Anwenden
4. Übungsblatt: Trainieren
5. Arbeitsblatt: eigene Ergebnisse erarbeiten
6. KI-Impuls: mit einem Prompt arbeiten

Details stehen in `config/blattarten.json`. Sie sind zugleich die ersten echten **Kapitel- und Seitenmuster** der Buchfabrik.

## 5. Qualitätsregeln → Prüfagenten
- Keine erfundenen Studien, Zitate, Marktpreise oder Downloadziele → **Faktenprüfer**
- Forschung, Expertenmodell und Praxisempfehlung klar trennen; Korrelation ist keine Kausalität → **Faktenprüfer / Inhaltslektor**
- Text nicht verkleinern, um eine Seite vollzupacken; lieber kürzen oder eine Folgeseite anlegen → **Setzer**
- QR-Codes nur mit echtem Ziel → **Herstellung**
- Freigegebene Vorlage ist verbindlich, keine eigenmächtige Neugestaltung → **Art Director**
- Vor Ausgabe prüfen: Titel, Abstände, Logos, Website, Seitenzahlen, Rechtschreibung, Formeln → **Endkontrolle**

## 6. DISG-Steuerung
Pro Thema einen DISG-Typ wählen oder vier zielgruppengerechte Varianten erzeugen. Die Zuordnung zu Medien (Gelb/Grün → Comic, Blau/Rot → Flipchart) ist ausdrücklich nur eine Arbeitshypothese. → Wird ein **optionaler Filter** im Zielgruppen-Schritt.

## 7. Workbook-Rahmen (Rahmenseiten)
Deckblatt, Vorwort mit Foto, Inhaltsverzeichnis, Arbeitsanweisung, Kapitelstart mit Affirmation, Widmung, Autorenprofil, Empfehlungen weiterer Titel, Impressum, Rückseite. → Wird als **Rahmenseiten-Baukasten** pro Produkttyp hinterlegt.

## Offen laut Übergabe
Exakte Layoutmaße und Flipchart-Schriftdatei, editierbare Produktionsvorlage, dynamischer QR-Dienst, Flipchart-Datenbank.
