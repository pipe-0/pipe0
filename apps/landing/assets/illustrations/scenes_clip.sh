#!/bin/sh
# Turns one image-to-video take of a level picture (scenes_fal.md, "Level
# clips") into the clip the site runs once over the still:
# public/media/website/illustrations/scene-<name>.mp4.
#
#   sh scenes_clip.sh <name> <take.mp4> [first frame] [last frame]
#
# <name> is the still's, as in scene-<name>.webp, which must exist: the clip
# is fitted to it.
#
# The page shows the still, lays the clip over it while it runs, and shows
# the still again. So the clip has to start and end as the still, exactly,
# and its backdrop has to be the white of the card it lies on:
#   1. The take is scaled to the still's size. It was made from the still's
#      own crop, so it registers with it.
#   2. colorlevels: a take comes back a shade darker than the frame it was
#      given, backdrop and all. WHITE is its backdrop's own value (as a
#      fraction of 255, measured where the still is white) and becomes the
#      white point, which also brings the objects back to the still's tone.
#   3. lutrgb: a straight knee sends what is left of the backdrop to white,
#      in the take and in the still alike (the still's own backdrop reads
#      253): everything from KNEE's second value up is white, and nothing
#      below its first is touched. Not the stills' `curves` knee: that one
#      is a spline, and it bends the middle tones along with the top (a
#      take's red fell from 186 to 166), which the take already has from
#      the still it was made from.
#   4. blend: the clip is the still, and on it the take, as far as two
#      measures allow.
#      In time: over the first and the last FADE frames the take comes in
#      and goes out, so frame one and the last frame are the still itself,
#      and whatever the model changed in a highlight arrives and leaves
#      unseen.
#      In space: over the outer EDGE pixels the take fades out. Nothing in
#      the still reaches that far, so only what moves out there is touched:
#      an envelope that slides off the belt dissolves before the picture's
#      edge, where it would otherwise be cut by a box nobody can see. (At
#      14 the cut shows; at 40 an envelope lying near the edge is a little
#      paler at its foot, which does not.)
#
# The optional frame numbers cut the take (counted from 0, the last one
# included): a take often holds still at its start or its end.
#
# The transfer is tagged sRGB, not BT.709 (setparams: the encoder takes the
# tags from the frames). A browser that manages a video's colour by its
# tags then draws it as it draws the still it lies on.
set -e
NAME="$1"
IN="$2"
HERE="$(dirname "$0")"
OUT="$HERE/../../public/media/website/illustrations"
STILL="$OUT/scene-$NAME.webp"
WHITE="${WHITE:-0.9906}"
KNEE="${KNEE:-246 253}"
FADE="${FADE:-8}"
EDGE="${EDGE:-40}"
CRF="${CRF:-24}"
TMP="$(mktemp -d)"

ffmpeg -y -loglevel error -i "$STILL" "$TMP/still.png"
SIZE="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$TMP/still.png")"
W="${SIZE%x*}"
H="${SIZE#*x}"
FRAMES="$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$IN")"
FIRST="${3:-0}"
LAST="${4:-$((FRAMES - 1))}"
N="$((LAST - FIRST))"

FROM="${KNEE% *}"
TO="${KNEE#* }"
LIFT="if(lte(val,$FROM),val,min(255,$FROM+(val-$FROM)*(255-$FROM)/($TO-$FROM)))"
LIFT="lutrgb=r='$LIFT':g='$LIFT':b='$LIFT'"

# How much of the take a pixel shows, 0 to 1: by the frame, and by how far
# it is from the picture's edge. Both ease in and out.
T="clip(min(N,$N-N)/$FADE,0,1)"
E="clip(min(min(X,W-1-X),min(Y,H-1-Y))/$EDGE,0,1)"
K="($T*$T*(3-2*$T)*$E*$E*(3-2*$E))"
ffmpeg -y -loglevel error -i "$IN" -loop 1 -i "$TMP/still.png" -filter_complex "\
[0:v]trim=start_frame=$FIRST:end_frame=$((LAST + 1)),setpts=PTS-STARTPTS,\
scale=${W}:${H}:flags=lanczos,\
colorlevels=rimax=$WHITE:gimax=$WHITE:bimax=$WHITE,$LIFT,format=gbrp[take];\
[1:v]$LIFT,format=gbrp[still];\
[take][still]blend=all_expr='B+(A-B)*$K':shortest=1,\
scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,\
setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1" \
  -c:v libx264 -preset veryslow -crf "$CRF" -movflags +faststart -an \
  "$OUT/scene-$NAME.mp4"
rm -r "$TMP"
ls -l "$OUT/scene-$NAME.mp4"
