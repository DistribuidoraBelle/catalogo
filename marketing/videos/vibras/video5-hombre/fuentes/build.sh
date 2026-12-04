#!/bin/bash
# Video 5: segments joined with a white flash (xfade fadewhite 0.35) + outro, then watermark + mix2.wav
set -e
cd "$(dirname "$0")"
X=0.35
d(){ ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
L1=$(d cut/seg_king.mp4); L2=$(d cut/seg_gold.mp4); L3=$(d cut/seg_msky.mp4)
O1=$(python3 -c "print($L1-$X)"); O2=$(python3 -c "print($L1+$L2-2*$X)"); O3=$(python3 -c "print($L1+$L2+$L3-3*$X)")
L4=$(d cut/seg_verde.mp4); O4=$(python3 -c "print($L1+$L2+$L3+$L4-4*$X)")
echo "offsets $O1 $O2 $O3 $O4"
ffmpeg -nostdin -v error -y -i cut/seg_king.mp4 -i cut/seg_gold.mp4 -i cut/seg_msky.mp4 -i cut/seg_verde.mp4 -i cut/m_outro.mp4 -filter_complex \
"[0][1]xfade=transition=fadewhite:duration=$X:offset=$O1[a];[a][2]xfade=transition=fadewhite:duration=$X:offset=$O2[b];[b][3]xfade=transition=fadewhite:duration=$X:offset=$O3[c];[c][4]xfade=transition=fadewhite:duration=$X:offset=$O4,format=yuv420p[v]" \
-map "[v]" -c:v libx264 -crf 17 -r 30 video_nosound.mp4
python3 mix2.py
ffmpeg -nostdin -v error -y -i video_nosound.mp4 -i ../vib/wm2.png -i mix2.wav -filter_complex "[0][1]overlay=0:0,format=yuv420p[v];[2:a]alimiter=limit=0.7:level=disabled:attack=0.5:release=40,aresample=192000,alimiter=limit=0.75:level=disabled,aresample=48000[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset slow -c:a aac -b:a 192k -shortest -movflags +faststart vibras5_final.mp4
d vibras5_final.mp4
