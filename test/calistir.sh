#!/bin/bash
# test/calistir.sh: hepsi. test/calistir.sh dil 14-gpu 15-ag: yalnızca bu bölümlerin çevirisi
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
if [ "$1" = dil ]; then shift; "$JSC" -e "var arguments_ = '$*'.split(' ').filter(Boolean)" test/dil.js; exit; fi
"$JSC" test/test.js && "$JSC" test/dil.js
