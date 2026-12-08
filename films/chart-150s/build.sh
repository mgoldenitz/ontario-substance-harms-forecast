#!/bin/sh
# "The next dot is still empty" (Film B, about 150 s): one-command build (Git Bash on Windows).
# speech check -> reading check -> events -> score -> mix -> captions -> picture -> master
# The narration (out/voice/L01.wav to L20.wav, mono) must already exist. This script does not call ElevenLabs.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
# Behind an HTTPS-scanning proxy, set SSL_CERT_FILE before you run this.
export PYTHONIOENCODING=utf-8 NODE_OPTIONS=--use-system-ca
PY="$LIB/.venv/Scripts/python.exe"
OUT="$HERE/.."; NAME=chart-150s
cd "$LIB"
"$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/out/voice" || true   # mismatches are reported, not fatal; writes out/voice/words.json (word times)
node core/render/readcheck.mjs "$HERE"
node core/render/events.mjs "$HERE"
"$PY" "$HERE/score.py"
"$PY" "$HERE/mix.py"
node "$HERE/cues.mjs" "$HERE"
"$PY" core/render/srt.py "$HERE/out/cues.json" "$OUT/$NAME.srt"
node core/render/video.mjs "$HERE" --fps 24 --workers 1 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$OUT/$NAME.mp4" 24 0
echo "done: $OUT/$NAME.mp4"
