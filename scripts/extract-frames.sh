#!/usr/bin/env bash
set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "사용법: bash scripts/extract-frames.sh out/demo.mp4"
  exit 1
fi

INPUT="$1"
if [ ! -f "$INPUT" ]; then
  echo "파일을 찾을 수 없습니다: $INPUT"
  exit 1
fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTDIR="$REPO_ROOT/out/frames"
mkdir -p "$OUTDIR"
rm -f "$OUTDIR"/*.png

DURATION="$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$INPUT")"
FPS="$(awk -v d="$DURATION" 'BEGIN { if (d > 0) printf "%.4f", 6 / d; else print "1" }')"

ffmpeg -y -i "$INPUT" -vf "fps=$FPS,scale=540:-1" "$OUTDIR/frame_%02d.png" -loglevel error
echo "추출 완료: $OUTDIR/frame_*.png"
