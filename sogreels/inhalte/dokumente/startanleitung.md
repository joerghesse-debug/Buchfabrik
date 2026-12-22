# Startanleitung für Jörg
## Vom fertigen Paket zum ersten Verkauf

Alles Gestalterische und Inhaltliche ist gebaut. Für den Verkauf fehlen fünf Dinge, die nur du einrichten kannst: Videos, Zahlungsanbieter, Webspace, ManyChat und rechtliche Texte.

## 1. Videos aufnehmen
1. Öffne in `videovorlagen` die PowerPoint zur Lektion. Rechts ist ein Drittel frei für dein Kamerabild.
2. Öffne in der Verkaufszentrale unter „Videos“ den Teleprompter. Derselbe Text steht in den Notizen der Folien und als Textdatei in `sprechertexte`.
3. Nimm auf, zum Beispiel mit Zoom oder der Aufnahmefunktion von PowerPoint oder Keynote.
4. Setze `vorspann.mp4` davor und `abspann.mp4` dahinter.
5. Lade die Videos bei einem Videoanbieter hoch, der Einbetten erlaubt, und trag die Links in `inhalte/angebot.json` unter `lektion_videos` ein, etwa `"0.1": "https://…"`.

Lektionen 3.3, 3.4 und 4.3 enthalten eine Bildschirmaufnahme. Die Stelle ist im Text markiert.

## 2. Zahlung und Zugang
Wähle einen Anbieter, der Verkauf, Rechnung und Mitgliederbereich verbindet. Digistore24, ablefy und CopeCart sind verbreitete Beispiele. Prüfe Gebühren, Ratenzahlung und wer Vertragspartner des Kunden ist.

**Wichtig:** Die Plattform hat selbst keinen Passwortschutz. Leg den Ordner `kundenbereich` in den geschützten Bereich deines Anbieters oder in ein geschütztes Verzeichnis auf deinem Webspace. Wer den Link kennt, kommt sonst ohne Kauf hinein.

## 3. Hochladen
- `landingpage` auf deine Website, zum Beispiel als Unterseite
- `kundenbereich` in den geschützten Bereich
- `leck-check.pdf` öffentlich, der Link kommt in ManyChat

## 4. Eintragen
In `inhalte/angebot.json` stehen Bestell-Link, Frist, Video-Links und die Links zu deinen Rechtstexten. Danach einmal `python3 bauen.py` ausführen oder mir die Angaben schicken. Solange etwas fehlt, zeigt die Landingpage oben einen Hinweis.

===
# 5. Rechtliches vor dem Start
Das ist eine Arbeitsliste und keine Rechtsberatung. Lass die Punkte von einem Anwalt oder einem Rechtstexte-Anbieter prüfen.

- ☐ **Fernunterricht.** Der Bundesgerichtshof hat 2025 entschieden, dass auch Online-Coaching unter das Fernunterrichtsschutzgesetz fallen kann, auch im Verkauf an Unternehmer (III ZR 109/24). Ohne nötige Zulassung ist der Vertrag nichtig. Entscheidend ist unter anderem, ob der Lernerfolg überwacht wird. SogReels ist deshalb als Selbstlernkurs ohne persönliche Betreuung, Korrektur und Prüfungen beschrieben. **Lass das vor dem Verkauf prüfen und biete vorher keine Fragerunden als Leistung an.**
- ☐ **Widerrufsbutton.** Seit dem 19. Juni 2026 müssen online geschlossene Verbraucherverträge mit Widerrufsrecht über eine Schaltfläche widerrufen werden können (§ 356a BGB). Der Platz im Fuß der Landingpage ist vorbereitet.
- ☐ **Preisangabe.** Gegenüber Verbrauchern zählt der Endpreis inklusive Mehrwertsteuer. Er steht überall dabei. Lass prüfen, ob er bei dir größer erscheinen muss als der Nettopreis.
- ☐ **Impressum, Datenschutzerklärung, AGB, Widerrufsbelehrung** erstellen und verlinken. Im Bestellvorgang die Zustimmung zum sofortigen Beginn klären.
- ☐ **ManyChat und E-Mail:** Auftragsverarbeitung, Datenschutzerklärung, Einwilligung mit Bestätigungslink.
- ☐ **Name SogReels:** Eine einfache Websuche ergab keinen Treffer. Das ersetzt keine Recherche bei DPMA und EUIPO. „Reels“ ist zudem ein Begriff von Meta, auch dazu gehört eine kurze Einschätzung.
- ☐ **KI-Bilder** sind auf der Landingpage gekennzeichnet. Behalte das bei.

===
# 6. Was am Vorbild bewusst anders ist
Aufbau, Umfang und Preis entsprechen dem Angebot, das du mir gezeigt hast. Name, Methode, Texte, Vorlagen und Werkzeuge sind eigenständig entstanden. Die bezahlten Inhalte des Vorbilds lagen nicht vor und wurden nicht verwendet.

- Es gibt keine Addition erfundener Einzelwerte („Gesamtwert 958 €“). Die Bestandteile werden nicht einzeln verkauft, das wäre angreifbar.
- Kundenstimmen fehlen, bis du echte hast. Der Bereich erscheint, sobald du sie in `angebot.json` unter `stimmen` einträgst.
- Den Fahrplan für Probe-Reels gibt es sofort und nicht erst später.

# 7. Logo und Foto
Die Originaldateien deiner Logos und dein Porträt liegen nicht im Projekt. Nach deiner eigenen Regel baue ich sie nicht nach. Bis du sie schickst, steht überall dein Name als Schriftzug.
