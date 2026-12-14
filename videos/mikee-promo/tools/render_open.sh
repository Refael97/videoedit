#!/bin/bash
# Approval scene: two browsers render half each (4 sub-frames per frame). Resumable. Usage: tools/render_open.sh <frames-dir>
set -e; cd "$(dirname "$0")/.."; W="$1"; mkdir -p "$W"; export PORT=8771
curl -s -o /dev/null localhost:8771/open.html || { (nohup python3 -m http.server 8771 >/dev/null 2>&1 &); sleep 1; }
node tools/glrender.cjs seq open.html "$W" 0 3.5 4 & node tools/glrender.cjs seq open.html "$W" 3.5 7.0 4 & wait
ls "$W" | wc -l; echo FRAMES_DONE
