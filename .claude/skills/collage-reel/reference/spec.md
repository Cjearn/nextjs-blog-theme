# Format de `spec.json`

Les chemins sont relatifs au dossier du fichier spec. Les coordonnées sont
normalisées : `x` et `y` vont de 0 à 1 sur le cadre (le centre est 0.5/0.5), et
`w` est une fraction de la largeur du cadre.

## Racine (toutes les clés sont optionnelles sauf `scenes`)

| clé | défaut | rôle |
|---|---|---|
| `width`, `height`, `fps` | 1080, 1920, 30 | format de sortie |
| `palette` | voir plus bas | `paper`, `ink`, `accent`, `accent2`, `tint_dark`, `tint_light` en hex |
| `photo_style` | `"sepia"` | traitement des photos : `sepia`, `duotone` (accent2), `bw`, `color` (désaturé et chaud) |
| `halftone` | `true` | trame de points sur les photos |
| `grain`, `vignette` | 0.07, 0.35 | grain animé et vignettage global |
| `captions` | `true` | sous-titres 3 mots par 3 mots, tirés du `vo` de chaque scène |
| `transition` | 0.3 | durée du zoom traversant entre scènes (s) |
| `voiceover` | – | une piste de VO unique pour toute la vidéo (sinon `vo_file` par scène) |
| `voiceover_offset` | 0 | décalage de cette piste (s) |
| `music`, `music_volume` | –, 0.18 | musique en boucle, baissée sous la voix, fondu à la fin |
| `sfx` | `true` | whoosh aux transitions et pops papier aux apparitions |
| `fonts` | – | `{ "title": "fonts/X.ttf", "serif": …, "label": …, "mono": … }` |
| `seed` | 7 | aléa des déchirures, rotations et dérives |

Palette par défaut : `paper #EDE3CF`, `ink #17140F`, `accent #E0452B`,
`accent2 #2C6E8F`, `tint_dark #2A2118`, `tint_light #F3E7CC`.

## Scène

```json
{
  "duration": 2.4,
  "vo": "texte dit (sert aux sous-titres)",
  "vo_file": "vo/s01.mp3",
  "vo_delay": 0.05,
  "vo_tail": 0.18,
  "background": { "image": "assets/bg.jpg", "style": "duotone", "dim": 0.2, "blur": 0 },
  "layers": [ { … } ],
  "title": { … },
  "titles": [ … ],
  "tags": [ … ],
  "camera": { "from": [1.0, 0.0, 0.0], "to": [1.15, 0.02, -0.01] }
}
```

- Avec `vo_file`, durée réelle = max(`duration`, longueur de l'audio + `vo_tail`).
- `background` peut aussi être `{ "color": "#EDE3CF" }` pour un papier uni texturé.
- `camera` : `[zoom, pan_x, pan_y]`, avec un pan exprimé en fraction du cadre.
  L'interpolation est adoucie. Les calques bougent plus que le fond selon leur
  `depth`, ce qui crée la parallaxe.

### `layers[]` : photos et découpes

| clé | défaut | rôle |
|---|---|---|
| `image` | requis | JPG/PNG. Un PNG transparent devient un sticker détouré |
| `x`, `y`, `w` | 0.5, 0.5, 0.6 | position du centre et largeur |
| `frame` | auto | `torn` (papier déchiré), `cutout` (contour sticker), `polaroid`, `none` |
| `style` | `photo_style` | traitement propre à ce calque |
| `rotate` | aléatoire ±4° | rotation en degrés |
| `depth` | 0.5 + 0.15·i | 0 = loin (bouge peu), 1+ = près (bouge beaucoup) |
| `in` | 0.15 + 0.18·i (déjà en place en scène 1) | moment d'apparition (s) |
| `anim` | `pop` | `pop` (rebond), `slide` (entre par le côté), `drop` (tombe), `fade` |
| `drift` | aléatoire | dérive horizontale lente pendant la scène |

### `title` / `titles[]` : gros titres

| clé | défaut | rôle |
|---|---|---|
| `text` | requis | 1 ou 2 mots idéalement |
| `style` | `block` | `block` (extrudé), `serif`, `stamp` (tampon encré), `typewriter` |
| `x`, `y`, `size` | 0.5, 0.28, 0.13 | `size` = hauteur de police en fraction de la largeur |
| `max_width` | 0.72 | largeur max. Au-delà, retour à la ligne ou réduction automatique |
| `color`, `depth_color` | papier / accent | couleurs de la face et de la tranche |
| `rotate` | -6 (stamp) | rotation du tampon |
| `in`, `anim`, `depth` | 0.35 (déjà en place en scène 1), `pop`, 1.2 | comme pour les calques |

### `tags[]` : étiquettes

`{ "text": "Paris, 1923", "x": 0.3, "y": 0.42, "size": 0.045, "bg": "#E0452B", "color": "#FFFFFF", "rotate": -3, "in": 0.6, "anim": "slide" }`

## Commandes

```bash
render.py spec.json --stills stills     # 1 PNG par scène pour vérifier
render.py spec.json --preview -o p.mp4  # 540×960, 15 i/s, rapide
render.py spec.json -o reel.mp4         # final
render.py spec.json -o reel.mp4 --workers 8
```
