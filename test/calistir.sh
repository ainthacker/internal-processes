#!/bin/bash
cd "$(dirname "$0")/.." && /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc test/test.js -- "$@"
