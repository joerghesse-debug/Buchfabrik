# ResonanzDesigner – Grundkonzept v0.3

> Seit 06.12.2026 heißt das Tool **ResonanzDesigner** (vorher Buchfabrik). Es gehört zur Resonanz-Familie: Aus dem 8×8-ResonanzSystem (Wissen) entstehen mit dem ResonanzDesigner die Produkte. Repository und Studio-Link bleiben unverändert.

Eine mandantenfähige Plattform, in der ein Team aus KI-Agenten aus **einer Wissensbasis viele Produkte** macht: Impulsbücher, Sachbücher, Workbooks, Kartenspiele, Kalender, Planspiele, Promptbooks, Musik und Kurse. Von der ersten Idee bis zur Druckdatei und zur Vermarktung. Der Mensch entscheidet, die Agenten schlagen vor, prüfen und erklären.

Neu in v0.2: Hierarchie Mandant → Projekt → Produkte, Produkttypen und Formate, die sechs Blattarten aus dem Workbook-Standard, Wettbewerbs- und Titelrecherche, Vermarktungsteam. Grundlage: `material/8x8/`.

## Leitprinzipien

1. **Der Autor bleibt Autor.** Keine Phase wird ohne Freigabe abgeschlossen.
2. **Jede Entscheidung erklärt sich selbst:** *Was ist das?* – *Warum ist das wichtig?* – *Profi-Tipp.*
3. **Einmal erarbeiten, vielfach nutzen.** Kernaussagen, Geschichten, Modelle, Übungen und Quellen liegen in der Wissensbasis des Projekts und speisen alle Produkte.
4. **Nichts erfinden.** Keine erfundenen Studien, Zitate, Marktpreise, Downloadziele oder QR-Codes.
5. **Die Marke ist verbindlich.** Brand-Kit und freigegebene Vorlagen gelten; keine eigenmächtige Neugestaltung. Personen werden immer vom Originalfoto aus dargestellt.
6. **Mandantenfähig von Tag 1.** Jede Tabelle trägt `tenant_id`, die Datenbank erzwingt die Trennung.

## Die Hierarchie

```
Mandant  (wer bin ich, was tue ich, Ziele, Zielgruppen, Brand-Kit, Stilprofile)
 └─ Projekt  (Themenwelt, z. B. „8×8-ResonanzSystem“, mit Modulen und Wissensbasis)
     └─ Produkte  (Impulsbuch 1–8, Workbook 1–8, Fachbuch, Promptbook, Planspiel,
                   3 Kartenspiele, Kalender, Musik-Album, Online-Kurs …)
```

**Beispiel ResonanzSystem:** 8 Module (Anker, Kompass, Sextant, Segel, Fernrohr, Schatzplan, Leuchtturm, Hafen) → je ein Impulsbuch nach 8×8 (8 Kapitel × 8 Seiten = 64 Seiten) und je ein Workbook in den sechs Blattarten; darüber Fachbuch, Promptbook, Spiele, Kalender, Kurs.

## Der Ablauf

**A. Mandant einrichten (einmalig)**
1. Vorstellung: Wer bin ich, was biete ich an, für wen?
2. Ziele: Sichtbarkeit, Kundengewinnung, Expertenstatus, Zusatzumsatz …
3. Brand-Kit: Farben, Schriften, Logos, Originalfotos, Signaturelemente (z. B. „Lotsentipp“), Regeln
4. Stilprofil: Ansprache, Ton, Textproben, No-Go-Liste

**B. Projekt anlegen**
5. Themenwelt und Idee, Module (z. B. 8×8)
6. Zielgruppe, optional DISG-Varianten (als Arbeitshypothese, nicht als Schublade)
7. Wettbewerbsanalyse für die ganze Themenwelt
8. Wissensbasis aufbauen: Recherche, Faktenprüfung, Kernaussagen, Geschichten, Modelle, Übungen
9. Produktfamilie planen: welche Produkte, in welcher Reihenfolge, Produkttreppe mit Preisen

