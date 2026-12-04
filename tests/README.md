# Browsertests

Die Tests öffnen das Studio in Chromium und bilden `window.claude` nach (Speicher, KI, Downloads). Echte KI-Antworten prüfen sie nicht.

    cd setzer && npm install   # einmalig, bringt Playwright mit
    node ../tests/cockpit.test.js
    node ../tests/bereinigen.test.js
    node ../tests/agententeam.test.js

Erwartung: Am Ende steht `errors []` (bzw. `errs: []`).
