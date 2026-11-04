#!/usr/bin/env bash
# Prepara uma trilha para o vídeo: ajusta o andamento para 90 BPM (até ±3%), aplica passa-baixa
# e corta em 44 s. O mix (-19 dB) e os fades de entrada/saída são feitos no Remotion (Main.tsx).
#
# Uso: scripts/prepare-audio.sh <arquivo.mp3|wav> <BPM real da faixa>
# Saída: public/audio/trilha.mp3 (não versionado; ver .gitignore)
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "uso: $0 <arquivo de áudio> <BPM real da faixa>" >&2
  exit 1
fi
in="$1"; bpm="$2"
target=90

ratio=$(awk -v t="$target" -v b="$bpm" 'BEGIN { printf "%.5f", t / b }')
ok=$(awk -v r="$ratio" 'BEGIN { print (r >= 0.97 && r <= 1.03) ? 1 : 0 }')
if [[ "$ok" != "1" ]]; then
  echo "recusado: ${bpm} BPM exige ajuste de ${ratio}x para chegar a ${target} BPM (limite: 0,97x a 1,03x)." >&2
  echo "use uma faixa entre 87,4 e 92,8 BPM ou mantenha o vídeo sem música." >&2
  exit 2
fi

out="$(cd "$(dirname "$0")/.." && pwd)/public/audio"
mkdir -p "$out"
ffmpeg -hide_banner -loglevel error -y -i "$in" -t 44 \
  -filter:a "atempo=${ratio},lowpass=f=3500" \
  -ac 2 -ar 44100 -b:a 192k "$out/trilha.mp3"
echo "ok: $out/trilha.mp3 (atempo ${ratio}x, passa-baixa 3,5 kHz, 44 s)"
echo "render com música: npx remotion render Main16x9 out/16x9.mp4 --props='{\"withAudio\":true}'"
