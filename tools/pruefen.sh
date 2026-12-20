#!/usr/bin/env bash
# Baut das Studio aus app/src und führt alle Browsertests aus. Vor jeder Veröffentlichung laufen lassen.
# LIBS=/pfad/node_modules: lokale Bibliotheken für Manuskript-, Board- und QR-Tests.
# Ohne Angabe wird .testlibs/node_modules genommen, falls tools/testlibs.sh schon lief.
set -u
cd "$(dirname "$0")/.."
if [[ -z "${LIBS:-}" && -d .testlibs/node_modules ]]; then export LIBS="$(pwd)/.testlibs/node_modules"; fi
python3 tools/einbetten.py || exit 1
fail=0
for t in tests/*.test.js; do
  if [[ "$t" == *manuskript* && -z "${LIBS:-}" ]]; then echo "übersprungen: $t (LIBS nicht gesetzt)"; continue; fi
  out=$(timeout 300 node "$t" 2>&1); last=$(echo "$out" | grep -E "err(or)?s:? \[" | tail -1)
  if echo "$last" | grep -qE "\[\s*\]"; then echo "ok:     $t"; else echo "FEHLER: $t"; echo "$out" | tail -5; fail=1; fi
done
exit $fail
