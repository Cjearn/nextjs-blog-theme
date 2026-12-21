---
name: collage-reel
description: Crée une vidéo verticale (Reel, TikTok, Short) en animation collage éditoriale "façon Vox" à partir d'un texte ou d'un sujet. Photos d'archive libres de droits en papier déchiré ou détourées en sticker, textures papier et trame, caméra 2.5D en parallaxe, gros titres qui rebondissent, étiquettes rouges, transitions zoom (sans whoosh), voix off scène par scène, musique, sous-titres, master −14 LUFS, 1080×1920. Utiliser pour "fais-moi une vidéo comme ça" (collage, archives, Vox, histoire, explainer animé), "anime mon texte avec des images d'archive", "vidéo collage pour mon compte", "explainer historique en Reel".
---

# Collage Reel : animation collage éditoriale verticale

Le format : 10 à 40 s en 9:16, une scène toutes les 2 à 3 s. Chaque scène est
une composition de papiers superposés (fond d'archive, photos déchirées,
personnage détouré, gros titre, étiquette), et la caméra pousse lentement dedans
avec une parallaxe. Une voix off rapide (environ 150 mots/min) porte le récit.
Les scènes s'enchaînent par un zoom traversant avec un whoosh, jamais par une
coupe sèche.

Le moteur de rendu est `scripts/render.py` (Python, Pillow, numpy et ffmpeg). Il
transforme une spec JSON en MP4. Ton travail : écrire le script, trouver les
images, faire la voix, composer la spec, vérifier, livrer.

## 0. Prérequis (une fois)

```bash
python3 -c "import PIL, numpy" || pip install pillow numpy
which ffmpeg ffprobe
bash <skill>/scripts/fetch_fonts.sh   # Anton, Bebas, Abril Fatface… (sinon polices de secours)
```

Travaille dans un dossier projet dédié, par exemple `reel-<sujet>/`, avec
`assets/`, `vo/` et `spec.json`.

## 1. Brief (une seule question si nécessaire)

Il te faut : le **sujet ou le texte**, la **langue**, la **durée visée** (15 s par
défaut) et le **CTA de fin** (« lien en bio », « abonne-toi », « la suite
demain »…). Si l'utilisateur a donné un texte, garde ses mots. S'il a dit
« débrouille-toi », choisis toi-même et avance.

## 2. Script : 1 phrase = 1 scène

Compte environ 2,5 mots par seconde. Une scène dure 1,8 à 3 s, soit 5 à 8 mots.

Pour un format **promo ou outil** (celui du Reel d'origine), 4 temps sur 12 à 16 s :
1. **Hook (0–3 s)** : une affirmation choc avec la preuve à l'écran. « X a fait toute cette animation. »
2. **Mécanisme (3–7 s)** : 3 verbes en rafale. « Tu donnes ton texte, il trouve les images, construit chaque scène et l'anime. »
3. **Bénéfice (7–10 s)** : « Tu obtiens ça pour ton propre contenu. »
4. **CTA (10–14 s)** : « Le lien est dans mon profil. »

Pour un format **histoire ou explainer** (20 à 40 s) : un hook avec un fait
surprenant ou une question, puis 4 à 10 scènes « et puis / mais / alors », une
chute et un CTA.

Écris le script sous forme de tableau : n° de scène, phrase de VO, ce qu'on voit
(fond, éléments, titre, étiquette), et la requête d'image en anglais.

## 3. Images

Les sources, par ordre de préférence :
1. **Les fichiers de l'utilisateur.**
2. **Archives libres de droits, sans clé** :
   `python3 <skill>/scripts/fetch_images.py "Titanic 1912" -n 4 -o assets/s1`
   Le script cherche d'abord dans la **Library of Congress** (millions de photos
   d'archive, seulement celles marquées « No known restrictions on
   publication »), puis dans **Wikimedia Commons** (domaine public ou CC0). Fais
   tes requêtes en anglais, avec une époque ou une date. Le script écrit
   `credits.json`. `--source loc|commons` force une source. `--allow-by` accepte
   aussi les CC BY de Commons, à créditer alors dans la légende. Réseau
   nécessaire : `www.loc.gov`, `tile.loc.gov`, et en option `commons.wikimedia.org`
   et `upload.wikimedia.org`.
3. **Génération d'image** (ElevenLabs `creative_generate_image`, vidIQ
   `vidiq_image_generate`, Flora…) avec un prompt du type *"vintage archival
   black and white photograph, 1920s, film grain, [sujet]"*. Ne génère jamais
   une fausse photo d'une personne réelle ou d'un événement réel présentée comme
   authentique.

**Si `fetch_images.py` ne trouve rien** (code 2 = rien de libre, code 3 = limite de débit ou réseau bloqué),
ne t'arrête pas et ne relance pas en boucle. Passe tout de suite à l'option 3 pour
toutes les scènes. Pour garder un style cohérent, utilise le même gabarit de
prompt partout :
*"authentic-looking vintage archival photograph, [époque], black and white, film
grain, slight blur, editorial history documentary still, [sujet], no text, no
watermark"*. Pour un élément à détourer, ajoute *"isolated subject on plain
light background"*. Génère en portrait ou en carré, et regarde chaque résultat.

