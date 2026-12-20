---
name: mastercheck
description: Neue Runde des Master-Checks für den ResonanzDesigner schreiben (kritisch, Skala 1–10, mit Belegen).
disable-model-invocation: true
---

# Master-Check fortschreiben

1. `MASTERCHECK.md` und `config/mastercheck.json` lesen, besonders die letzte Runde und die dort genannten nächsten Schritte.
2. Seit der letzten Runde Geändertes ansehen: `git log` ab dem Datum der letzten Runde, dazu `tools/pruefen.sh`.
3. Jede Dimension neu bewerten. Regeln aus dem Kopf von `MASTERCHECK.md`: Rot bis 4, Gelb 5–7, Grün ab 8.
   Jede Note braucht einen Beleg (getestet, im Konto erprobt, offen). Ungetestetes bekommt keine gute Note.
   Kritisch bleiben: lieber eine Note zu streng als geschönt.
4. Neue Runde in `MASTERCHECK.md` anhängen (Tabelle, Schnitt, was sich bewegt hat und warum) und die Daten in
   `config/mastercheck.json` nachziehen. Danach `tools/pruefen.sh`.
5. Dem Nutzer die drei wichtigsten nächsten Schritte nennen. Nicht committen, bevor der Nutzer zugestimmt hat.
