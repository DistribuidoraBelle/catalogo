#!/bin/bash
cd "$(dirname "$0")"
for s in in_1 sc_am sc_dive sc_amf out_1 in_2 sc_pm sc_elix sc_rebel sc_night sc_pmf out_2; do
 case $s in in_*) c=cues_in${s#in_};; out_*) c=cues_out${s#out_};; sc_*) c=cues_${s#sc_};; esac
 END=$(python3 -c "import json;print(json.load(open('$c.json'))['end'])"); N=$(python3 -c "import math;print(math.ceil($END*30/1.15))")
 D=seg_$s; rm -rf $D; mkdir -p $D; q=$(( (N+3)/4 ))
 for k in 0 1 2 3; do a=$((k*q)); b=$(( (k+1)*q )); [ $b -gt $N ] && b=$N; SPD=1.15 IDX=$s.html OUT=$PWD/$D node rend4.js $PWD x $a-$b > /dev/null 2>&1 & done; wait
 # rend3 writes into $dir/frames with IDX relative to dir -> handled below
 echo "$s $N $(ls $D 2>/dev/null | wc -l)"
done
