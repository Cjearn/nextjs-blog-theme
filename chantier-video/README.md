# Générateur vidéo de suivi de chantier

Ce générateur transforme un fichier JSON hebdomadaire en une **vidéo de 45 secondes** : rapport d’avancement en 3D isométrique, 1920 × 1080, 30 im/s, avec une variante verticale 1080 × 1920.

Il existe en deux versions, qui partagent le même moteur 3D et la même mise en page :

| Version | Usage | Dossier |
| --- | --- | --- |
| **Remotion** (React, paramétrable) | production, génération en série depuis plusieurs JSON, 16:9 et 9:16 | `src/` |
| **HyperFrames** (HTML/CSS/JS + GSAP) | version HTML éditable, aperçu dans le navigateur, rendu MP4 | `hyperframes/` |

Toutes les animations sont **déterministes** : chaque image est une fonction pure du temps de la timeline. Le code n’utilise ni `Date.now()`, ni `performance.now()`, ni `requestAnimationFrame()`, ni `Math.random()`. Aucun asset externe n’est requis : GSAP est copié en local et les polices sont celles du système.

---

## Démarrage rapide

```bash
npm install
npm run dev               # Remotion Studio : aperçu interactif
npm run render            # MP4 16:9  → out/project-progress.mp4
npm run render:vertical   # MP4 9:16  → out/project-progress-vertical.mp4
npm run render:batch      # une vidéo + un SRT par fichier de data/ → out/
```

Version HyperFrames :

```bash
npm run hf:build          # compile le moteur et injecte data/project-week-24.json
npm run hf:preview        # studio HyperFrames dans le navigateur
npm run hf:check          # contrôle (lint, rendu, lisibilité)
npm run hf:render         # MP4 → out/hyperframes-demo.mp4
```

Prérequis : Node.js 22 ou plus récent et FFmpeg (pour HyperFrames). Remotion télécharge son propre Chrome au premier rendu. Pour utiliser un Chrome déjà installé, définissez la variable d’environnement `REMOTION_BROWSER_EXECUTABLE=/chemin/vers/chrome`.

---

## Changer de projet : modifier le JSON

Tout ce qui s’affiche à l’écran vient du fichier `data/project-week-24.json`. Rien n’est inventé : quand une donnée manque, la vidéo affiche un état neutre (« — », « Non renseigné », « Photos du chantier à ajouter », « Aucun blocage critique signalé »…).

```jsonc
{
  "projectName": "Résidence Atlas",          // titre (2 lignes max, taille adaptée à la longueur)
  "clientName": "Atlas Construction",        // maître d’ouvrage (intro + carton final)
  "week": "Semaine 24",
  "reportDate": "12 juin 2026",
  "overallProgress": 68,                     // 0 → 100 (valeurs hors bornes ramenées dans [0, 100])
  "estimatedDelivery": "30 septembre 2026",
  "nextUpdate": "19 juin 2026",
  "location": "Casablanca, Maroc",
  "daysElapsed": 221,                        // optionnel : indicateur « Jours écoulés »
  "completedWorks": [ { "label": "…", "category": "structure", "status": "completed", "progress": 100 } ],
  "nextSteps":      [ { "label": "…", "date": "17 juin 2026", "status": "next" } ],
  "issues":         [ { "label": "…", "status": "in-progress", "severity": "medium", "description": "…" } ],
  "photos":         [ { "src": "assets/site-progress-01.jpg", "label": "…", "date": "…", "zone": "Bloc A" } ],
  "brand": { "logo": "assets/logo.svg", "primaryColor": "#1F4E79", "accentColor": "#F28C28", "fontFamily": "Arial" },
  "audio": {}                                 // voir « Son » plus bas
}
```

Après chaque modification :

- **Remotion** : `npm run dev` ou `npm run render`. Le script `sync-data` copie automatiquement `data/project-week-24.json` vers `src/data/`.
- **HyperFrames** : `npm run hf:build`, ou `node scripts/build-hyperframes.mjs chemin/vers/autre.json` pour un autre fichier.

