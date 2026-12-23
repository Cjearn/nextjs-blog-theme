# Reel vertical de 15 s (Remotion)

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
  components/      fond, caméra, texte cinétique, transition, motifs
scripts/
  generate-soundtrack.mts   compose la musique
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
- Musique : synthétisée par `scripts/generate-soundtrack.mts`, sans aucun échantillon.
- Remotion : gratuit jusqu'à 3 personnes, licence payante pour les entreprises plus grandes.
