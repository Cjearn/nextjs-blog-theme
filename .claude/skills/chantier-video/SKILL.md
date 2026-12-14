---
name: chantier-video
description: Modifier, restyler ou rendre les vidéos de rapport d'avancement de chantier (dossier chantier-video/, Remotion + HyperFrames, moteur isométrique partagé). À utiliser pour toute demande sur ces vidéos, un nouveau style d'après une vidéo modèle, ou un rendu.
---

# Vidéo de rapport de chantier : méthode et pièges connus

## Économiser les tokens (priorité)
- Vidéo modèle fournie : extraire 6 à 8 images sur UNE planche
  (`ffmpeg -i in.mp4 -vf "fps=1/5,scale=480:-1,tile=4x2" -frames:v 1 sheet.jpg`), ne jamais lire image par image.
- Demander en une phrase ce qui n'a pas plu avant de coder.
- Ne pas relire des fichiers déjà connus ; utiliser `grep`/`sed -n` ciblés.
- Une seule boucle de vérification : planche de 8 images, puis rendu final. Pas de captures répétées.
- Réponses courtes, pas de récapitulatif long.
- Garder l'existant (données, normalisation, timing, lots, SRT) ; ne refaire que le style.

## Architecture (ne pas réécrire)
- `src/engine/` : moteur TS pur → SVG en fonction de (projet, t, layout). Partagé Remotion/HF.
  - `normalize.ts` (bornes, troncature, états neutres), `timing.ts` (scènes, pages de 3), `layout.ts` (caméra, rectangles 16:9 et 9:16), `site.ts` (dessin), `iso.ts` (peintre par couches).
- Remotion : `src/ProjectProgress.tsx`, `src/Root.tsx`, scènes dans `src/scenes`, composants dans `src/components`.
- HyperFrames : `hyperframes/` ; généré par `npm run hf:build` (bundle du moteur, données, GSAP local).
- Données : `data/*.json` (copiées vers `src/data` par `npm run sync-data`).

## Pièges déjà rencontrés
- Remotion ne trouve pas Chrome : `REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- HyperFrames :
  - chaque sous-composition enveloppée dans `<template id="scene-template">`, styles DANS le template ;
  - animer des transforms (`xPercent`, `y`), jamais `left/top` ;
  - piloter la maquette par un tween proxy `{t:0→45}` avec `modifiers` (les `onUpdate` sautent au seek) ;
  - pas de composition imbriquée dans une autre (topbar = sous-composition à part) ;
  - `npx hyperframes check` avant tout rendu ; textes < 28 px = avertissement.
  - Rendu long (~8 min) : lancer en arrière-plan, log dans `out/`, attendre la fin sans sonder.
- Peintre : le sol de la ville doit être sous le terrain → clés de calque négatives pour terrain/piste/dalles.
- Textes : nowrap + largeur suffisante pour « EN COURS », libellés de cartes, ligne meta de l'intro ; taille du titre adaptative selon la longueur.
- Ne pas cacher le bâtiment avec les cartes ni le texte de fin (vérifier la caméra de l'outro).
- Teintes de zones discrètes (≈0.6) ; les photos de démo se font en mode `plain`.
- Déterminisme : jamais `Date.now()`, `performance.now()`, `requestAnimationFrame`.

## Retour utilisateur (1er rendu)
- Le style du premier rendu (iso sombre bleu nuit, cartes vitrées) n'a PAS plu.
- Prochaine version : suivre la vidéo modèle fournie par l'utilisateur.

## Livraison
- Branche de travail imposée par la session ; commit en français ; ne pas commiter `out/` ni `node_modules/`.
- Vidéo du dépôt compressée (`-crf 22`) dans `chantier-video/demo/`.
