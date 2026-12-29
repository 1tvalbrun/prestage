#!/bin/zsh
# Encodes a counterpart's idle-loop master into the four web videos that lib/portraits.ts
# (counterpartVideo) expects, plus its first frame for the still. The master must be a finished
# seamless loop; it is not recut. Needs ffmpeg with libsvtav1 and libx264.
#
#   scripts/counterpart-video/encode.sh <master.mp4> <name>     (e.g. valeria-castillo)
#
# Writes public/videos/counterparts/<name>-{1920,960}.{webm,mp4} and <name>-frame0-1920.png in the
# current directory. Save that PNG as public/images/counterparts/<name>.jpg at the same JPEG
# quality as the other portraits (their quantization tables are Photoshop's, about IJG 95), so the
# still and the video's first frame are the same image. Then re-fit the crop in lib/portraits.ts.
#
# The transfer is tagged sRGB (the master is BT.709): browsers then draw the video with the same
# tone curve as the JPEG still, so the poster → video handoff has no brightness step (tagged BT.709,
# Chrome drew the video about 5/255 brighter than the still). setparams tags the frames themselves;
# ffmpeg passes the input frames' tags through, overriding a -color_trc output option.
# AV1: no temporal filter, which otherwise smooths grain between keyframes and makes the loop
# point (a fresh keyframe) differ more from the frame before it. H.264 960: no macroblock-tree,
# for the same reason. Levels are pinned to match the codec strings in lib/portraits.ts.
set -euo pipefail
master=$1 name=$2
out=${0:A:h}/../../public/videos/counterparts
mkdir -p $out
common=(-an -fps_mode passthrough -color_primaries bt709 -colorspace bt709 -color_range tv -pix_fmt yuv420p)
for width av1_crf h264_crf h264_level h264_extra in 1920 26 19 4.0 "" 960 28 20 3.1 "mbtree=0"; do
  ffmpeg -hide_banner -loglevel error -y -i $master -vf "scale=$width:-2:flags=lanczos,setparams=color_trc=iec61966-2-1" $common \
    -c:v libsvtav1 -preset 3 -crf $av1_crf -g 48 -svtav1-params enable-tf=0 -cues_to_front 1 -f webm $out/$name-$width.webm
  ffmpeg -hide_banner -loglevel error -y -i $master -vf "scale=$width:-2:flags=lanczos,setparams=color_trc=iec61966-2-1" $common \
    -c:v libx264 -preset veryslow -crf $h264_crf -profile:v high -level:v $h264_level -g 48 -keyint_min 48 \
    ${h264_extra:+-x264-params} ${h264_extra:+$h264_extra} -movflags +faststart $out/$name-$width.mp4
done
ffmpeg -hide_banner -loglevel error -y -i $master -frames:v 1 \
  -vf "scale=1920:-2:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24" $name-frame0-1920.png
ls -l $out/$name-*
