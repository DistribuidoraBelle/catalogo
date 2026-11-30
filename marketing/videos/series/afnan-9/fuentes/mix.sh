#!/bin/bash
# usage: mix.sh PART  (1|2)
cd "$(dirname "$0")"; P=$1
if [ $P = 1 ]; then SEGS="in_1:i1 sc_am:am sc_dive:dive sc_amf:amf out_1:o1"; MUS=mus_p1.mp3; MSS=0; MEND=54.05; else SEGS="in_2:i2 sc_pm:pm sc_elix:elix sc_rebel:rebel sc_night:night sc_pmf:pmf out_2:o2"; MUS=mus_p2.mp3; MSS=1.0; MEND=82.2; fi
rm -f list_$P.txt vl_$P.txt; TOT=0
for x in $SEGS; do s=${x%%:*}; v=${x##*:}; N=$(ls seg_$s | wc -l); D=$(python3 -c "print($N/30)")
 ffmpeg -nostdin -loglevel error -y -i voz/$v.mp3 -af "atempo=1.2075,adelay=217|217,highpass=f=70,treble=g=-2:f=7000,acompressor=threshold=-24dB:ratio=2.5:attack=8:release=200,apad" -t $D -ar 48000 -ac 1 vs_$s.wav
 echo "file 'vs_$s.wav'" >> vl_$P.txt
 ffmpeg -nostdin -loglevel error -y -framerate 30 -i seg_$s/f%04d.jpg -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 30 sv_$s.mp4
 echo "file 'sv_$s.mp4'" >> list_$P.txt; TOT=$(python3 -c "print($TOT+$D)")
done
ffmpeg -nostdin -loglevel error -y -f concat -safe 0 -i vl_$P.txt -c copy vcat_$P.wav
L=$(ffmpeg -nostdin -i vcat_$P.wav -af ebur128 -f null - 2>&1 | awk '/I:/{v=$2} END{print v}'); G=$(python3 -c "print(-16-($L))")
ffmpeg -nostdin -loglevel error -y -i vcat_$P.wav -af "volume=${G}dB,alimiter=limit=0.8" -ac 2 v_$P.wav
TEMPO=$(python3 -c "print(max(0.5,min(2.0,($MEND-$MSS)/($TOT-0.35))))")
MV=$(ffmpeg -nostdin -ss $MSS -i $MUS -af volumedetect -f null - 2>&1 | awk '/mean_volume/{print $5}'); MG=$(python3 -c "print(-29-($MV))")
ffmpeg -nostdin -loglevel error -y -ss $MSS -i $MUS -af "atempo=$TEMPO,volume=${MG}dB,apad" -t $TOT -ar 48000 -ac 2 m_$P.wav
ffmpeg -nostdin -loglevel error -y -i m_$P.wav -i v_$P.wav -filter_complex "[0][1]sidechaincompress=threshold=0.05:ratio=2.5:attack=20:release=800[mm];[mm][1]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]" -map "[a]" mix_$P.wav
ffmpeg -nostdin -loglevel error -y -f concat -safe 0 -i list_$P.txt -c copy vid_$P.mp4
ffmpeg -nostdin -loglevel error -y -i vid_$P.mp4 -i mix_$P.wav -c:v libx264 -preset slow -crf 20 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart liga_parte$P.mp4
echo "part $P tot $TOT tempo $TEMPO"; ffprobe -v error -show_entries format=duration -of csv=p=0 liga_parte$P.mp4
