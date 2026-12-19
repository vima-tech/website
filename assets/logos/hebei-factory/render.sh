#!/usr/bin/env bash
# 把 lockup.html 逐帧截图，合成关于页用的河北工厂网动图（浅色、深色各一张）。
# 依赖：google-chrome（无头模式）、ImageMagick 7（magick）。
# 用法：assets/logos/hebei-factory/render.sh   → 输出到 public/images/hebei-factory-lockup{,-light}.webp
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$HERE/../../../public/images"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

STEP=40                # 动作段每帧 40ms（25 帧/秒）
ACTIVE=2100            # 动作段时长，与 Logo.tsx 的 ACTIVE 一致
PERIOD=8000            # 一轮 8 秒，与 Logo.tsx 的 LOGO_LOOP_PERIOD 一致
HEIGHT=120             # 输出图高（像素），页面上显示 34px 高

shot() { # $1=主题 $2=毫秒 $3=序号
  local prof="$WORK/prof-$1-$3"
  google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --user-data-dir="$prof" --default-background-color=00000000 \
    --force-device-scale-factor=5 --window-size=200,48 \
    --screenshot="$WORK/$1-$(printf %03d "$3").png" \
    "file://$HERE/lockup.html?t=$2&theme=$1" >/dev/null 2>&1
  rm -rf "$prof"
}
export -f shot; export WORK HERE

for theme in light dark; do
  i=0; jobs=()
  for ((t = 0; t < ACTIVE; t += STEP)); do jobs+=("$theme $t $i"); i=$((i + 1)); done
  jobs+=("$theme $ACTIVE $i")   # 最后一帧：静止状态
  printf '%s\n' "${jobs[@]}" | xargs -P 4 -L 1 bash -c 'shot "$0" "$1" "$2"'
done

# 所有帧（两种主题）取同一个内容外框，四周留 10px
box="$(magick "$WORK"/*.png -background none -layers merge -trim -format '%wx%h%X%Y' info:)"
read -r w h x y <<<"$(echo "$box" | sed -E 's/([0-9]+)x([0-9]+)\+([0-9]+)\+([0-9]+)/\1 \2 \3 \4/')"
crop="$((w + 20))x$((h + 20))+$((x - 10))+$((y - 10))"

frames=$(( (ACTIVE + STEP - 1) / STEP ))
hold=$(( (PERIOD - frames * STEP) / 10 ))   # 静止帧时长，单位 1/100 秒
for theme in light dark; do
  # 深色主题用浅色字，文件名沿用 vima-logo-light 的叫法
  if [ "$theme" = dark ]; then name=hebei-factory-lockup-light.webp; else name=hebei-factory-lockup.webp; fi
  magick -delay $((STEP / 10)) $(ls "$WORK/$theme"-*.png | head -n "$frames") \
         -delay "$hold" "$(ls "$WORK/$theme"-*.png | tail -n 1)" \
         -crop "$crop" +repage -resize "x$HEIGHT" -loop 0 \
         -quality 90 -define webp:alpha-quality=95 "$OUT/$name"
  echo "$OUT/$name"
done
