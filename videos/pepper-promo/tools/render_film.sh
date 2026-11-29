#!/bin/bash
# Full film: two browsers render half each (4 sub-frames per frame, accumulated in the page). Resumable: finished frames are skipped.
set -e
cd "$(dirname "$0")/.."
W="$1"; mkdir -p "$W"
curl -s -o /dev/null localhost:8770/film.html || { (nohup python3 -m http.server 8770 >/dev/null 2>&1 &); sleep 1; }
node tools/glrender.cjs seq film.html "$W" 0 15.2 4 & node tools/glrender.cjs seq film.html "$W" 15.2 30.4 4 & wait
ls "$W" | wc -l
echo FRAMES_DONE
