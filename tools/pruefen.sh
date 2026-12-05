#!/usr/bin/env bash
# Baut das Studio aus app/src und führt alle Browsertests aus. Vor jeder Veröffentlichung laufen lassen.
# Optional: LIBS=/pfad/node_modules für den Manuskript-Test (mammoth, pdfjs-dist lokal).
set -u
cd "$(dirname "$0")/.."
python3 tools/einbetten.py || exit 1
fail=0
for t in tests/*.test.js; do
  if [[ "$t" == *manuskript* && -z "${LIBS:-}" ]]; then echo "übersprungen: $t (LIBS nicht gesetzt)"; continue; fi
  out=$(timeout 300 node "$t" 2>&1); last=$(echo "$out" | grep -E "err(or)?s:? \[" | tail -1)
  if echo "$last" | grep -qE "\[\s*\]"; then echo "ok:     $t"; else echo "FEHLER: $t"; echo "$out" | tail -5; fail=1; fi
done
exit $fail
