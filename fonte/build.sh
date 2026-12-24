#!/bin/sh
cd "$(dirname "$0")/.." && cat fonte/[0-9]-*.js > app.js && node --check app.js || exit 1
# o index pede o app.js com a versão do service worker, para o navegador não usar cópia velha
V=$(grep -o "fornada-v[0-9]*" sw.js | head -1 | sed 's/fornada-v//'); sed -i "s#src=\"app.js[^\"]*\"#src=\"app.js?v=$V\"#" index.html && echo ok
