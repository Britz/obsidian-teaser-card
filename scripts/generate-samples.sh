#!/usr/bin/env bash
# Regenerate the synthetic sample images used by the vault-teaser-card demo pages.
# Synthetic (ImageMagick native gradients + draw) — no third-party content, safe to
# commit. Requires `magick`. Run inside the devcontainer.
#
# These are deliberately *motif* tiles (a sunrise, a hall, a night camp, a workshop)
# with strong light/dark contrast and busy detail — so the card's gradient overlay,
# hover-zoom and scroll-parallax, and above all the legibility of the overlaid title
# over a real image, can actually be judged. No text is baked in: the plugin draws
# the title itself.
#
# Portrait 5:7 (taller than the 4:5 tile) so cover-crop leaves vertical travel for
# the parallax (D6). ImageMagick's SVG gradient support is unreliable, so every scene
# is built from native `gradient:` / `radial-gradient:` layers and `-draw` polygons.
set -euo pipefail
cd "$(dirname "$0")/../vault-teaser-card/images"

W=1000
H=1400

# A warm radial "light source" screened onto the scene: only its bright centre adds
# light (black edges contribute nothing under `screen`), giving a soft glow/bloom.
# glow <base> <out> <cx> <cy> <radius> <color>
glow() {
  magick "$1" \
    \( -size "${W}x${H}" -define "gradient:center=$3,$4" -define "gradient:radii=$5,$5" \
       "radial-gradient:$6-black" \) \
    -compose screen -composite "$2"
}

# Scatter <n> bright dots (stars / sparks) into a draw string, within a y-band.
scatter() {
  local n="$1" ymin="$2" ymax="$3" color="$4" rmax="$5" out=""
  for ((i = 0; i < n; i++)); do
    local x=$((RANDOM % W)) y=$((ymin + RANDOM % (ymax - ymin))) r=$((1 + RANDOM % rmax))
    out+="fill $color circle $x,$y $((x + r)),$y "
  done
  printf '%s' "$out"
}

# ── 1) about — sunrise over layered ridges ───────────────────────────────────
magick -size "${W}x${H}" "gradient:#ffd9a0-#1c2b57" about_base.png
glow about_base.png about_glow.png 500 470 460 '#ffcaa0'
magick about_glow.png \
  -draw "fill #34466f polygon 0,830 160,770 330,810 500,730 690,800 860,750 1000,805 1000,1400 0,1400" \
  -draw "fill #243150 polygon 0,985 190,915 370,975 545,895 725,965 905,905 1000,955 1000,1400 0,1400" \
  -draw "fill #121a30 polygon 0,1150 210,1065 430,1140 630,1045 830,1125 1000,1065 1000,1400 0,1400" \
  -draw "fill #0c1224 polygon 470,1120 500,1040 530,1120" \
  -draw "fill #0c1224 polygon 690,1100 715,1035 740,1100" \
  -draw "fill #0c1224 polygon 250,1150 272,1090 294,1150" \
  teaser-about.png

# ── 2) museum — pillared hall with a light shaft ─────────────────────────────
magick -size "${W}x${H}" "gradient:#2b3340-#0c0f15" museum_base.png
glow museum_base.png museum_glow.png 500 140 720 '#9fb6d8'
# bright shaft from the upper centre, then alternating columns with lit edges.
magick museum_glow.png \
  -fill 'rgba(225,235,255,0.10)' -draw "polygon 430,0 570,0 760,1400 240,1400" \
  -fill '#10141c' \
  -draw "rectangle 70,150 180,1240" -draw "rectangle 300,150 410,1240" \
  -draw "rectangle 590,150 700,1240" -draw "rectangle 820,150 930,1240" \
  -fill 'rgba(170,190,225,0.16)' \
  -draw "rectangle 70,150 92,1240" -draw "rectangle 300,150 322,1240" \
  -draw "rectangle 590,150 612,1240" -draw "rectangle 820,150 842,1240" \
  -fill '#141925' \
  -draw "rectangle 40,120 210,160" -draw "rectangle 270,120 440,160" \
  -draw "rectangle 560,120 730,160" -draw "rectangle 790,120 960,160" \
  -fill '#090c12' -draw "rectangle 0,1240 1000,1400" \
  teaser-museum.png

# ── 3) events — night camp with a bonfire ────────────────────────────────────
magick -size "${W}x${H}" "gradient:#0a0f26-#241a2e" events_base.png
magick events_base.png -draw "$(scatter 90 40 760 white 2)" events_stars.png
glow events_stars.png events_fire1.png 500 1190 360 '#ff7a2a'
glow events_fire1.png events_fire2.png 500 1200 170 '#ffd98a'
magick events_fire2.png \
  -draw "fill #0c0f1e polygon 120,1210 250,940 380,1210" \
  -draw "fill #0c0f1e polygon 300,1230 470,980 640,1230" \
  -draw "fill #0c0f1e polygon 600,1215 760,955 920,1215" \
  -draw "fill #06080f rectangle 0,1230 1000,1400" \
  -draw "$(scatter 40 980 1180 '#ffce7e' 2)" \
  teaser-events.png

# ── 4) shop — warm workshop with hanging wares ───────────────────────────────
magick -size "${W}x${H}" "gradient:#3a2a1a-#0e0904" shop_base.png
glow shop_base.png shop_glow.png 500 360 520 '#f3b25a'
magick shop_glow.png \
  -fill '#1b120a' \
  -draw "line 160,0 160,470" -draw "line 340,0 340,560" -draw "line 520,0 520,430" \
  -draw "line 680,0 680,600" -draw "line 850,0 850,500" \
  -draw "ellipse 160,500 26,46 0,360" -draw "ellipse 520,460 22,40 0,360" \
  -draw "ellipse 850,530 24,42 0,360" \
  -draw "rectangle 320,560 360,650" -draw "rectangle 660,600 700,700" \
  -fill '#160f08' -draw "rectangle 0,820 1000,860" \
  -fill '#221710' \
  -draw "roundrectangle 120,690 250,820 10,10" -draw "roundrectangle 430,700 560,820 10,10" \
  -draw "roundrectangle 740,710 880,820 10,10" \
  -fill '#0c0804' -draw "rectangle 0,1180 1000,1400" \
  -fill '#1d140c' \
  -draw "roundrectangle 110,1010 300,1180 8,8" -draw "roundrectangle 410,1010 600,1180 8,8" \
  -draw "roundrectangle 710,1010 900,1180 8,8" \
  teaser-shop.png

rm -f about_base.png about_glow.png museum_base.png museum_glow.png \
      events_base.png events_stars.png events_fire1.png events_fire2.png \
      shop_base.png shop_glow.png

# Flatten to 8-bit and strip metadata — committed demo assets, not masters.
for f in teaser-about teaser-museum teaser-events teaser-shop; do
  magick "$f.png" -depth 8 -strip "$f.png"
done

echo "Wrote: teaser-about.png teaser-museum.png teaser-events.png teaser-shop.png"
