#!/bin/sh
cd "$(dirname "$0")/.." && cat fonte/[0-9]-*.js > app.js && node --check app.js && echo ok
