#!/bin/bash
# Approval scene render: two browsers render half each (4 sub-frames per frame, accumulated in the page), then frames + audio -> mp4.
set -e
cd "$(dirname "$0")/.."
W="$1"; mkdir -p "$W"
curl -s -o /dev/null localhost:8770/open.html || { python3 -m http.server 8770 >/dev/null 2>&1 & sleep 1; }
node tools/glrender.cjs seq open.html "$W" 0 3.3 4 & node tools/glrender.cjs seq open.html "$W" 3.3 6.6 4 & wait
ls "$W" | wc -l
echo FRAMES_DONE
