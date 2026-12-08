#!/bin/sh
# FORECAST DESK, three stories on Ontario opioid deaths: one-command build (Git Bash on Windows).
# fonts -> speech check -> reading check -> events -> picture -> mix -> master -> .srt -> poster
# The narration (vo/*.wav) is already made with ElevenLabs; this script does not call it.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
# Behind an HTTPS-scanning proxy, set SSL_CERT_FILE before you run this.
export PYTHONIOENCODING=utf-8 NODE_OPTIONS=--use-system-ca
PY="$LIB/.venv/Scripts/python.exe"
OUT="$HERE/.."; NAME=news-90s
sh "$HERE/tools/fonts.sh"
for l in vsco2ce vcsl; do [ -d "$LIB/core/audio/instruments/$l" ] || (cd "$LIB" && sh tools/fetch.sh instruments $l); done
cd "$LIB"
"$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/vo" --lang en --model small || true
node core/render/readcheck.mjs "$HERE" --step 0.05 || true
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 1 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$OUT/$NAME.mp4" 24 0
"$PY" "$HERE/tools/subs.py"
node core/render/still.mjs "$HERE" 50.5 --prefix poster_ --out "$HERE/stills" >/dev/null
cp "$HERE/stills/poster_50.5.jpg" "$OUT/poster-$NAME.jpg"
echo "done: $OUT/$NAME.mp4"