**C. Je Produkt**
10. Produkttyp wählen (Sachbuch, Roman, Workbook, Kartenspiel, Kalender …) → die Phasen passen sich an
11. Format und Umfang (DIN A4, A5, 13,5×21,5 … oder Kartenformat), Seiten- bzw. Kartenzahl
12. Titel → **Titel- und Markenrecherche** (ist der Titel noch frei?)
13. Struktur: Kapitelmuster, Blattarten, Rahmenseiten
14. Schreiben / Erstellen im Stilprofil, Stilwächter gegen KI-Klang
15. Lektorat parallel: Inhalt, Stil, Korrektur, Fakten, Rechte
16. Gestaltung nach Brand-Kit: Cover, Layout, Illustration, Infografik
17. Satz und Herstellung: Druck-PDF, Rückenbreite, Beschnitt, Druckerei-Profil, Endkontrolle
18. Veröffentlichung: mit ISBN (eigene oder Dienstleister) oder Selbstverlag ohne ISBN, Impressum, Metadaten

**D. Vermarktung (je Projekt und Produkt)**
19. Vermarktungsplan: Produkttreppe, Kanäle, Zeitplan
20. Verkaufstexte, Shop- und Amazon-Listing, Launch, Social Media aus Tagesimpulsen, Newsletter-Strecken, Presse

**E. Wirkung (ab 06.12.2026)**
21. Kundenfeedback je Produkt: QR-Code auf Produkt, Karte oder Folie → kurzer Fragebogen → Auswertung mit Grafiken und Ampel
22. Verbesserungen fließen zurück ins Lektorat und in die nächste Auflage

### Abgleich: Konzept ↔ Studio (Stand 06.12.2026)

| Konzept | Im Studio | Offen |
|---|---|---|
| 1–2 Vorstellung, Ziele | ⚙ Mandant | – |
| 3 Brand-Kit | ⚙ Marke (eintragen oder Markenwerkstatt), Boards | Logo-Reinzeichnung durch Designer |
| 4 Stilprofil | ⚙ Mandant (Stil, Textproben, No-Gos), ⚙ Ansprache | – |
| 5 Themenwelt, Module | 1 Idee, 2 Konzept | – |
| 6 Zielgruppe, DISG | 1 Idee, ⚙ Ansprache | – |
| 7 Wettbewerbsanalyse | 1 Idee → Recherche (Mitbewerber, Markt), Cockpit „Markt & Titel“ | Web-Recherche nur über Claude im Chat |
| 8 Wissensbasis, Faktenprüfung | 1 Idee (Sammeln, Recherche), 2 Konzept (Material), Agent Faktenprüfer | – |
| 9 Produktfamilie, Produkttreppe | 3 Produkte | – |
| 10–11 Typ, Format, Umfang | 3 Produkte (Vorlagen, Produktbibliothek, eigene Formate) | – |
| 12 Titel- und Markenrecherche | 4 Cockpit „Markt & Titel“ | Ob ein Titel frei ist, kann die KI nicht prüfen: DPMA und VLB von Hand |
| 13 Struktur | 5 Kapitel (Kapitelbausteine, Seitenplan) | – |
| 14 Schreiben, Stilwächter | 4 Cockpit „Inhalt“, 6 Satz (Texter) | – |
| 15 Lektorat | 4 Cockpit „Lektorat“ | – |
| 16 Gestaltung, Cover | 4 Cockpit „Cover“, ⚙ Gestaltung | Bildmontage, druckfertiges Cover-PDF |
| 17 Satz und Herstellung | 6 Satz & Druck, Setzer | Druck-PDF nur über den Setzer im Chat, nicht per Knopf |
| 18 Veröffentlichung | 7 Markt → Veröffentlichung | Hochladen bei KDP, BoD, VLB bleibt Handarbeit (Checkliste) |
| 19–20 Vermarktung | 7 Markt → Vermarktung, abgeleitete Produkte | Versand von Beiträgen und Newslettern außerhalb |
| 21–22 Wirkung | 7 Markt → Kundenfeedback, Wirkung | Kunden füllen ein externes Online-Formular aus (kein Zugang zum Studio) |
| Mandantenfähigkeit | Jeder Nutzer hat getrennte Daten | Verkauf an andere Autoren: eigene Plattform nötig |

## Produkttypen und Formate

