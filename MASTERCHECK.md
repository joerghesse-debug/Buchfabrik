# Master-Check des ResonanzDesigners

Der Master-Check wird nach mehreren Arbeitsschritten fortgeschrieben. Die Daten stehen in `config/mastercheck.json`, und das Studio zeigt sie unter **Master-Check** als Ampel an.

**Regeln:** Skala 1 bis 10. Rot bis 4, Gelb 5 bis 7, Grün ab 8. Jede Note braucht einen Beleg: getestet, im Konto erprobt oder offen. Was nicht getestet ist, bekommt keine gute Note. Zu jeder Dimension steht konkret, was für Gelb und für Grün erfüllt sein muss.

## Runde 1 (04.12.2026): Schnitt 5,4

| Dimension | Note | Ampel |
|---|---|---|
| Technische Qualität | 6 | Gelb |
| Inhaltliche Qualität | 4 | Rot |
| KI-Funktionalität | 6 | Gelb |
| Prozess-Vollständigkeit | 7 | Gelb |
| Bedienbarkeit (iPhone) | 5 | Gelb |
| Gestaltung & Marke | 6 | Gelb |
| Vertrieb & Vermarktung | 5 | Gelb |
| Produktreife & Mandantenfähigkeit | 4 | Rot |

Befunde, Anforderungen und nächste Schritte je Dimension stehen in `config/mastercheck.json`.

## Fachprüfung des Ablaufs (Runde 1)

### Aus Sicht eines Buchverlags
- **Umgesetzt:** Für jedes Produkt gibt es Stationen wie im Verlag: Markt & Titel, Inhalt, Lektorat (Inhalt, Stil, Korrektorat, Fakten, Recht), Cover & Umschlag, Veröffentlichung (ISBN-Weg, Metadaten, Impressum, Pflichtexemplar, Checkliste) und Vermarktung. Jede Station hat eine Freigabe.
- **Offen:** Kalkulation je Produkt (Druckkosten, Marge, Honorar). Programmplanung mit Erscheinungsterminen über alle Produkte. Umschlag-PDF mit Rückenbreite. Lektoratsbefunde gehen noch nicht direkt in den Text.

### Aus Sicht eines Markenentwicklers
- **Umgesetzt:** Neuer Agent Markenentwickler. Das Brand-Kit steuert alle Vorschauen. Abgeleitete Produkte sind mit ihrer Quelle verknüpft, damit die Sprache einheitlich bleibt.
- **Offen:** Reihenoptik und Namenslogik für die 8 Impulsbücher. Markenarchitektur (Dachmarke, Reihen, Produkte). Das Stilprofil des Mandanten ist leer.

### Aus Sicht eines Vertriebsprofis
- **Umgesetzt:** Vermarktungsplan je Produkt mit Launch-Wochen. Ableitungen wie Flyer, Poster, Folien, Tagesimpulse, Webinar, Kurs und Seminar. Webinar mit Angebot und Abschluss. CSV-Plan für die WhatsApp-Serie.
- **Offen:** Handlungsaufruf mit QR oder Link in jedem Produkt. Die Produkttreppe muss im eigenen Angebot enden. Kennzahlen je Launch. Keine Anbindung an Shop, Newsletter oder CRM.

## Verlauf
| Runde | Datum | Schnitt | Änderung |
|---|---|---|---|
| 1 | 04.12.2026 | 5,4 | Produkt-Cockpit, 19 Produktarten, Duplikat-Bereinigung, Master-Check eingeführt |
| 4 | 05.12.2026 | 5,5 | Speichergrenze behoben, schnellerer Start, sauberes Löschen |
| 5 | 05.12.2026 | 5,8 | Ideenwerkstatt zuerst, Fassungen, Sicherung, Übersicht, Quelltext aufgeteilt |

## Runde 2 (04.12.2026): Schnitt 5,4, unverändert

