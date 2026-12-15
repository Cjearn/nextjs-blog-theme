---
name: video-3d-explainer
description: Fait une vidéo courte verticale (Reels, TikTok, Shorts) en 3D motion design, avec voix off anglaise Higgsfield et sous-titres mot par mot, rendue en Remotion + three.js à partir du canevas costco-video/. Utiliser quand l'utilisateur veut « une vidéo comme celle de Costco », une explication business/argent animée en 3D, une « partie 2 » de la série Hidden Economics, ou une vidéo 3D motion design avec voix off et sous-titres.
---

# Vidéo 3D explicative (série « Hidden Economics »)

Le canevas validé par l'utilisateur est dans `costco-video/` (vidéo de référence :
`costco-video/out/costco-hidden-economics.mp4`, 38 s, 1080×1920). On repart de ce
canevas pour chaque nouvelle vidéo : on copie le dossier, on change la voix, les
mots-clés, les scènes et les chiffres. On garde le style.

Réponds à l'utilisateur en français. La voix off et les textes de la vidéo sont en anglais.

## Étape 1 : tendances et sujet
1. Recherches web gratuites (WebSearch, mode standard, plusieurs en parallèle) :
   actualité business de la semaine, chiffres surprenants, formats qui marchent.
   Les outils vidIQ d'analyse de tendances coûtent des crédits (5 à 10) : demande
   avant de les utiliser.
2. Format gagnant : « ce business a l'air de vivre de X, mais il gagne surtout
   grâce à Y ». Accroche dans la première phrase et première image en mouvement.
3. Propose 3 à 5 sujets dans un tableau (pourquoi maintenant, potentiel). Recommande-en un.
4. **Vérifie chaque chiffre** avec une source datée (de préférence le communiqué de
   résultats de l'entreprise). Aucun chiffre inventé.

## Étape 2 : script
- 80 à 95 mots ≈ 37 à 45 s avec la voix Holden (environ 2,4 mots/s en anglais).
- Structure : accroche choc → question → 3 ou 4 beats courts avec un chiffre chacun
  → relance (« But here's the trick. ») → révélation → dernière phrase qui renvoie
  à l'accroche (boucle).
- Montre le script, les sources et le coût, puis attends le feu vert avant la voix.

## Étape 3 : voix off (Higgsfield)
- `estimate_audio_cost` puis `generate_audio` avec `model: seed_audio`,
  `voice_type: preset`, voix **Holden** `3c9d6053-6334-592c-8997-4e325286af3f`
  (choix validé). Environ 3,4 crédits pour 90 mots. `use_unlim: false` sauf avis contraire.
- `jobs_wait` jusqu'à `all_terminal`.
- Le fichier est sur `d8j0ntlcm91z4.cloudfront.net`. Si le téléchargement est refusé,
  passe la session sur l'environnement **nextjs-blog-theme-higgsfield**
  (`get_environment` puis `switch_environment`, mode `network_only`) : il autorise ce
  serveur et Hugging Face.
- Enregistre la voix en `public/vo.wav` et mesure-la avec `ffprobe`.

## Étape 4 : timings des mots
```bash
pip install --break-system-packages -q faster-whisper
HF_HUB_DISABLE_XET=1 python3 -I scripts/words.py public/vo.wav src_words.json
```
- `HF_HUB_DISABLE_XET=1` est obligatoire (le serveur Xet de Hugging Face est bloqué).
- **Pas d'`initial_prompt`** : il fait sauter la première phrase et invente des mots.
- Whisper ajoute parfois un « And » au début, et coupe « $1.50 » ou « two-thirds » en
  deux mots. `WORDS` dans `Video.tsx` gère déjà ces cas ; ajoute-en d'autres si besoin.

## Étape 5 : adapter le canevas (`src/Video.tsx`)
Copie le projet : `cp -r costco-video <nouveau-sujet>-video` (sans `node_modules`,
puis `npm i`). À modifier :
- `VO_END` = durée de la voix.
- `KEY` = mots surlignés en jaune dans les sous-titres (chiffres, noms, mots forts).
- `SCENES` = débuts des scènes en secondes, calés sur le premier mot de chaque beat ;
  `BG` = un dégradé de fond par scène.
- `Scene3D` : un bloc `si === n` par scène, avec la caméra (`cam`, `look`) et les objets.
  Les objets apparaissent au temps exact de leur mot : `pop(t, motStart)`,
  `prog`, `easeOut`, `backOut`.
- `Overlays` : gros chiffres `<Big>`, étiquettes `<Chip>`, ligne de source à la fin.

Briques 3D réutilisables (toutes en primitives, aucun fichier externe) : `Cart`
(mascotte caddie avec yeux et clignement), `HotDog`, `Coin`, `Padlock`, `Warehouse`,
`Card` (texture dessinée en canvas), `Gate`, `Hook`, `Pie` (part qui grandit),
`Sparkle`, `Shadow`. Crée de nouveaux objets de la même façon (RoundedBox, capsules,
cylindres, tores, MeshStandardMaterial).

Règles de cadrage (caméra fov 35 à z≈12) :
- Zone visible ≈ 4,3 unités de large sur 7,6 de haut : garde les objets sous 3,5 de large.
- Les objets 3D vont entre y = −1,8 et +1,2 (milieu de l'écran).
- Le haut (y ≈ 280 à 620 px) est réservé aux chiffres et étiquettes, le bas
  (y ≈ 1500 px) aux sous-titres.
- Un changement visuel toutes les 3 à 6 s, et une transition en cercle entre les scènes (`Wipe`).
- Pas de logo de marque : seulement le nom dans les textes, et des objets génériques.

## Étape 6 : contrôle puis rendu
```bash
node scripts/stills.mjs 0.5 5 10 15 20 25 30 35     # images clés en demi-taille dans out/stills
ffmpeg -pattern_type glob -i 'out/stills/f*.jpg' -vf "scale=270:-1,tile=8x1" out/sheet.jpg
npx remotion render Costco out/<nom>.mp4 --concurrency=4 --codec=h264 --crf=19 --audio-codec=aac
```
- Regarde la planche (outil Read) et corrige les cadrages, les chevauchements et les
  objets hors champ avant le rendu complet (environ 1 min 30 pour 38 s).
- `remotion.config.ts` utilise déjà le Chromium installé et le rendu WebGL `angle`.
- Vérifie le MP4 : durée = voix + 0,8 s, piste AAC présente, quelques images de transition.

## Étape 7 : livraison
- Envoie le MP4 (SendUserFile, `display: render`).
- Donne le coût Higgsfield exact (outil `transactions`), une légende prête à poster
  (accroche, 2 lignes de contexte, CTA, 5 à 8 hashtags) et une idée de musique de fond
  libre de droits (à environ 10–15 % du volume).
- Commit sur la branche de travail : le projet et le MP4 final, sans `node_modules`
  ni les images de contrôle (voir `.gitignore`).