Hinterlegt in `config/produkttypen.json` und `config/formate.json`. Jeder Produkttyp bringt Standardstruktur, passende Formate, Richtpreisspanne, Rolle in der Produkttreppe und Besonderheiten mit, z. B.:

| Typ | Standard | Typische Formate |
|---|---|---|
| Impulsbuch | 8 × 8 = 64 Seiten | A5, 13,5×21,5, 12,5×19, A6 |
| Sachbuch / Ratgeber | 120–260 Seiten | 13,5×21,5, A5, 15,5×22, 17×24 |
| Fachbuch | 200–400 Seiten | 17×24, 15,5×22, A4 |
| Mehrautorenbuch | 8–24 Beiträge | A5, 15,5×22, 17×24 |
| Roman | 200–450 Seiten | 12,5×19, 13,5×21,5 |
| Workbook | sechs Blattarten | A4, A5, A4 quer |
| Kartenspiel | 32–110 Karten | Poker 63×88, Tarot 70×120, A7 |
| Planspiel | Spielplan, Karten, Regeln, Box | 50×50, 60×84 cm |
| Kalender | Jahr / Woche / Tag | A3, A4, Tisch A5 quer, Abreiß A6 |
| Musik-Album | 12 Titel | CD, digital |
| Online-Kurs | 8 Module | digital |

### Eigene Produktarten (Produktbibliothek)

Im Studio unter **3 Produkte → Produktbibliothek erweitern** legt der Autor beliebig viele eigene Produktarten an: Name, Beschreibung, Gruppe, Formate, Richtpreis, Erstellungsart (Dokument, Serie, Flyer, Poster, Folien oder Buch mit Kapiteln), zuständiger Agent, Aufbau-Vorgabe, Briefing-Fragen, Cover ja/nein. Die Programmleitung füllt auf Wunsch alles aus Name und einem Satz aus. Gespeichert wird in `stand.typen`, beim Start mischt `applyTypen()` die Arten in TYPEN, GRUPPEN, WT, BUCH, COVER und KAPBOOKS. Danach stehen sie in allen Projekten zur Auswahl, im Vorschlag der Programmleitung und im Cockpit. Eine Art, die noch von Produkten genutzt wird, lässt sich nicht löschen.

Warum 64 Seiten so gut passen: Im Offsetdruck werden Bücher meist in Bogen zu 16 Seiten gedruckt. 64 Seiten sind genau 4 Bogen. Die Seitenzahl sollte immer durch 4 teilbar sein, besser durch 8 oder 16. Die genauen Vorgaben kommen aus dem Druckerei-Profil.

## Die sechs Blattarten (Workbook-Standard)

Einstiegsimpuls, Wissensimpuls, Praxisimpuls, Übungsblatt, Arbeitsblatt, KI-Impuls. Details in `config/blattarten.json`. Sie dienen auch als Seiten- und Kapitelmuster in Impulsbüchern.

## Das Agententeam

Neun Abteilungen, über 40 Rollen, siehe `config/agenten.json`:
Steuerung · Markt & Recherche (u. a. **Wettbewerbsanalyst**, **Titel- und Markenrecherche**) · Konzeption (u. a. Didaktik-Designer, Spielentwickler, Dramaturg) · Inhalt (u. a. Prompt-Ingenieur, Songwriter) · Lektorat · Gestaltung & Herstellung (u. a. Illustrator, Endkontrolle) · Verlag & Vertrieb · **Vermarktung** (Marketingleitung, Positionierung & Preis, Verkaufstexter, Shop-/Amazon-Optimierer, Launch, Social Media, Funnel & E-Mail, Presse).

Die Titel- und Markenrecherche liefert eine Ersteinschätzung (Buchhandel, Amazon, Titelschutzanzeiger, DPMA, EUIPO). Sie ersetzt keine anwaltliche Prüfung. Das sagt die Software auch ausdrücklich.

## Technische Architektur (Vorschlag)

