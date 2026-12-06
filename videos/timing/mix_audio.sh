#!/bin/bash
# SFX only (no voice, no music) -> stereo, ~-16 LUFS
set -e
ffmpeg -y -v error -i sfx.wav -filter_complex "[0:a]aresample=48000,apad=whole_dur=106,pan=stereo|c0=c0|c1=c0,channelsplit[l][r];[r]adelay=12[rd];[l][rd]join=inputs=2:channel_layout=stereo,loudnorm=I=-16:TP=-1.2:LRA=11,alimiter=limit=0.9[a]" -map "[a]" -ar 48000 -t 106 mix.wav
