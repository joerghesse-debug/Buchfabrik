# Buchfabrik – Grundkonzept v0.1

Eine mandantenfähige Plattform, in der ein Team aus KI-Agenten ein Sachbuch von der ersten Idee bis zur druckfertigen PDF begleitet. Der Autor entscheidet, die Agenten liefern Vorschläge, prüfen und erklären.

## Leitprinzipien

1. **Der Autor bleibt Autor.** Jeder Agent schlägt vor, der Mensch gibt frei. Keine Phase wird ohne Freigabe abgeschlossen („Gate“).
2. **Jede Entscheidung erklärt sich selbst.** Zu jeder Einstellung gibt es drei Ebenen: *Was ist das?* – *Warum ist das wichtig?* – *Was empfehlen Profis?* Der Mentor-Agent beantwortet Rückfragen im Kontext des eigenen Buchs.
3. **Alles ist nachvollziehbar.** Jede Tatsachenbehauptung hängt an einer Quelle in der Faktenbank. Jede Textversion wird gespeichert.
4. **Der Stil gehört dem Autor.** Ein Stilprofil (aus Vorgaben + eigenen Textproben) steuert den Schreiber; ein eigener Agent prüft auf typische KI-Muster.
5. **Mandantenfähig von Tag 1.** Jede Tabelle trägt `tenant_id`, Datenbank erzwingt Trennung (Row-Level Security).

## Der Weg eines Buchs: 12 Phasen

| # | Phase | Ergebnis (Gate) | Hauptagent |
|---|-------|-----------------|-----------|
| 0 | Autorenprofil & Stil | Stilprofil, Textproben, No-Go-Liste | Stil-Coach |
| 1 | Idee & Positionierung | Kernidee in einem Satz, Problem, Versprechen | Programmleitung |
| 2 | Zielgruppe | 1–2 Leser-Personas mit Vorwissen, Schmerz, Wunsch | Zielgruppen-Analyst |
| 3 | Ziel & Nutzen | Transformation „Vorher → Nachher“, 3–5 Lernziele | Programmleitung |
| 4 | Markt & Wettbewerb | Vergleichstitel, Lücke, Alleinstellung | Marktanalyst |
| 5 | Titel & Untertitel | Arbeitstitel + Varianten mit Bewertung | Titel-Werkstatt |
| 6 | Umfang & Architektur | Seiten/Wörter, Kapitelzahl, z. B. 8×8-Raster | Strukturarchitekt |
| 7 | Recherche | Quellensammlung, Faktenbank, Zitate, Statistiken | Rechercheur + Faktenprüfer |
| 8 | Kapitelbaupläne | Pro Kapitel ein Muster + Bausteine + Kernaussage | Strukturarchitekt |
| 9 | Schreiben | Rohfassung je Abschnitt im Stilprofil | Autor-Agent + Stilwächter |
| 10 | Lektorat (läuft parallel ab Phase 9) | Inhalts-, Stil-, Korrektorat, Faktencheck | Lektorat-Team |
| 11 | Gestaltung | Cover, Innenlayout, Grafiken, Infografiken | Grafik-Team |
| 12 | Satz & Herstellung | Druck-PDF Innenteil + Umschlag, E-Book | Setzer + Herstellung |
| 13 | Veröffentlichung | ISBN/Selbstverlag, Impressum, Metadaten, Klappentext | Verlagsrecht & Metadaten, Marketing |

Phasen 0–6 sind bewusst „langsam“: Fehler in Positionierung und Struktur kosten später das Zehnfache.

## Das Agententeam (Verlag in Rollen)

**Steuerung**
- **Verlagsleitung (Orchestrator)** – kennt den Projektstand, verteilt Aufgaben, hält Gates ein.
- **Mentor** – die Erklärfunktion; beantwortet „Warum?“ und schlägt Lernschritte vor.

**Konzeption**
- **Programmleitung** – Idee, Versprechen, Nutzen.
- **Zielgruppen-Analyst** – Personas, Sprache der Leser, Einwände.
- **Marktanalyst** – Vergleichstitel, Bestsellerlisten, Lücken.
- **Titel-Werkstatt** – Titel/Untertitel, Prüfung auf Verwechslung und Suchbarkeit.
- **Strukturarchitekt** – Umfang, Kapitelarchitektur, Kapitelmuster.

**Inhalt**
- **Rechercheur** – Webanalyse, Studien, Statistiken, legt Quellen in die Faktenbank.
- **Faktenprüfer** – prüft jede Behauptung gegen Quellen, markiert Unbelegtes.
- **Autor-Agent (Ghostwriter)** – schreibt im Stilprofil, Abschnitt für Abschnitt.
- **Stilwächter** – erkennt KI-typische Muster (Floskeln, Dreierlisten, gleichförmige Satzlängen, „In der heutigen schnelllebigen Welt …“) und schreibt um.

**Lektorat**
- **Inhaltslektor** – roter Faden, Logik, Leserführung, Kapitelversprechen eingelöst?
- **Stillektor** – Rhythmus, Verständlichkeit, Konsistenz mit dem Stilprofil.
- **Korrektor** – Rechtschreibung, Grammatik, Duden-Regeln, einheitliche Schreibweisen.
- **Rechte & Recht** – Zitatrecht, Bildrechte, Markennamen, Haftungshinweise.