- **Frontend:** Next.js (React, TypeScript), Editor auf Basis von TipTap
- **Backend:** PostgreSQL mit Row-Level Security je Mandant, Job-Queue für lange Agentenläufe, Dateiablage für Logos, Fotos, Bilder
- **KI:** Claude-API; stärkstes Modell für Schreiben und Lektorat, kleinere für Prüfungen. Websuche für Recherche. Bildgenerierung und Musik (z. B. Suno) über austauschbare Anbindungen
- **Satz:** Vorlagen je Produkttyp und Format, Typst oder LaTeX als Satz-Engine, Ausgabe nach Druckerei-Profil
- **Abrechnung:** Tarife je Mandant, Verbrauch je Agentenlauf

## Umsetzung in Etappen

1. **Fundament** ✅ Konzept, Datenmodell, Produkttypen, Formate, Agenten, Blattarten, Prototyp
2. **MVP 1 – Mandant & Projekt:** Onboarding, Brand-Kit, Projekt mit Modulen, Wissensbasis, Produktfamilie planen
3. **MVP 2 – Erstes Produkt:** Impulsbuch 8×8 und Workbook vollständig von Idee bis Druck-PDF
4. **MVP 3 – Markt & Vermarktung:** Wettbewerbs- und Titelrecherche, Vermarktungsplan, Verkaufstexte
5. **MVP 4 – Weitere Produkttypen:** Kartenspiel, Kalender, Promptbook, danach Planspiel, Musik, Kurs
6. **Produkt:** Mandantenverwaltung, Tarife, Lernpfad für Autoren

## Arbeitsprinzip: Idee → KI-Entwurf → Ändern → Freigeben (ab v0.3)

Auf jeder Ebene gleich, damit der Autor die Kontrolle behält:

1. **Idee/Briefing** in eigenen Worten (gern diktiert)
2. **KI-Entwurf** daraus
3. **Ändern** von Hand oder **Rückmeldung** („was soll anders werden / was fehlt“) → Überarbeitung, Handänderungen bleiben erhalten
4. **Freigeben** – erst freigegebene Stufen dienen der nächsten als Grundlage; spätere Änderung setzt den Status zurück auf „Entwurf“

Ebenen im Studio (Schritt „Konzept“ und folgende):

| Ebene | Briefing | KI-Entwurf | Wirkung der Freigabe |
|---|---|---|---|
| Projektidee | freie Beschreibung | Projektkonzept, Kernidee, Persona | Grundlage aller Agenten |
| Module | Wünsche, Anzahl, Vorlage (Wissensbasis oder frei) | Modulliste mit Leitfragen | wird Modulliste des Projekts |
| Material | Schwerpunkte, Gewichtung (Studien, Experten, Praxis …), gezielte Personen | Materialsammlung mit Belegstatus | fließt in Modulkonzepte, Exposés, Texte |
| Modul-Konzept | Schwerpunkte, persönliche Sicht | Kernbotschaft, Leitsatz, Beschreibung, 8 Kapitel | ersetzt Kapitelstruktur der Wissensbasis |
| Kapitel | Zweck des Kapitels | Seiten-Exposé | Bauplan für den Texter |

**Belegstatus im Material:** KI-Wissen gut bekannt (Quelle prüfen) · KI-Wissen unsicher · Rechercheauftrag · belegt (Web-Recherche) · eigenes Material.
Die KI im Studio kann nicht im Internet suchen. Web-Recherche mit echten Quellen wird angefordert und (vorerst) von Claude in einer Sitzung erledigt, Ergebnisse landen mit Links in der Materialsammlung (Dokument `material-<projekt>`).

## Ablauf im Studio (ab 05.12.2026)

**Einrichtung (einmalig):** Mandant (wer bin ich, Stilprofil), Marke (Farben inkl. CMYK, Schriften), Gestaltung.

**Ablauf je Idee:**
1. **Idee (Ideenwerkstatt):** Die Idee wird entwickelt, ohne dass schon feststeht, was daraus wird.
   - Kernidee, Zielgruppe, Persona
   - Vorher–Nachher: Schmerzpunkte ↔ Wunschziele, Leistungsbild, Versprechen
   - Sammeln über Tage: Gedanken, Quellen, Dokumente
   - Rechercheaufträge: Wissenschaft, Praxis, Mitbewerber, Markt, Experten; Vorrecherche aus KI-Wissen (ungeprüft) oder Web-Recherche über Claude im Chat
   - Ideenpapier mit Freigabe; der Reifegrad zeigt, was fehlt
