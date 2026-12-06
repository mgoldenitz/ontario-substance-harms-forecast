#!/bin/sh
# Font subsets (OFL, Google Fonts CSS API). The character set comes from main.js and js/*.js.
# After you change on-screen text, delete fonts/*.woff2 and run this again.
set -e
H=$(cd "$(dirname "$0")/.." && pwd); D=$H/fonts; mkdir -p "$D"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
TXT=$(python -c "
import urllib.parse, sys, glob, os
h = sys.argv[1]
s = ''.join(open(f, encoding='utf-8').read() for f in [os.path.join(h, 'main.js')] + glob.glob(os.path.join(h, 'js', '*.js')))
cs = set(c for c in s if ord(c) > 126) | set(chr(i) for i in range(32, 127))
print(urllib.parse.quote(''.join(sorted(cs))))" "$H")
font() { [ -s "$D/$2" ] && return 0
  url=$(curl -fsS -A "$UA" "https://fonts.googleapis.com/css2?$1&text=$TXT" | grep -o 'https://[^)]*' | head -1); curl -fsS -o "$D/$2" "$url"; echo "font $2"; }
font "family=Barlow+Condensed:wght@800" barlow800.woff2
font "family=Barlow+Condensed:wght@600" barlow600.woff2
font "family=IBM+Plex+Mono:wght@500" plexmono500.woff2
