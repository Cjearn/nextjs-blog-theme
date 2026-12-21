---
name: video-pro
description: Créer une vidéo motion design de niveau professionnel (HyperFrames et/ou Remotion) sur n'importe quel sujet, d'après une vidéo modèle fournie par l'utilisateur. À utiliser pour toute nouvelle vidéo, tout restyle, ou toute reprise du projet chantier-video/.
---

# Vidéo motion design pro, d'après un modèle

L'utilisateur a jugé le premier rendu « trop amateur ». Le modèle qu'il fournit est LA référence : le copier en style et en rythme, pas l'interpréter.

## 1. Économiser les tokens (priorité absolue)
- Vidéo modèle : UNE planche de 8 à 12 images, jamais image par image.
  `ffmpeg -v error -i modele.mp4 -vf "fps=N,scale=480:-1,tile=4x3" -frames:v 1 planche.jpg` (N = 12/durée).
  Si une transition précise compte : une 2e planche serrée sur 1 s seulement.
- Poser UNE question groupée avant de coder (ce qui ne plaît pas, format, durée, contenu). Puis travailler sans interruption.
- Lire les fichiers par extraits (`grep`, `sed -n`), ne pas relire ce qui est connu.
- Une seule boucle de vérification : planche de 8 images du rendu, corrections groupées, rendu final.
- Réponses courtes. Pas de long récapitulatif.

## 2. Analyse du modèle (avant tout code)
Écrire une fiche de 10 lignes max, puis s'y tenir :
- palette exacte (prélever les couleurs : `ffmpeg ... -vf "crop=...,scale=1:1"` ou lecture de la planche),
- typographie (famille proche, graisses, tailles relatives, casse),
- rythme : durée moyenne d'un plan, type de transitions, vitesse des mouvements,
- style visuel : flat, 3D, photo, grain, ombres, profondeur, fond clair/sombre,
- densité de texte par écran, position des titres,
- mouvements caméra et courbes d'animation (rebond, ressort, ease-out net…).

## 3. Règles anti-amateur
- Peu de texte : un message par écran, 3 à 7 mots pour un titre. Chiffres gros, libellés petits.
- Hiérarchie nette : 1 élément dominant par plan, le reste secondaire.
- Animations : ease-out marqués (`power3/expo.out`), entrées décalées (stagger 0,04–0,08 s), sorties plus rapides que les entrées, jamais de linéaire sauf caméra lente.
- Toujours un mouvement de fond subtil (parallaxe, dérive caméra) : aucun plan figé.
- Transitions motivées (masque, glissement, zoom raccord), pas de fondus partout.
- Grille et marges constantes (safe area ≥ 6 %), alignements stricts.
- 2 polices max, 3–4 couleurs actives max, l'accent réservé à l'info clé.
- Pas de cartes « vitrées » partout, pas d'effets empilés, pas d'illustrations « jouet ».
- Son : prévoir les emplacements, caler les animations sur un tempo (ex. 120 BPM = 0,5 s).

## 4. HyperFrames : règles apprises
- Sous-compositions enveloppées dans `<template id="scene-template">`, styles DANS le template.
- Attributs obligatoires : `data-composition-id`, `data-width`, `data-height`, `data-start`, `data-duration` ; timelines dans `window.__timelines`.
- Pas de composition imbriquée dans une autre : éléments persistants = sous-composition séparée.
- Animer `x/y/xPercent/scale/opacity`, jamais `left/top/width`.
- État piloté par le temps : tween proxy `{t:0→durée}` + `modifiers` (les `onUpdate` sont sautés au seek).
- GSAP et toutes les libs en local (`vendor/`), aucun CDN.
- `npx hyperframes check` avant chaque rendu ; textes < 28 px = avertissement à éviter.
- Rendu : `npx hyperframes render -o out.mp4 -q delivery`, long (~8 min/45 s) → arrière-plan, log dans un fichier, attendre la fin sans sonder.
- Déterminisme : jamais `Date.now()`, `performance.now()`, `requestAnimationFrame`, ni aléatoire non semé.

## 5. Remotion : règles apprises
- Chrome : `REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- Tout dérivé de `useCurrentFrame()` ; `staticFile` pour les assets ; `<Audio>` seulement si le fichier existe.
- Paysage et vertical = deux compositions, layout déduit de largeur/hauteur.

## 6. Données et robustesse (réutilisable tous sujets)
- Contenu dans un JSON ; normalisation : bornes, troncature « … », échappement, états neutres si absent, rien d'inventé.
- Pagination des listes (3 lignes visibles max), tailles de titre adaptatives selon la longueur.
- Vérifier nowrap et largeurs sur les libellés courts (badges, statuts).
- Base existante réutilisable : `chantier-video/` (moteur, normalisation, lots, SRT, scripts de build HF).

## 7. Livraison
- Branche imposée par la session, commits en français, ne pas commiter `out/` ni `node_modules/`.
- MP4 du dépôt compressé (`-crf 22 -movflags +faststart`) ; rendu pleine qualité régénérable.