2. **Konzept:** Projektkonzept (aus dem Ideenpapier), Module, Material, Modulkonzepte.
3. **Produkte:** Entscheidung, was entsteht. Anlegen über Vorlagen (ab 06.12.2026) mit Name, Ziel und besonderen Merkmalen; Übersicht aller Produkte und Stationen.
4. **Cockpit:** je Produkt Steckbrief (Ziel, Merkmale), Vorlage, Markt & Titel, Inhalt, Lektorat, Cover.
5. **Kapitel** und 6. **Satz & Druck** für Bücher.
7. **Markt** (ab 06.12.2026): Veröffentlichung, Vermarktung, Kundenfeedback mit QR-Code und Auswertung, Wirkung aller Produkte.

## Gestaltungsboards, eigene Formate und Boxen (ab 06.12.2026)

- **Boards (⚙ Marke):** Je Zweck (Logos, Fotos, Icons, Figuren, Flipcharts, Vorlagen, Stilelemente, Sonstiges) ein Board mit Originaldateien (Bild, SVG, PDF bis 20 MB). Dateien liegen als Artifact-Assets (`/_blob/<id>`), die Metadaten im Dokument `boards`. Der Art Director liest ein Board per Bild-KI aus (`sample` mit `images`); der Text ist bearbeitbar und ist das, was die Agenten später bekommen. „Als A4-Board speichern“ erzeugt eine druckbare Übersicht mit eingebetteten Bildern.
- **Verwendung:** In der Gestaltung je Zweck ein Standard-Board (`layout.bwahl`, geht in jeden Agenten-Kontext), im Cockpit je Station zusätzliche Boards (`stage.boards`). Logo und Autorenfoto erscheinen in Flyer- und Cover-Vorschau; beim HTML-Export werden die Bilder eingebettet.
- **Eigene Formate (Gestaltung):** `stand.formate` [{id f_…, name, w, h, art, pt, verwendung}], Schnellvorlagen A3–A0, Spielkarten, Postkarte, DIN lang. `Satz.eigene()` rechnet Satzspiegel und Grundschrift aus der Größe und registriert das Format im Studio und im Setzer (`setzen.js --format f_…`).
- **Eigene Boxen:** `stand.boxen` mit Kürzel; im Text `[KUERZEL] …` am Zeilenanfang.
- Datensicherung enthält die Board-Metadaten, nicht die Dateien selbst; diese bleiben im Studio gespeichert.

## Ansprache: Wirkung & Zielgruppe (ab 06.12.2026)

Vierter Einrichtungsschritt (⚙ Ansprache, intern Schritt 9, in der Navigation zwischen Gestaltung und Idee). Neben Marke (wie es aussieht) und Gestaltung (wie Seiten gebaut sind) legt der Autor fest, wie Texte wirken:

- **VAKOG** – Wahrnehmungskanäle (visuell, auditiv, kinästhetisch, olfaktorisch, gustatorisch), je Stufe aus/wenig/mittel/stark.
- **DISG** – nicht berücksichtigen, ausgewogen, je Kapitel ein Typ zuerst (Reihenfolge D, I, S, G nach Kapitelnummer), je Kapitel ein Kasten „DISG-Tipps“ (`[DISG]`), oder beides; optional Schwerpunkt-Typen.
- **BASF-WEG** – Handlungsmotive Bequemlichkeit, Ansehen, Sicherheit, Fürsorge, Wohlbefinden, Entdeckung, Gewinn, je gewichtet.
- **NLP-Sprachmuster** – Auswahl (Präsuppositionen, Future Pacing, Pacing & Leading, Reframing, Metaphern, Milton-Sprache, Meta-Modell, Hin-zu/Weg-von …), dezent oder deutlich.
- **Textformeln** – je Einsatzbereich (Kapitel, Überschriften, Klappentext, Werbung, Social, Vortrag): AIDA, AIDCA, PAS, Vorher–Nachher–Brücke, 4P, Merkmal–Vorteil–Nutzen, PASTOR, SCQA, Heldenreise, 4U, Problem–Lösung–Nutzen.
- **Eigene Einträge** (Formeln, Sprachmuster, Modelle), **Fernrohr** (Modul 5 des ResonanzSystems fließt in alle Texte ein), freie Regeln, feste ethische Grenze (kein künstlicher Druck, keine falsche Knappheit).
- **Ansprache-Coach** (neuer Agent): schlägt Einstellungen für die Zielgruppe vor, prüft Texte im Wirkungscheck, schreibt sie nach den Vorgaben um.
- Technik: `stand.ansprache`; Kurzfassung in jedem Agenten-Kontext (`anspracheKurz`), Detailvorgabe je Aufgabe (`anspracheText(bereich, kapitel)`) im Texter und im Cockpit (`bereichOf`).

