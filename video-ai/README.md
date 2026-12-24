# Vidéos verticales (Remotion)

Ce projet contient deux vidéos 1080×1920 à 30 images par seconde :

| Vidéo                                                           | Durée | Export                  | Fichier à modifier                     |
| --------------------------------------------------------------- | ----- | ----------------------- | -------------------------------------- |
| `CancelButton` : « Designed to Trick You », épisode 1 (anglais) | 47 s  | `npm run cancel:render` | `src/episodes/cancel-button/config.ts` |
| `Reel` : démonstration « une seule priorité » (français)        | 15 s  | `npm run render`        | `src/config.ts`                        |

## Épisode 1 : « This cancel button cost Amazon $2.5 billion »

Un curseur géant est le personnage : il clique, se perd, puis redessine l'écran.
Rose et rouge = le monde du piège. Vert menthe = le design honnête.

| Temps     | Scène    | À l'écran                                                  |
| --------- | -------- | ---------------------------------------------------------- |
| 0 à 4 s   | Hook     | Chaque clic sur « Cancel » fait bondir la facture          |
| 4 à 8 s   | Join     | Un clic, et le bouton avale l'écran                        |
| 8 à 20 s  | Leave    | Quatre pages s'empilent, puis le bilan : 4, 6, 15          |
| 20 à 26 s | Name     | La caméra recule : c'était un labyrinthe, « Iliad »        |
| 26 à 33 s | Trick    | « Stay » crie, « leave » chuchote, et la musique se tait   |
| 33 à 42 s | Redesign | Le curseur supprime, aligne, et obtient deux boutons égaux |
| 42 à 47 s | CTA      | « Which app should I fix next? »                           |

- `npm run cancel:cover` exporte l'image de couverture.
- Après un changement de `durations` ou de `cues`, lance `npm run cancel:soundtrack`.
- Le compte affiché à la fin (`@1pauseclub`) se change dans `texts.cta.handle`.

### Voix off

Voix de synthèse Kokoro (modèle libre, licence Apache 2.0) : une narratrice et une voix
« haut-parleur » pour l'appli. Les phrases sont dans `src/episodes/cancel-button/voice.json`,
leur position dans `voiceCues` (`config.ts`). La musique baisse seule quand la voix parle.

Pour régénérer les phrases, dans un environnement Python :

```bash
pip install kokoro-onnx soundfile
mkdir -p ~/kokoro && cd ~/kokoro
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd -
python scripts/generate-voice.py src/episodes/cancel-button/voice.json public/audio/cancel-button-voice ~/kokoro
npm run cancel:soundtrack
```

Pour ta propre voix, remplace les fichiers de `public/audio/cancel-button-voice/` par des WAV
mono 48 kHz 16 bits du même nom, puis lance `npm run cancel:soundtrack`. Pour une version sans
voix, mets `voiceOver` à `false`.

**Sources.** Accord de 2,5 milliards de dollars entre Amazon et la FTC (septembre 2025, sans
reconnaissance de faute). Quatre pages, six clics, quinze options et le nom « Iliad » :
plainte de la FTC de 2023. Les écrans montrés sont des illustrations originales, pas ceux
d'Amazon. Garde les deux notes affichées à l'écran.

## Reel de démonstration de 15 s

Vidéo 1080×1920, 30 images par seconde, 15 secondes, pour Instagram Reels et TikTok.
Les images, les mouvements et la musique sont générés en code.

> **Textes de démonstration.** Le brief a été reçu avec ses champs vides
> (`[ACCROCHE]`, `[PROBLÈME]`…). La vidéo utilise donc un sujet d'exemple, « une seule
> priorité par jour ». Remplace-le dans `src/config.ts`, ainsi que `@toncompte`.

## Démarrer

```bash
npm install
npm run dev       # aperçu dans Remotion Studio
npm run render    # exporte out/reel.mp4
npm run cover     # exporte out/cover.png (image de couverture)
```

Il faut Node.js 22.18 ou plus récent.

## Personnaliser

Tout se règle dans `src/config.ts` :

| Bloc              | Contenu                                                                            |
| ----------------- | ---------------------------------------------------------------------------------- |
| `texts`           | Textes des cinq scènes. Une chaîne = une ligne à l'écran, la taille s'ajuste seule |
| `colors`          | Les quatre couleurs de la vidéo                                                    |
| `durations`       | Durée de chaque scène, en secondes                                                 |
| `safeZone`        | Marges couvertes par l'interface d'Instagram et de TikTok                          |
| `brand.logo`      | Logo affiché sur la dernière scène (facultatif)                                    |
| `media.hookVideo` | Plan vidéo derrière l'accroche (facultatif)                                        |
| `audio`           | Fichier son et volume                                                              |

Après un changement de `durations`, lance `npm run soundtrack` pour recaler la musique.

## Storyboard

Un disque sert de fil rouge : il se vide, aspire le désordre, devient la priorité unique,
puis le jaune se transforme en bouton.

| Temps     | Scène            | À l'écran                                 | Transition de sortie        |
| --------- | ---------------- | ----------------------------------------- | --------------------------- |
| 0 à 2 s   | Accroche         | Un minuteur se vide et perd ses grains    | Panneau courbe qui monte    |
| 2 à 5 s   | Problème         | Les notifications s'empilent en tremblant | Tout est aspiré en un point |
| 5 à 9 s   | Solution         | Vingt points, un seul grandit et se coche | Panneau courbe qui monte    |
| 9 à 13 s  | Bénéfices        | Trois aplats se partagent l'écran         | Le jaune envahit l'écran    |
| 13 à 15 s | Appel à l'action | L'écran jaune se contracte en bouton      |                             |