**Gestaltung & Herstellung**
- **Art Director / Covergestalter** – Coverkonzepte, Typografie, Farbwelt passend zur Zielgruppe.
- **Infografiker** – Abbildungen, Modelle, Tabellen, Checklisten.
- **Setzer** – Satzspiegel, Schriften, Silbentrennung, Hurenkinder/Schusterjungen.
- **Herstellung / Druckvorstufe** – Format, Papier, Rücken­breite, Beschnitt, PDF/X, Druckerei-Angebote.

**Veröffentlichung**
- **Verlagsrecht & Metadaten** – ISBN, Impressum, Pflichtexemplar, VLB-Metadaten, Kategorien.
- **Marketing** – Klappentext, Autorenvita, Leseprobe, Pressetext.

## Kapitelstruktur: Muster + Bausteine

Zwei Ebenen, frei kombinierbar und filterbar:

- **Kapitelmuster** (deine bis zu 25 Anregungen): legt die Dramaturgie eines Kapitels fest, z. B. „Problem → Ursache → Lösung → Umsetzung“.
- **Bausteine**: einzelne Elemente, die in Kapitel eingesetzt werden: Einstiegsgeschichte, Fallbeispiel, Studie, Übung, Checkliste, Merkkasten, Reflexionsfragen, Zusammenfassung, Ausblick …

Filter: Ziel des Kapitels (informieren / überzeugen / befähigen / inspirieren), Lesertyp (Einsteiger / Fortgeschrittene), Position im Buch (Einstieg / Mitte / Abschluss), Umfang.

Jedes Muster trägt: Beschreibung, Abfolge der Bausteine, *Wann einsetzen*, *Wann nicht*, Beispiel. Siehe `config/kapitelmuster.json` – die Platzhalter werden durch deine 25 Muster ersetzt.

## Schreibstil ohne KI-Klang

Stilprofil = Auswahlvorgaben + Textproben:
- Ansprache (Du/Sie/wir), Tonalität (sachlich, warm, provokant, humorvoll), Satzlänge, Fachsprache-Grad, Erzählanteil, Humor, regionale Färbung.
- 3–5 eigene Textproben, aus denen Merkmale abgeleitet werden (typische Wendungen, Rhythmus).
- No-Go-Liste: verbotene Floskeln, Füllwörter, Anglizismen nach Wunsch.

Der Stilwächter misst u. a. Satzlängen-Varianz, Floskel-Treffer, Wiederholungen und gleichförmige Absatzanfänge und gibt einen „Natürlichkeits-Score“ mit konkreten Stellen zurück.

## Druck & Veröffentlichung

- **Mit ISBN**: Eigene ISBN (in Deutschland über die MVB/ISBN-Agentur) oder Dienstleister-ISBN (BoD, tredition, KDP u. a.). Metadaten fürs VLB, Pflichtexemplar an die Deutsche Nationalbibliothek.
- **Ohne ISBN**: Selbstverlag für Direktverkauf, Seminare, Coaching-Kunden. Kein Buchhandelsvertrieb, Impressum trotzdem nötig.
- **Ausgabe**: Innenteil-PDF und Umschlag-PDF (mit errechneter Rückenbreite) nach Vorgaben der gewählten Druckerei, zusätzlich EPUB.

Die genauen Anforderungen (PDF/X-Version, Beschnitt, Farbprofil) werden je Druckerei als Profil hinterlegt.

## Technische Architektur (Vorschlag)

- **Frontend**: Next.js (React, TypeScript), Editor auf Basis von TipTap.
- **Backend**: Node/TypeScript, PostgreSQL mit Row-Level Security pro Mandant (z. B. über Supabase), Job-Queue für lange Agentenläufe.
- **KI**: Claude-API; stärkstes Modell für Schreiben und Lektorat, kleinere Modelle für Prüfungen und Zusammenfassungen. Websuche-Tool für Recherche.
- **Satz**: Typst oder LaTeX als Satz-Engine (Vorlagen je Buchformat), Konvertierung nach Druckerei-Spezifikation.
- **Mandanten & Abrechnung**: Mandant → Nutzer → Projekte, Rollen (Inhaber, Autor, Lektor, Leser), Tarife über Stripe.

## Umsetzung in Etappen

1. **Fundament** (jetzt): Konzept, Datenmodell, Agenten- und Phasen-Definitionen, Kapitelmuster, Klick-Prototyp.
2. **MVP 1 – Konzeption**: Phasen 0–6 lauffähig mit echten Agenten, Erklärfunktion, Export als Exposé.
3. **MVP 2 – Schreiben**: Recherche, Faktenbank, Kapitelbaupläne, Autor-Agent, Stilwächter, Lektorat.
4. **MVP 3 – Herstellung**: Satzvorlagen, Cover, Druck-PDF, ISBN-/Selbstverlags-Assistent.
5. **Produkt**: Mandantenverwaltung, Tarife, Onboarding, Lernpfad für Autoren.