## Markenwerkstatt: neues Markenkit entwickeln (ab 06.12.2026)

⚙ Marke beginnt mit einer Wahl:

- **Vorhandenes Markenkit eintragen** – das bisherige Formular (Farben, Schriften, Signatur, Regeln) plus Boards.
- **Neues Markenkit entwickeln** – die Markenwerkstatt in vier Schritten:
  1. **Briefing**: Name, wofür, Zielgruppe, Markenwerte (Auswahl), Symbole, was gefällt / was nicht, Inspirations-Boards (Bilder werden der KI mitgegeben).
  2. **Drei Richtungen** vom Markenentwickler: Name, Gefühl, 4–5 Farben mit Rolle, Schriftpaar (kuratierte Google-Schriften, live angezeigt), Bildsprache, Claim. Feedback „Überarbeiten“.
  3. **Logo-Entwürfe** vom neuen Agenten Logo-Designer als SVG (Wortmarke, Bild-Wort-Marke, Signet, Monogramm, Emblem), auf hell und dunkel, Favoriten, Download, Überarbeiten. SVG wird beim Anzeigen bereinigt (Whitelist).
  4. **Übernehmen**: schreibt Farben (mit CMYK), Schriften, Claim und Regeln in `stand.brand`, legt die Boards „Logo-Entwürfe …“ und „Markenkit …“ (A4-Markenblatt) an und setzt das Logo-Board als Standard.
- Logos sind Skizzen zur Abstimmung; die Reinzeichnung macht ein Designer.
- Der Setzer bettet Markenschriften ein, wenn das `@fontsource`-Paket installiert ist; alle Schriften der Markenwerkstatt sind installiert.
- Technik: Dokument `markenwerkstatt`, Baustein `app/src/03e-markenwerkstatt.js`.

## Produktvorlagen (ab 06.12.2026)

Unter **3 Produkte → + Produkt anlegen** stehen zuerst die Vorlagen: Impulsbuch 8×8, 8×8 Expertenbuch, 8×8 Gemeinschaftsbuch (8 Experten), Workbook, Promptbook, Leistungsbild, Landkarte (Themenübersicht), Kalender, Kartenset. Jede Vorlage bringt Produktart, Format, Umfang, Richtpreis, Ziel und Merkmale als Startwerte mit. Beim Anlegen fragt das Studio: Wie heißt das Produkt? Was ist das Ziel? Was sind die besonderen Merkmale? Die Programmleitung kann Ziel und Merkmale vorschlagen. Neue Produktarten: Leistungsbild, Landkarte. Ziel und Merkmale stehen im Cockpit als **Steckbrief** und gehen in jedes Briefing; „Als eigene Vorlage speichern“ legt eigene Vorlagen an (`stand.vorlagen`). Baustein `app/src/02c-vorlagen.js`.

## Stufe 7 Markt und Kundenfeedback (ab 06.12.2026)

Neue Stufe nach Satz & Druck (intern Schritt 10). Veröffentlichung und Vermarktung sind aus dem Cockpit hierher gezogen (gleiche Daten, gleiche Agenten). Neu:

