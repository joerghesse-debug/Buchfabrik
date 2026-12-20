---
name: veroeffentlichen
description: Studio bauen, alle Tests laufen lassen, committen, pushen und das ResonanzDesigner-Artifact aktualisieren.
disable-model-invocation: true
---

# Veröffentlichen

1. Falls `.testlibs/` fehlt: `tools/testlibs.sh`.
2. `tools/pruefen.sh`. Steht irgendwo `FEHLER`, abbrechen, den Fehler zeigen und nicht weitermachen.
3. Bei Änderungen an der Oberfläche: Screenshot in 390 px Breite ansehen und kurz beschreiben, was zu sehen ist.
4. `git status` prüfen. Nur Dateien committen, die zur Änderung gehören (keine `.testlibs/`, keine Screenshots).
   Commit-Nachricht auf Deutsch: eine Zeile, was sich für die Nutzer ändert.
5. Push: `for i in 1 2 3 4; do git push -q -u origin main && break; sleep $((i*2)); done`
6. Artifact aktualisieren: `app/studio.html` mit dem Artifact-Tool veröffentlichen, Ziel
   `https://claude.ai/artifact/CrejCEbq3zQUwNVFKNhYLR`. In einer neuen Unterhaltung vorher mit `action: "read"` lesen.
   Keine `capabilities` mitgeben, dann bleiben die bisherigen erhalten.
7. Meldung an den Nutzer, kurz und auf Deutsch: was neu ist, wie man es am iPhone findet (welcher Schritt, welcher
   Knopf), was getestet ist und was nicht (echte KI-Antworten, Drucken am iPhone usw. ehrlich als offen nennen).