Neu ist die Station **Vorlage** im Cockpit. Sie übernimmt vorhandene Manuskripte (.docx, .pdf, .txt, .md oder eingefügten Text), gliedert sie in Abschnitte, ordnet sie Kapiteln zu (KI-Vorschlag oder von Hand) und liefert eine Manuskript-Analyse mit Stärken, KI-Spuren, Belegbedarf, Lücken und Arbeitsplan. Kapitel-Architekt und Texter arbeiten dann auf dem zugeordneten Text auf.

Die Noten bleiben gleich: Die Funktion ist nur mit nachgebildeter KI getestet. Ob Word- und PDF-Lesen in der iPhone-App lädt, ist offen.

## Runde 3 (04.12.2026): Schnitt 5,4, unverändert

Neu sind die Druckfarben im Brand-Kit: CMYK-Werte, Sonderfarben (Pantone/HKS) und ein Druckprofil. Das Studio prüft den Farbauftrag und warnt bei Text aus vier Farben. Der Setzer erzeugt mit `--cmyk` eine CMYK-PDF mit den exakt festgelegten Werten sowie TrimBox und BleedBox. Geprüft ist das mit Ghostscript und qpdf: keine RGB-Farben mehr, Werte übernommen. Gestaltung bleibt bei 6, bis echte CMYK-Werte eingetragen sind und eine Druckerei einen Andruck bestätigt hat.

## Runde 4 (05.12.2026): Schnitt 5,5 (Technik 6 → 7)

Ergebnisse der Code-Durchsicht:
- **Kritischer Fehler behoben:** Bisher lag alles in einem einzigen Dokument mit 256 KB Grenze. Bei vielen Büchern mit Exposés wäre das Speichern ganz ausgefallen. Große Teile liegen jetzt in eigenen Dokumenten: Exposés und Kapitelziele (`xp-<Produkt>`), Konzept und Sketche (`pk-<Projekt>`). Alte Daten ziehen automatisch um. Schlägt das Laden eines Teils fehl, bleibt er im Stand, damit nichts überschrieben wird.
- **Schnellerer Start:** Das Studio lädt nicht mehr alle Dokumente, sondern nur Stand, Agenten-Training, Wissensbasen und ausgelagerte Teile, und zwar parallel.
- **Löschen:** Produkte mit Inhalt fragen vorher nach. Texte, Cockpit-Entwürfe und Manuskripte werden mitgelöscht, auch beim Entfernen von Duplikaten.
- **Manuskripte** laden ihre Teile parallel.
- Neuer Test `tests/speicher.test.js`.

## Nachtrag zu Runde 10 (06.12.2026)

- **Markenkommunikation** einmal festlegen, je Produkt übernehmen oder individuell anpassen; **4 DISG-Fassungen** eines Produkts per Knopf. Noten unverändert.

## Runde 10 (06.12.2026): Schnitt 6,5

- **Kostenlose Impulse** als PDF (Name frei wählbar, acht Arten, A4-Vorschau mit QR-Code zum nächsten Schritt).
- **Präsentationsformate:** Beamer, Zoom mit Kamerafeld, Video-Aufnahme, Flipchart-Look, Selbstlesen. Dazu Roll-Up, Seminarskript für Teilnehmer, Trainerleitfaden im Seminar und Ableitungen aus Seminar, Webinar und Kurs.
- Noten: Vertrieb & Vermarktung 6 → 7. Offen: echte PDFs vom iPhone drucken; Folien als PowerPoint gibt es noch nicht (nur HTML im Vollbild).

## Runde 9 (06.12.2026): Schnitt 6,4

- **Produktvorlagen:** neun vorbereitete Produkte (Impulsbuch, Experten- und Gemeinschaftsbuch 8×8, Workbook, Promptbook, Leistungsbild, Landkarte, Kalender, Kartenset); beim Anlegen Name, Ziel und Merkmale; Steckbrief im Cockpit; eigene Vorlagen.
- **Stufe 7 Markt:** Veröffentlichung und Vermarktung als eigene Stufe; Kundenfeedback mit QR-Code, Karte, Papierbogen, Einlesen und grafischer Auswertung; Agent Kundenstimme; Wirkung aller Produkte.
- **Abgleich mit dem Konzept:** alle 20 Schritte sind abgebildet, dazu Schritt 21–22 Wirkung. Offen siehe KONZEPT.md.
- Noten: Prozess 7 → 8, Vertrieb & Vermarktung 5 → 6. Offen: echtes Formular mit echten Kunden durchspielen.

