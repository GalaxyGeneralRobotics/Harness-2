#!/usr/bin/env bash
# Re-encode the supplementary videos for the project page (target: whole page <= ~100 MB).
# Usage: bash tools/encode.sh   (run from supp/webpage; sources in ../video)
set -u
cd "$(dirname "$0")/.."
SRC=../video
OUT=assets/video
mkdir -p $OUT/real $OUT/sim $OUT/tools $OUT/hero assets/poster
X264="-c:v libx264 -preset medium -pix_fmt yuv420p -movflags +faststart -an"
enc() { # src dst vf crf
  [ -s "$2" ] && return 0
  ffmpeg -v error -y -i "$1" -vf "$3" $X264 -crf "$4" "$2.tmp.mp4" && mv "$2.tmp.mp4" "$2" || echo "FAIL $1"
}
poster() { # video dst
  [ -s "$2" ] && return 0
  ffmpeg -v error -y -ss 0.5 -i "$1" -frames:v 1 -vf "scale=640:-2" -q:v 6 "$2"
}
# ---- real robot: all 30 trials, 4x speed, 1280x320, 20 fps ----
R=$SRC/real_videos_30_20261121
for task in PlugCharger:plug InsertKey:key FillEggHolder:egg; do
  d=${task%%:*}; s=${task##*:}
  for dir in "$R/$d"/*/; do
    b=$(basename "$dir"); res=${b%%_*}; n=$(echo "$b" | cut -d_ -f2)
    dst=$OUT/real/${s}_${res}_${n}.mp4
    enc "$dir/3cams.mp4" "$dst" "setpts=PTS/4,fps=20,scale=1280:320:flags=lanczos" 28
    poster "$dst" assets/poster/real_${s}_${res}_${n}.jpg
  done
done
# ---- real robot, pi0.5 baseline (100 teleop demos): all 30 trials, 8x speed, 1280x320, 20 fps ----
P5=$SRC/pi05_test_30_compressed
mkdir -p $OUT/real_pi05
# Trials are numbered in recording order (timestamp in the folder name); success counts follow Supp. Tab. 17.
for task in PlugCharger:plug InsertKey:key FillEggHolder:egg; do
  d=${task%%:*}; s=${task##*:}; i=0
  for dir in $(ls -d "$P5/$d"/*/ | awk -F/ '{split($(NF-1),a,"_"); print a[3]a[4]" "$0}' | sort | cut -d' ' -f2); do
    i=$((i+1)); n=$(printf %02d $i)
    dst=$OUT/real_pi05/${s}_trial_${n}.mp4
    enc "$dir/3cams.mp4" "$dst" "setpts=PTS/8,fps=20,scale=1280:320:flags=lanczos" 30
    poster "$dst" assets/poster/pi05_${s}_trial_${n}.jpg
  done
done
# ---- simulation (final 11-22 re-recordings, 1x) ----
S2=$SRC/sim_videos2-261122
for f in $S2/plug_in_charger/*.mp4 $S2/fill_egg_holder/*.mp4 $S2/store_tools_in_toolbox/*.mp4; do
  b=$(basename "$f" .mp4); dst=$OUT/sim/$b.mp4
  enc "$f" "$dst" "scale=1280:320:flags=lanczos" 37; poster "$dst" assets/poster/sim_$b.jpg
done
S1=$SRC/sim_videos1-261122
for f in $S1/*/*.mp4; do
  b=$(basename "$f" .mp4); dst=$OUT/sim/$b.mp4
  enc "$f" "$dst" "scale=1280:-2:flags=lanczos" 37; poster "$dst" assets/poster/sim_$b.jpg
done
# ---- vision-tool overlays ----
V=$SRC/vision_tools
for f in $V/plug_in_charger/*.mp4 $V/store_tools_in_toolbox/*.mp4; do
  b=$(basename "$f" .mp4); dst=$OUT/tools/$b.mp4
  enc "$f" "$dst" "scale=1440:-2:flags=lanczos" 29; poster "$dst" assets/poster/tools_$b.jpg
done
echo ENCODE_DONE
du -sh $OUT/* assets/poster