### Champs et règles

| Champ | Valeurs acceptées | Effet |
| --- | --- | --- |
| `completedWorks[].category` | `structure`, `facade`, `plumbing`, `electricity`, `partitions`, `finishing` (alias français acceptés : `façade`, `plomberie`, `électricité`, `cloisons`, `finitions`, `gros œuvre`) | Zone du bâtiment qui s’allume pendant la présentation de la ligne |
| `completedWorks[].status` | `completed`, `in-progress`, `planned` | Coche verte animée, ou pastille orange « En cours » |
| `completedWorks[].building` | nom d’un bâtiment de `buildings` | Cible un seul bâtiment (sinon tous) |
| `nextSteps[].status` | `next`, `planned`, `done` | L’étape `next` est mise en avant en orange |
| `issues[].status` / `severity` | `resolved` → vert, `in-progress` → orange, `attention` ou `severity: "high"` → rouge | Libellé « — résolu / en cours / attention » |
| `photos[].src` | chemin relatif à `public/` ou URL `https://` | Cadre 4:3, recadrage propre (`object-fit: cover`), jamais déformé |
| `buildings` (optionnel) | `[{ "name": "Lot B", "floors": 5, "progress": 52 }, …]` (4 au maximum) | Projet à plusieurs bâtiments |
| `floors` (optionnel) | 2 à 12 | Nombre d’étages du bâtiment unique (6 par défaut) |

**Comportement avec les textes longs et les listes :**

- Les textes longs sont coupés proprement : 1 ou 2 lignes selon l’emplacement, puis « … ». Les caractères spéciaux (`<`, `&`, guillemets, accents) sont échappés.
- Les travaux s’affichent par pages de **3 lignes maximum**, réparties sur les 10 secondes de la scène.
- Les photos s’affichent par groupes de 3 au maximum. S’il n’y en a aucune, la vidéo montre l’emplacement « Photos du chantier à ajouter ».
- La scène des problèmes montre 4 problèmes au maximum. S’il y en a plus, une ligne « + N autres points » est ajoutée. S’il n’y en a aucun, la vidéo affiche « Aucun blocage critique signalé ».
- La timeline des étapes montre 5 étapes au maximum. Une étape sans date affiche « Date à confirmer ».
- Sans logo, le carton final n’affiche que le nom du projet.
- Un média introuvable est retiré automatiquement par `render:batch` et `hf:build`, avec un avertissement dans la console.

### Représentation du bâtiment

La maquette 3D traduit l’avancement global (ou l’avancement de chaque bâtiment) en une **représentation visuelle** : étages montés, façade posée, fenêtres, cloisons, réseaux. Elle n’affiche **aucun chiffre** qui ne figure pas dans le JSON. Les niveaux encore à réaliser apparaissent en pointillés, comme sur un plan.

### Photos, logo, sons

Placez vos fichiers dans `public/assets/`, puis référencez-les dans le JSON sous la forme `assets/mon-fichier.jpg`. Le build HyperFrames les copie automatiquement dans `hyperframes/assets/`.

> Les fichiers `site-progress-01.jpg` et `site-progress-02.jpg` livrés sont des **illustrations de démonstration** marquées « ILLUSTRATION DÉMO », générées par le moteur 3D (`npm run demo-photos`). Le logo `logo.svg` est fictif. Remplacez-les par les vraies photos et le vrai logo du client.

---

## Son

Les emplacements sonores sont prévus, mais **aucun son n’est généré** si vous ne fournissez pas de fichier :

```json
"audio": {
  "music": "assets/audio/musique.mp3",
  "musicVolume": 0.35,
  "whoosh": "assets/audio/whoosh.wav",
  "click": "assets/audio/clic.wav",
  "alert": "assets/audio/alerte.wav",
  "voiceover": "assets/audio/voix-off.mp3"
}
```