## Runde 8 (06.12.2026): Schnitt 6,1

- **Markenwerkstatt** unter ⚙ Marke: Wahl zwischen vorhandenem Markenkit und neuer Entwicklung. Briefing → drei Richtungen (Farben, Schriften, Bildsprache, Claim) → Logo-Entwürfe als SVG → Übernehmen ins Markenkit samt Boards „Logo-Entwürfe“ und „Markenkit“.
- **Setzer** bettet jetzt auch die gewählten Markenschriften ein (32 weitere Schriften installiert).
- Noten: Gestaltung & Marke 7 → 8. Offen: Logo-Qualität mit der echten KI prüfen; Logos bleiben Skizzen für einen Designer.

## Runde 7 (06.12.2026): Schnitt 6,0

- **Neuer Name:** ResonanzDesigner, Teil der Resonanz-Familie.
- **⚙ Ansprache** als vierter Einrichtungsschritt: VAKOG, DISG (ausgewogen, Typ zuerst je Kapitel, DISG-Kasten), BASF-WEG, NLP-Sprachmuster, Textformeln je Einsatzbereich, eigene Formeln/Muster/Modelle, Fernrohr-Erkenntnisse. Ansprache-Coach mit Vorschlag, Wirkungscheck und Umschreiben.
- Noten: KI-Steuerung 6 → 7. Inhalt bleibt 4: Ob die Ansprache in echten Texten natürlich wirkt, muss sich an fertigen Kapiteln zeigen.

## Runde 6 (06.12.2026): Schnitt 5,9

- **Produktbibliothek erweiterbar:** eigene Produktarten mit Erstellungsart, Agent, Aufbau und Briefing-Fragen; die Programmleitung füllt sie aus einem Satz aus.
- **Gestaltungsboards** unter ⚙ Marke: Originaldateien je Zweck, Auslesen durch den Art Director (Bild-KI), A4-Übersicht, Standard-Boards in der Gestaltung, Board-Auswahl je Cockpit-Station.
- **Eigene Formate** (A3–A0, Spielkarten, Postkarte, DIN lang, beliebig) in Gestaltung, Produkten und Setzer; **eigene Boxen** mit Kürzel.
- Noten: Gestaltung & Marke 6 → 7. Offen: echte Boards mit der Bild-KI prüfen, Bildmontage im Studio, druckfertiges Cover-PDF.

## Runde 5 (05.12.2026): Schnitt 5,8

- **Ablauf neu geordnet:** Einrichtung (Mandant, Marke, Gestaltung) steht getrennt mit Zahnrad. Danach folgen 1 Idee → 2 Konzept → 3 Produkte → 4 Cockpit → 5 Kapitel → 6 Satz.
- **Ideenwerkstatt:** Kern & Zielgruppe, Vorher–Nachher (Schmerzpunkt → Wunschziel, Leistungsbild, Versprechen), Sammeln (Gedanken, Quellen, Dokumente), Recherche (Wissenschaft, Praxis, Mitbewerber, Markt, Experten), Ideenpapier mit Freigabe und Reifegrad. Alle Agenten bekommen die Idee als Kontext.
- **Fassungen** für Kapiteltexte, **Datensicherung** (Export/Import), **Idee/Projekt löschen**, **Übersicht** aller Produkte und Stationen.
- **Quelltext** in 15 Bausteinen (`app/src`), dazu `tools/pruefen.sh` (bauen und 7 Tests).
- Noten: Bedienbarkeit 5 → 6, Reife 4 → 5. Inhalt bleibt 4, bis echte Ergebnisse geprüft sind.
