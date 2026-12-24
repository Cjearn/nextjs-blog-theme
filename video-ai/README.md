# Vidéos verticales (Remotion)

Ce projet contient deux vidéos 1080×1920 à 30 images par seconde :

| Vidéo                                                           | Durée | Export                  | Fichier à modifier                     |
| --------------------------------------------------------------- | ----- | ----------------------- | -------------------------------------- |
| `CancelButton` : « Designed to Trick You », épisode 1 (anglais) | 45 s  | `npm run cancel:render` | `src/episodes/cancel-button/config.ts` |
| `Reel` : démonstration « une seule priorité » (français)        | 15 s  | `npm run render`        | `src/config.ts`                        |

## Épisode 1 : « This cancel button cost Amazon $2.5 billion »

Un curseur géant est le personnage : il clique, se perd, puis redessine l'écran.
Rose et rouge = le monde du piège. Vert menthe = le design honnête.

| Temps     | Scène    | À l'écran                                                  |
| --------- | -------- | ---------------------------------------------------------- |
| 0 à 4 s   | Hook     | Chaque clic sur « Cancel » fait bondir la facture          |
| 4 à 8 s   | Join     | Un clic, et le bouton avale l'écran                        |
| 8 à 18 s  | Leave    | Quatre pages s'empilent, puis le bilan : 4, 6, 15          |
| 18 à 24 s | Name     | La caméra recule : c'était un labyrinthe, « Iliad »        |
| 24 à 31 s | Trick    | « Stay » crie, « leave » chuchote, et la musique se tait   |
| 31 à 40 s | Redesign | Le curseur supprime, aligne, et obtient deux boutons égaux |
| 40 à 45 s | CTA      | « Which app should I fix next? »                           |

- `npm run cancel:cover` exporte l'image de couverture.
- Après un changement de `durations` ou de `cues`, lance `npm run cancel:soundtrack`.
- `@youraccount` est à remplacer dans `texts.cta.handle`.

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
- Remotion : gratuit jusqu'à 3 personnes, licence payante pour les entreprises plus grandes.
