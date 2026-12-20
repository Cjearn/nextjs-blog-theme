# Agent IA — explainer 60 s (HyperFrames)

Format : 1080×1920, 30 fps, 60 s. HTML, CSS, SVG et GSAP uniquement (GSAP est copié dans `assets/vendor/`, sans CDN).

## Fichiers
- `index.html` : la composition racine. Elle contient 7 chapitres, le grain, les sous-titres et les pistes audio.
- `compositions/s1.html` … `s7.html` : un fichier par chapitre (Hook, Objectif ×2, Plan, Outils, Vérification, Résultat).
- `compositions/cap-s1.html` … `cap-s7.html` : les sous-titres, calés mot par mot.
- `voiceover-timing.json` : le plan de timing de la voix (scènes et mots). Le timing est estimé tant que la vraie voix n'est pas enregistrée.
- `assets/audio/voiceover.wav` : **placeholder silencieux**. `ambience.wav` contient l'ambiance de pièce, `click_a/b.wav` les clics d'interface.
- `tools/build.py` : génère tout ce qui précède. Modifie le texte ou le timing dans ce script, puis relance `python3 tools/build.py`.
- `preview.html` : ouvre-le à côté de `agent-ia-explainer.mp4` pour lire la vidéo et sauter d'un chapitre à l'autre.

## Commandes
```bash
python3 tools/build.py
npx hyperframes lint
npx hyperframes check
npx hyperframes render -o agent-ia-explainer.mp4
```

## Remplacer le placeholder par la voix off française
1. Enregistre la voix (ElevenLabs ou micro) en suivant le script et `voiceover-timing.json`. Elle doit durer 60 s au maximum, et chaque phrase doit tomber dans la fenêtre de sa scène.
2. Exporte le fichier en `assets/audio/voiceover.mp3` (ou `.wav`).
3. Dans `tools/build.py`, remplace `assets/audio/voiceover.wav` par `assets/audio/voiceover.mp3` dans la balise `<audio id="voiceover">`. Supprime aussi la ligne qui écrit `voiceover.wav` en silence.
4. Recale les sous-titres sur la vraie voix :
   `npx hyperframes transcribe assets/audio/voiceover.mp3 --model small --language fr`
   Copie ensuite les `start` et `end` des mots obtenus dans `WORDS` (ou fais lire ce JSON par `plan_words()`).
5. Relance `python3 tools/build.py`, puis `npx hyperframes check` et `npx hyperframes render -o agent-ia-explainer.mp4`.