## Structure

```
src/
  config.ts        textes, couleurs, durées : le fichier à modifier
  Root.tsx         déclare la vidéo et chaque scène séparément
  Reel.tsx         assemble les scènes et le son
  timeline.ts      convertit les durées en images
  motion.ts        courbes d'animation communes
  font.ts          police et ajustement automatique de la taille
  scenes/          un composant par scène
  episodes/        un dossier par épisode de la série
  components/      fond, caméra, texte cinétique, transition, motifs
scripts/
  synth.mts                 instruments synthétisés, communs aux deux musiques
  generate-soundtrack.mts   compose la musique du Reel
  generate-cancel-button.mts   compose la musique de l'épisode 1
public/            police, son, images : voir public/README.md
```

## Dépendances ajoutées

| Paquet                   | Raison                                             |
| ------------------------ | -------------------------------------------------- |
| `@remotion/media`        | Lire le son, et le plan vidéo facultatif           |
| `@remotion/fonts`        | Attendre le chargement de la police avant le rendu |
| `@remotion/layout-utils` | Mesurer les textes pour qu'ils ne débordent jamais |

`@remotion/transitions` n'est pas nécessaire : les transitions sont dessinées par les scènes.

## Droits

- Police Bricolage Grotesque : licence SIL Open Font (`public/fonts/LICENSE-OFL.txt`).
- Musique : synthétisée par les scripts du dossier `scripts/`, sans aucun échantillon.
- Voix off : Kokoro-82M, licence Apache 2.0.
- Remotion : gratuit jusqu'à 3 personnes, licence payante pour les entreprises plus grandes.

## Jeu de pause : The Sleepy Squad

Reel de 18,7 s (`SleepySquad`) : un ballon se balance devant une cloche, et une
carte joueur apparaît pendant 3 images à chaque contact. Il faut mettre pause au
bon moment. La fin s'enchaîne avec le début.

```bash
npm run squad:soundtrack # musique et cloches, après un changement de rythme
npm run squad:render     # out/sleepy-squad.mp4
npm run squad:cover      # out/sleepy-squad-cover.png
```

Joueurs, mots secrets, ordre des cartes et textes sont dans
`src/episodes/sleepy-squad/config.ts` ; les dessins dans `Player.tsx` et les
gags dans `Card.tsx`. `REVEAL` règle la difficulté : 1 = 3 images, 2 = 5 images.
Messi sort 2 fois sur 20 : garder la mention « 1 in 10 » exacte si `order` change.

## Jeu interactif pour enfants : Wake up, zoo!

`games/wake-up-zoo/index.html` s'ouvre directement dans un navigateur, sans
installation. L'enfant touche l'écran quand la balle arrive sur la cloche ; un
animal se réveille, dit son nom et danse. Anglais et français, sans score ni
échec. Après des essais ratés, la balle ralentit et une main montre quand toucher.

Animaux, noms et couleurs sont dans `ZOO`, en haut du script. Les phrases sont
dans `voices.json` ; après un changement, relancer `python
games/generate-voices.py <dossier du modèle> games/wake-up-zoo` (même installation que « Voix off »).

## Reel pour enfants : The Sleepy Zoo

`SleepyZoo` (18,7 s, en anglais) reprend la mécanique de pause de The Sleepy
Squad avec les animaux du jeu et une voix off Kokoro.

```bash
npm run zoo:soundtrack # musique, cloches et voix
npm run zoo:render     # out/sleepy-zoo.mp4
npm run zoo:cover      # out/sleepy-zoo-cover.png
```

Textes, mots secrets et ordre : `src/episodes/sleepy-zoo/config.ts`. Phrases :
`voice.json` dans le même dossier, à régénérer avec `generate-voice.py` vers
`public/audio/sleepy-zoo-voice`. Police Baloo 2, licence OFL.

## Jeu éducatif : Feed Munchy

`games/feed-munchy/index.html` : un monstre demande des cookies à voix haute.
Compter de 1 à 10, reconnaître les lettres, les couleurs et les formes. Les
questions ratées reviennent plus souvent ; une page pour les parents montre les
acquis, enregistrés sur l'appareil seulement. En anglais, de 3 à 6 ans.

Contenu (mots, couleurs, conseils) en haut du script. Voix : modifier
`voices.json`, puis `python games/generate-voices.py <dossier du modèle>
games/feed-munchy`.

Le Reel `FeedMunchy` (38,5 s) met le jeu en vidéo : trois questions avec compte
à rebours, puis une lettre à attraper en mettant pause.

```bash
npm run munchy:soundtrack # musique, bruitages et voix
npm run munchy:render     # out/feed-munchy.mp4
npm run munchy:render:short # version YouTube Shorts, autre fin
npm run munchy:cover      # out/feed-munchy-cover.png
```

Questions, lettres et rythme : `src/episodes/feed-munchy/config.ts`. Phrases :
`voice.json` à côté, vers `public/audio/feed-munchy-voice`.

## Jeu de pause : Yamal or Mbappé?

`YamalMbappe` (16,8 s, en boucle) : une lampe se balance ; quand elle entre dans
les pointillés, un avenir du joueur s'affiche pendant 3 images.

```bash
npm run future:soundtrack # musique et bruitages
npm run future:render     # out/yamal-mbappe.mp4
npm run future:cover      # out/yamal-mbappe-cover.png
```

Mots, ordre et titres : `src/episodes/yamal-mbappe/config.ts`. Illustrations
(fournies pour l'épisode, agrandies et recomposées) :
`public/images/yamal-mbappe/<joueur>-<avenir>.jpg`, 540 × 1920.