| Piste | Placement automatique |
| --- | --- |
| `music` | toute la vidéo, avec fondus d’entrée et de sortie |
| `whoosh` | juste avant chaque changement de scène |
| `click` | à chaque validation de tâche (scène 3) |
| `alert` | sur chaque problème de niveau « attention » |
| `voiceover` | à partir de 0 s |

Les instants sont calculés par `audioCues()` dans `src/engine/timing.ts`. Pour HyperFrames, `npm run hf:build` écrit les balises `<audio>` entre les marqueurs `AUDIO:START` et `AUDIO:END` de `hyperframes/index.html`.

---

## Générer plusieurs vidéos (lots)

```bash
# toutes les vidéos 16:9 du dossier data/
npm run render:batch

# fichiers précis, en vertical
node scripts/render-batch.mjs data/project-week-24.json data/demo-quartier-horizon.json --vertical

# 16:9 et 9:16 pour chaque projet d’un dossier client
node scripts/render-batch.mjs clients/atlas/ --both

# même chose avec le moteur HyperFrames
node scripts/render-batch.mjs data --engine=hyperframes

# un seul fichier, directement avec la CLI Remotion (props = { "data": … })
npx remotion render src/index.ts ProjectProgress out/atlas-s25.mp4 --props='{"data": '"$(cat data/atlas-s25.json)"'}'
```

Pour chaque JSON, le script produit `out/<nom>.mp4` (et `out/<nom>-vertical.mp4` avec `--vertical` ou `--both`) ainsi que `out/<nom>.srt`. Il construit le bundle Remotion une seule fois. Un JSON invalide est signalé sans interrompre le lot.

Jeux de données fournis dans `data/` :

| Fichier | Contenu |
| --- | --- |
| `project-week-24.json` | exemple de référence (Résidence Atlas, semaine 24) |
| `demo-quartier-horizon.json` | démonstration fictive : 2 bâtiments, 5 travaux (pagination), 5 étapes, 3 problèmes (vert, orange, rouge), aucune photo, aucun logo, textes longs |
| `demo-minimal.json` | données minimales : test des états neutres |

---

## Sous-titres (SRT)

```bash
npm run srt                                    # → subtitles/project-week-24.srt
node scripts/make-srt.mjs data/x.json out/x.srt
```

Les sous-titres sont construits uniquement à partir des données du JSON et sont synchronisés avec les scènes. `render:batch` génère aussi un SRT par vidéo.

---

## Structure de la vidéo (45 s)

| # | Scène | Temps | Contenu |
| --- | --- | --- | --- |
| 1 | Introduction | 0 – 5 s | zoom depuis la ville, le bâtiment s’élève, titre en révélation par masque |
| 2 | Vue globale | 5 – 12 s | rotation lente, anneau de progression posé au sol, compteurs, livraison |
| 3 | Travaux réalisés | 12 – 22 s | zones du bâtiment en surbrillance, coches animées, 3 lignes au maximum |
| 4 | Photos | 22 – 29 s | panneaux inclinés en perspective, léger travelling dans les photos |
| 5 | Problèmes et risques | 29 – 35 s | épingles dans la maquette reliées à des badges colorés |
| 6 | Prochaines étapes | 35 – 41 s | travelling vers les niveaux à venir (en pointillés), timeline |
| 7 | Conclusion | 41 – 45 s | zoom arrière, zones terminées en vert et en cours en orange, logo, ligne lumineuse |

Le découpage est défini à un seul endroit : `SCENES` dans `src/engine/timing.ts`. La trajectoire de la caméra et la position des panneaux sont dans `src/engine/layout.ts` (une définition pour le 16:9, une pour le 9:16).

---

## Architecture