- **Kundenfeedback je Produkt:** Fragebogen mit Standardfragen (Sterne, Weiterempfehlung 0–10, Auswahl, Freitext; du oder Sie nach Mandant), eigene Fragen.
- **QR-Code:** führt zum Online-Formular des Autors (Google Formulare, Tally, Microsoft Forms). Ein Formular für alle Produkte; der **Produktcode** (z. B. P-AB12CD) kommt über `{code}` im Link mit. Downloads: Feedbackkarte A6, Papierbogen A4, QR als SVG. QR-Erzeugung über qrcode-generator 1.4.4 (cdnjs, Ersatz jsdelivr).
- **Antworten:** CSV oder eingefügte Tabelle einlesen (Spalten werden den Fragen zugeordnet, doppelte Zeilen erkannt, fremde Produktcodes übersprungen) oder von Hand erfassen.
- **Auswertung:** Kennzahlen, Ampel ab 5 Antworten, Diagramme je Frage, Verlauf je Monat. Neuer Agent **Kundenstimme** fasst zusammen; Verbesserungen lassen sich ins Lektorat-Briefing übernehmen.
- **Wirkung:** alle Produkte nebeneinander (Veröffentlichung, Vermarktung, Antworten, Ø, NPS, Ampel).
- Warum ein externes Formular: Kunden haben keinen Zugang zum Studio (es läuft in deinem Claude-Konto). Daten: Dokument `fb-<Produkt>`.

## Kostenlose Impulse, Präsentationsformate, Seminarunterlagen (ab 06.12.2026)

- **Kostenlose Impulse (PDF):** neue Produktart für Einstiegsangebote (Lead-Magneten). Der Name ist frei wählbar (Vorschläge: Gratis-Impuls, Impulsgeschenk, Lotsenbrief, Kompakt-Impuls, Starthilfe; `mandant.gratisName`). Arten: Tipps, Gründe, Fehler, Fragen, Schritte, Checkliste, Selbsttest, Spickzettel, jeweils mit Anzahl. Die Vorschau ist eine fertige A4-Seite mit Kopf in Markenfarben, nummerierten Punkten, Abhakkästchen oder Bewertungsskala, Angebot mit QR-Code zum Link für den nächsten Schritt, Foto und Kontakt. Export als HTML → „Drucken → Als PDF sichern“.
- **Präsentationsformat** je Präsentation (`x.buehne`): Live mit Beamer; Zoom mit Kamerafeld rechts oder links (Inhalt auf zwei Dritteln, ein Drittel frei für das Kamerabild); Video-Aufnahme (wie Zoom, Notiz = wörtlicher Sprechtext); Flipchart-Look (hochkant, Handschrift); PC zum Selbstlesen (Erklärtext auf der Folie). Das Format steuert Aufbau-Vorgabe, Agenten-Auftrag, Vorschau und Export.
- **Roll-Up** (85/100/120 × 200 cm) mit Standfuß-Zone. **Seminarskript für Teilnehmer** als eigene Produktart. Der Seminar-Aufbau enthält jetzt Trainerleitfaden (wörtlich), Flipchart-Plan und Teilnehmerunterlagen.
- **Ableiten:** In Seminar, Webinar und Kurs legt „Dazu passende Unterlagen anlegen“ verknüpfte Produkte an: Präsentation, Flipchart-Serie, Seminarskript, Workbook, kostenloser Impuls, Roll-Up, Flyer.
- **Vorlagen** gruppiert: Bücher & Arbeitsmaterial, Kostenlose Impulse (7 Tipps, 8 Gründe, Checkliste, Selbsttest), Vortrag & Video (Live, Zoom, Lernvideo, Flipchart-Serie), Seminar, Print, Kalender & Karten, Eigene.
- Baustein `app/src/08c-medien.js`.

## Markenkommunikation und Produktkommunikation (ab 06.12.2026)

- ⚙ Ansprache heißt jetzt **⚙ Kommunikation · Markenkommunikation**. Sie wird einmal festgelegt (VAKOG, DISG, BASF-WEG, NLP, Textformeln, Fernrohr, Regeln).
- Jedes Produkt **übernimmt** die Markenkommunikation automatisch (Änderungen wirken sofort mit) oder wird **individuell angepasst**: Dann bekommt es eine Kopie (`x.ansprache`, liegt im Seitendokument `xp-…`), die nur dort gilt. Bearbeitet wird sie im selben Editor mit Hinweisbalken „Du bearbeitest die Kommunikation von …“. Zurück zur Markenkommunikation: zweimal tippen.
- Alle Agenten-Aufträge zu einem Produkt (Cockpit, Markt, Kapitel, Satz) nutzen automatisch dessen Kommunikation (`AN_()` über `focusProd()`).
- Neuer DISG-Modus **„Ganz für einen Typ“**. **4 DISG-Fassungen anlegen** erzeugt aus einem Produkt vier verknüpfte Fassungen (D, I, S, G). Jede hat ihre eigene Kommunikation und baut auf dem Original auf (Steckbrief, Seitenplan, Exposés werden übernommen, Texte entstehen je Fassung neu).

