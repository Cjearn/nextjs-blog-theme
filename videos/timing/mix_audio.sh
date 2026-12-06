#!/bin/bash
# voice + looped music bed (ducked) + SFX -> mix.wav (48 kHz stereo, ~-14 LUFS)
set -e
D=112
ffmpeg -y -v error -i remotion/public/voice.mp3 -stream_loop 2 -i music_src.mp3 -i sfx.wav -filter_complex "
[0:a]aresample=48000,highpass=f=80,deesser=i=0.4,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=3,highshelf=f=10000:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=8,pan=stereo|c0=c0|c1=c0,apad=whole_dur=$D,asplit=3[v][sc1][sc2];
[1:a]aresample=48000,atrim=0:$D,highpass=f=35,equalizer=f=2800:t=q:w=1.5:g=-5,volume=0.4,afade=t=in:d=0.4,afade=t=out:st=109:d=3,apad[m];
[m][sc1]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350:makeup=1[md];
[2:a]aresample=48000,apad=whole_dur=$D,volume=0.5,pan=stereo|c0=c0|c1=c0,channelsplit[sl][sr];[sr]adelay=12[srd];[sl][srd]join=inputs=2:channel_layout=stereo[s];
[s][sc2]sidechaincompress=threshold=0.06:ratio=3:attack=10:release=200[sd];
[v][md][sd]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9,alimiter=limit=0.9[a]" -map "[a]" -ar 48000 -t $D mix.wav