```
chantier-video/
├── data/                         # JSON éditables (un fichier = une vidéo)
├── public/assets/                # photos, logo, sons (servis par Remotion)
├── src/
│   ├── Root.tsx                  # compositions ProjectProgress (16:9) et ProjectProgressVertical (9:16)
│   ├── ProjectProgress.tsx       # assemblage des scènes et des pistes son
│   ├── types.ts                  # types du JSON (entrée) et du projet normalisé
│   ├── data/project-week-24.json # données par défaut (copie de data/)
│   ├── engine/                   # moteur partagé Remotion / HyperFrames (TypeScript pur, sans React)
│   │   ├── normalize.ts          # validation, bornes, valeurs absentes → null, échappement
│   │   ├── timing.ts             # scènes, planning des listes, repères son
│   │   ├── layout.ts             # caméra et mise en page 16:9 / 9:16
│   │   ├── iso.ts                # projection isométrique, tri de profondeur, ombres → SVG
│   │   ├── site.ts               # maquette : ville, terrain, bâtiments, grue, engins, ouvriers
│   │   └── subtitles.ts          # SRT
│   ├── components/
│   │   ├── IsometricSite.tsx     # maquette 3D (SVG recalculé à chaque image)
│   │   ├── ProgressCounter.tsx   # compteur et barre de progression
│   │   ├── WorkList.tsx · PhotoCards.tsx · IssuesPanel.tsx · NextStepsTimeline.tsx
│   │   └── ui.tsx                # icônes, coche animée, révélations
│   ├── scenes/                   # IntroTitle, Overview, Outro, TopBar
│   └── styles/theme.ts           # palette, typographie
├── hyperframes/
│   ├── index.html                # composition racine (maquette + scènes + pistes son)
│   ├── compositions/             # intro, project-overview, completed-works, site-photos, issues, next-steps, outro (+ project-bar)
│   ├── lib/hf-ui.js              # aides d’animation partagées (écrit à la main)
│   ├── lib/site-engine.js        # GÉNÉRÉ depuis src/engine (ne pas éditer)
│   ├── lib/project-data.js       # GÉNÉRÉ depuis le JSON (ne pas éditer)
│   └── vendor/gsap.min.js        # GSAP en local
├── scripts/                      # build-hyperframes, render-batch, make-srt, sync-data, make-demo-photos
├── subtitles/                    # SRT d’exemple
├── demo/                         # vidéo de démonstration rendue
└── presentation/offre.html       # page de présentation commerciale
```

**Moteur 3D.** Le moteur `src/engine/iso.ts` projette des boîtes 3D (orthographique, azimut et élévation réglables) en polygones SVG, ombrés selon une lumière fixe. La rotation de la caméra est donc une vraie rotation autour du bâtiment. Le même code est importé par Remotion et compilé par esbuild pour HyperFrames : les deux versions affichent la même maquette.

**HyperFrames.** Chaque composition déclare `data-composition-id`, `data-width`, `data-height`, `data-start` et `data-duration`, et enregistre une timeline GSAP en pause dans `window.__timelines`. La maquette est pilotée par un tween linéaire de 0 à 45 s dont le modificateur redessine la scène pour l’instant exact demandé : le rendu reste déterministe image par image, sans boucle d’animation. Les éléments éditables sont des balises HTML et des `<template>` stylés en CSS. Les textes issus du JSON sont insérés avec `textContent`.

**Format vertical.** La composition `ProjectProgressVertical` réutilise exactement les mêmes données. Seuls la trajectoire de la caméra et la mise en page changent : maquette en haut, panneaux en bas, timeline verticale. La version HyperFrames est livrée en 16:9.

---

## Personnaliser le style

- Couleurs principale et d’accent, police et logo : bloc `brand` du JSON.
- Palette complète de la maquette (sol, béton, verre, grue…) : `src/styles/theme.ts`, puis `npm run hf:build` pour HyperFrames.
- Durée des scènes : `SCENES` dans `src/engine/timing.ts`. Les compositions HyperFrames lisent les mêmes valeurs. Pensez à aligner les attributs `data-start` et `data-duration` de `hyperframes/index.html`.
- Cadrage de la caméra : images clés `camera` dans `src/engine/layout.ts`.