## Stilvorlagen für die Seitengestaltung (ab 20.12.2026)
Unter ⚙ Gestaltung stehen 15 fertige Stile, jeder in drei Fassungen: Minibuch (kleine Formate, kurze Seiten), Buch (Lesefluss) und Workbook (A4 mit Schreibflächen und Randspalte). Das sind 45 Vorlagen.

| Stil | Charakter |
|---|---|
| Resonanz Klassik | Hausstil der 8×8-Reihe: Themenzeile, Goldlinie, warme Boxen |
| Klar | viel Weiß, große ruhige Überschriften, eine Akzentfarbe |
| Editorial | Magazin: Serifen, Initiale, große Zitate |
| Lotsenkarte | Seekarten-Raster, Kompassrose, Doppellinie |
| Moderne Kante | Farbflächen bis zum Rand, große Ziffern |
| Manufaktur | Cremepapier, Garamond, Ornamente |
| Werkstatt-Notizbuch | Punktraster, Handschrift, Klebezettel |
| Bauhaus | Kreis, Quadrat, Dreieck in den Markenfarben |
| Stille | zentriert, zart, viel Luft |
| Akademie | Fachbuch mit Randspalte und mehrstufigen Nummern |
| Business | Karten mit Schatten, Akzentstriche |
| Leuchtturm | dunkler Kapitelauftakt mit Lichtkegel |
| Gezeiten | Wellen am Seitenfuß, runde Formen |
| Plakat-Raster | Schweizer Raster, riesige Kapitelziffer |
| Logbuch | Doppelrahmen, Stempel, Slab-Schrift |

- Farben kommen immer aus dem Brand-Kit. Der Stil bestimmt Schriften, Ornamente, den Kapitelauftakt (gestaltete erste Kapitelseite) und die Grundwahl aller Einzeloptionen.
- Anpassen: Schriften (Stil oder Marke), Akzentfarbe, Farbstärke, Weißraum, Schriftgröße, Papierton, Kapitelauftakt an/aus. Darunter bleiben alle Einzeloptionen (Kopf, Fuß, Boxen …) änderbar.
- Ziel: Grundgestaltung für alle Produkte oder eigene Gestaltung für ein einzelnes Buch (`produkt.gest`). Rückgängig ist möglich.
- Technisch sitzen die Stile im gemeinsamen Seitenrenderer `satz/satz.js` (`STILE`, `stilLayout`, `anpassung`). Studio-Vorschau und Druck-PDF sehen deshalb gleich aus. Der Setzer bettet die Stilschriften ein; `--produkt <id>` nimmt die Gestaltung eines Produkts.
- Der Texter weiß, dass auf Seite 1 eines Kapitels der Auftakt Platz braucht.
- Offen: Cover und Titelei folgen den Stilen noch nicht; echte Bilder statt Platzhalter.

## Entwicklung

- Quelltext der App liegt in `app/src/*.js`. Er wird nie direkt in `app/studio.html` geändert.
- `tools/pruefen.sh` baut `app/studio.html` (über `tools/einbetten.py`) und führt alle Tests in `tests/` aus. Das läuft vor jeder Veröffentlichung.

## SogReels: eigenständiges Verkaufsprodukt (ab 22.12.2026)

Ordner `sogreels/`, unabhängig vom Studio. Videokurs mit 22 Lektionen, Kundenplattform (Sogwerk für Themen und Texte, Bildwerk für Karussells und Reels), Verkaufszentrale mit Teleprompter und Beitragsplan, Landingpage, Flyer, PDFs und PowerPoint-Videovorlagen. Alles entsteht aus `sogreels/inhalte/` mit `python3 sogreels/bauen.py`. Die Plattform speichert nur im Browser des Käufers und hat keinen eigenen Zugangsschutz. Aufbau und Bedienung: `sogreels/README.md`.
