# Où placer les fichiers

La vidéo fonctionne telle quelle : aucun fichier de cette liste n'est obligatoire, hormis la police.

| Fichier                                                | Dossier          | À déclarer dans `src/config.ts`      |
| ------------------------------------------------------ | ---------------- | ------------------------------------ |
| Logo (PNG transparent ou SVG, carré, 400 px ou plus)   | `public/images/` | `brand.logo: "images/logo.png"`      |
| Plan vidéo pour l'accroche (MP4 vertical, 2 s ou plus) | `public/videos/` | `media.hookVideo: "videos/hook.mp4"` |
| Musique ou voix (WAV ou MP3, 15 s)                     | `public/audio/`  | `audio.file: "audio/ma-musique.mp3"` |
| Police                                                 | `public/fonts/`  | déjà en place                        |

`audio/soundtrack.wav` est réécrit par `npm run soundtrack`. Donne un autre nom à ta propre musique.

N'utilise que des fichiers dont tu as les droits.

## Générer le plan vidéo avec un modèle open source

Modèle conseillé : **Wan2.2 TI2V-5B** (https://github.com/Wan-Video/Wan2.2), licence Apache 2.0.
Il produit des vidéos verticales en 704×1280. Son README demande une carte graphique d'au moins
24 Go de mémoire (type RTX 4090). Il ne tourne pas sur un ordinateur sans carte adaptée.

Exemple de description, à écrire en anglais :

> Vertical shot, sand slowly falling through dark blue light, close-up, shallow depth of field,
> slow camera push-in, minimalist, high contrast, no text, no people.

Un voile sombre est ajouté automatiquement pour garder le texte lisible.
