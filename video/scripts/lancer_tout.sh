#!/bin/bash
set -e
cd "$(dirname "$0")"
python3 01_telecharger_donnees.py
python3 01b_satellite.py
python3 prep.py
python3 sfx.py
python3 render_all.py
echo "[med] TERMINE : $(pwd)/we-drained-the-mediterranean-v2.mp4"
