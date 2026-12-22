#!/bin/zsh
# draw.html의 그림을 webp로 뽑는다 — ./draw.sh (전부) 또는 ./draw.sh pasta1 sweet (골라서)
set -e
cd "${0:A:h}"
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
pics=("$@"); (( $# )) || pics=(table pasta{,1,2,3,4,5} sweet{,1,2,3,4,5,6} steak{,1,2,3,4,5})
draw() {
  "$chrome" --headless --user-data-dir="$tmp/$1" --hide-scrollbars --default-background-color=00000000 \
    --window-size=800,600 --screenshot="$tmp/$1.png" "file://$PWD/draw.html?p=$1" 2>/dev/null
  cwebp -quiet -q 80 -alpha_q 80 "$tmp/$1.png" -o "$1.webp"
}
i=0
for p in $pics; do draw $p & (( ++i % 4 )) || wait; done  # 네 장씩 동시에
wait