**Regarde chaque image** avec Read avant de l'utiliser. Écarte celles qui ont un
filigrane, du texte parasite, une basse résolution ou un mauvais sujet.

**Détourage** (pour le personnage ou l'objet « sticker », en PNG transparent) :
Adobe `image_remove_background`, ElevenLabs `creative_edit_image`, ou en local
`pip install rembg && rembg i in.jpg out.png`. Le moteur détecte la transparence
et ajoute tout seul le contour papier et l'ombre. Sans détourage, utilise
`"frame": "torn"`.

## 4. Voix off, scène par scène

Fais **un fichier audio par scène** : chaque scène s'allonge alors toute seule à
la durée de sa phrase, et l'animation est calée sur la voix.
- ElevenLabs : `creative_generate_speech`, une phrase par appel, avec une voix
  prise dans `creative_list_voices` (voix native de la langue, ton
  « confident, fast »).
- ou vidIQ : `vidiq_voiceover_generate` avec `scriptLines`, qui renvoie un
  `audioUrl` par ligne. Annonce le prix et attends un oui.

Télécharge les fichiers dans `vo/s01.mp3`, etc., puis mets
`"vo_file": "vo/s01.mp3"` dans chaque scène. Sans voix, mets une `duration` par
scène (2 à 3 s).

La musique est optionnelle : `"music": "music.mp3"`. Elle passe en boucle, baisse
automatiquement sous la voix et s'éteint en fondu à la fin (vidIQ
`vidiq_generate_music`, ElevenLabs, ou un fichier de l'utilisateur). Les SFX
(whoosh aux transitions, « pop » papier à chaque apparition) sont synthétisés
automatiquement.

## 5. Composer la spec

Le format complet est dans `reference/spec.md`. Il y a un exemple dans
`examples/spec.json`. Les coordonnées sont normalisées : x et y vont de 0 à 1
sur le cadre 1080×1920, et w est une fraction de la largeur.

**Règles de composition du style**
- **3 plans par scène au minimum** : un fond (photo traitée ou papier uni), 1 ou 2
  éléments papier (`torn` ou `cutout`), et un titre ou une étiquette. Les
  profondeurs (`depth`) doivent être différentes pour que la parallaxe se voie.
- **Scène 1 = hook** : le titre est visible dès la première image (le moteur le
  force), et il est énorme (`size` 0.18–0.26, style `block`).
- **Un seul gros titre par scène**, 1 à 2 mots, en majuscules (CLAUDE, SCÈNE,
  1912, MOTION). Les étiquettes rouges servent pour les dates, les lieux et les
  chiffres.
- Garde les **éléments clés entre y 0.15 et 0.72**. Le bas, de 0.75 à 0.85, est
  réservé aux sous-titres, et l'interface d'Instagram couvre les bords.
- **Varie la caméra** d'une scène à l'autre : push-in (`[1,0,0]→[1.15,0.02,-0.01]`),
  pan latéral (`[1.08,-0.04,0]→[1.08,0.04,0]`), pull-out (`[1.2,0,0]→[1.02,0,0]`).
- Fais alterner les fonds (photo de paysage, papier uni, nuit en duotone) pour
  donner du rythme.
- Styles de titre : `block` (extrudé, couleur papier avec la tranche rouge),
  `serif` (Abril, éditorial), `stamp` (tampon encré), `typewriter`. Palette par
  défaut : papier crème, encre, rouge corail `#E0452B`. Change `palette` pour
  l'adapter à une marque.
- Dernière scène = CTA : un fond papier uni, un tampon ou un titre avec le CTA,
  et l'élément phare de la vidéo en rappel.

## 6. Vérifier avant le rendu final

```bash
python3 <skill>/scripts/render.py spec.json --stills stills   # 1 PNG par scène (~10 s)
```
Fais une planche contact (scènes côte à côte, réduites) et **regarde-la**. Vérifie
qu'aucun titre ne déborde, que rien n'est caché sous les sous-titres, que le
cadrage est bon et que les scènes sont variées. Corrige la spec et recommence
jusqu'à ce que ce soit propre.

Ensuite, aperçu rapide (moitié de résolution, 15 i/s) :
`render.py spec.json --preview -o preview.mp4`

## 7. Rendu final et livraison

```bash
python3 <skill>/scripts/render.py spec.json -o reel.mp4
```
Ça prend environ 5 s de calcul par seconde de vidéo sur 4 cœurs. Ensuite :
extrais quelques images (`ffmpeg -ss 0.1 -frames:v 1`, et autour d'une
transition) et regarde-les. La première image doit être forte, puisque c'est la
miniature du Reel.

Livre : `reel.mp4` (1080×1920, H.264, AAC, −14 LUFS), une proposition de légende
avec 3 à 5 hashtags, et les crédits d'images s'il y a du CC BY. Propose de
publier ou de programmer le post via vidIQ (`vidiq-publishing`) **seulement si
l'utilisateur le demande**.

## Dépannage
- `no free picture found` : requête en anglais plus large, ajoute une décennie,
  ou utilise `--allow-by`.
- Erreur 429 de Wikimedia : les requêtes anonymes depuis une IP cloud partagée
  sont bloquées presque tout de suite. Crée un jeton personnel gratuit sur
  https://api.wikimedia.org (Create key → Personal API token) et exporte
  `WIKIMEDIA_TOKEN=...`. En session cloud Claude Code, enregistre-le plutôt comme
  secret réseau pour `commons.wikimedia.org` : il est alors injecté
  automatiquement. Définis aussi `COLLAGE_REEL_UA="mes-reels/1.0 (contact)"`.
  Sans jeton, passe à la génération d'image.
- Le réseau bloque Commons ou GitHub : passe par la génération d'image et les
  polices de secours. Le moteur fonctionne sans réseau.
- Un titre trop long passe sur 2 lignes, et un mot trop large est réduit
  automatiquement. Préfère 1 ou 2 mots.
- Rendu trop lent : `--workers N`, ou moins de calques par scène.

## Style « Studio » (Remotion, sans voix, calé sur le rythme)

Deuxième moteur, pour le look « Reels Factory » : texte cinétique mot par mot sur chaque temps, détourages qui flottent en 3D, palette crème `#F4F1EA` / émeraude `#1F5C45` / citron `#C8F560`, sans-serif grasse (Inter 900) + serif italique (Instrument Serif). Modèle complet : `remotion-template/` (exemple : le vol de la Joconde).

1. Copier `remotion-template/` dans `reels/<sujet>/remotion`, `npm install`, puis `bash scripts/fetch_fonts.sh` et ajouter `Inter.ttf`, `InstrumentSerif-Italic.ttf` (google/fonts sur raw.githubusercontent) dans `public/fonts/`.
2. Images : `fetch_images.py` → `public/<id>/`. Détourer les sujets avec rembg (`isnet-general-use`) en PNG `cut_*.png`. Vérifier chaque détourage sur une planche (les photos de groupe et les bateaux lointains ratent souvent : les garder en carte).
3. Musique : `python3 make_beat.py` (120 bpm = 15 images par temps à 30 i/s) écrit `music.wav`. Sons doux uniquement : pas de charleston, caisse claire filtrée, pas de saturation (les aigus « tch tch » piquent les oreilles). Gong sur la révélation, 2 temps de silence avant la chute.
4. Script : liste `SHOTS` dans `MonaLisa.tsx`. Un plan = 4 à 8 temps, 2 à 4 mots-blocs, chaque mot a son temps `b`. Texte entre 10 % et 88 % de la hauteur.
5. Vérifier : `node mlstills.mjs 0 100 400 …` (planche d'images) avant tout rendu complet. Le premier mot doit être visible à l'image 0.
6. Rendu : `npx remotion render MonaLisa out/reel.mp4 --crf=16`, puis `loudnorm=I=-14:TP=-1.5`.

### 4K / 8K

Remotion dessine en vectoriel, donc le texte, les formes et les animations restent nets à toute taille : il suffit de multiplier la résolution au rendu.
- 4K (2160×3840) : `--scale=2`.
- 8K (4320×7680) : `--scale=4 --codec=h265 --crf=18 --concurrency=2` (H.264 ne monte pas proprement en 8K vertical ; compter ~10× le temps d'un rendu 1080p).
- La limite, ce sont les photos : en 8K une image pleine largeur doit faire ≥ 4320 px. Télécharger en `--width 4000+` quand la source existe (Commons garde souvent les originaux), sinon agrandir les photos avant le rendu avec un upscaler IA (Real-ESRGAN `realesrgan-x4plus`, ou Topaz) puis remplacer les fichiers dans `public/`. Ne pas upscaler la vidéo finale : on re-rend en grand, c'est plus net.

### Hook « énigme » (à proposer en premier)

Le hook le plus fort est une question à laquelle le spectateur répond tout seul dans sa tête, suivie d'un retournement étrange :
1. **Question évidente** : « Si je dis "le tableau le plus célèbre du monde"… tu réponds : la Joconde. »
2. **Retournement** : « Mais en 1910, presque personne n'aurait dit ça. »
3. **Mystère** : « Qu'est-ce qui a changé ? Quelqu'un l'a volée. »

À l'écran : la question se tape lettre par lettre, un blanc « ____ » se remplit avec la réponse sur un temps fort, puis le retournement arrive barré ou en rouge. Tout fait affirmé dans le hook doit être vérifié (au moins une source sérieuse) : pas de chiffre inventé.

## Règle son : aucun bruit de « page qui se plie »
L'utilisateur ne veut **aucun** whoosh, swish, froissement ou « ch ch ch » de bruit filtré, qui sonne comme une page qu'on plie. C'est valable pour les transitions, les apparitions et les pops papier. Les changements de scène se font sur la musique seule (un temps fort ou un silence). Les seuls effets permis sont un coup grave et doux (kick ou gong sans clic) sur une révélation. Pas de bruit blanc et rien au-dessus de 5 kHz dans les effets.
