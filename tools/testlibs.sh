#!/usr/bin/env bash
# Installiert die Bibliotheken, die einige Tests lokal statt vom CDN laden (Manuskript-Import, PDF-Boards, QR-Code).
# Ziel: .testlibs/node_modules im Repo (nicht eingecheckt). tools/pruefen.sh nimmt diesen Ordner automatisch.
set -eu
cd "$(dirname "$0")/.."
npm i --silent --no-audit --no-fund --prefix .testlibs mammoth@1.6.0 pdfjs-dist@3.11.174 qrcode-generator@1.4.4
echo "Test-Bibliotheken liegen in $(pwd)/.testlibs/node_modules"
