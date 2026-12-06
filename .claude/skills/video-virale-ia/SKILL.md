---
name: video-virale-ia
description: "Crée une vidéo courte virale de A à Z : sujets tendance, script à hooks, voix off Higgsfield, choix d'un style d'animation, puis animation calée sur la voix."
---

# Vidéo virale IA : du sujet tendance à la vidéo animée

Ce skill produit une vidéo courte (Reels, TikTok, Shorts) prête à poster :
1. il trouve des sujets tendance et propose des angles ;
2. il écrit un script pensé pour la rétention (hooks, rythme, boucle) ;
3. il génère la voix off avec Higgsfield ;
4. il propose des styles d'animation ;
5. il anime la vidéo en code, calée mot par mot sur la voix.

L'utilisateur valide à chaque étape clé : le sujet, le script, la voix et le style. Réponds dans la langue de l'utilisateur. La voix off peut être dans une autre langue si elle le demande.

**Prérequis** : le connecteur Higgsfield connecté, et l'exécution de code activée.

---

## Étape 1 : trouver des sujets tendance

1. Demande en une question (sauf si c'est déjà dit) : la niche (IA, business, histoire, sport, tech, lifestyle…), la plateforme cible, la langue de la voix off et le public (pays).
2. Fais 4 à 8 recherches web récentes : actualité de la semaine dans la niche, sujets viraux sur TikTok et Reels, dates et anniversaires à venir (fêtes nationales, événements), polémiques ou chiffres surprenants. Utilise l'année en cours dans les requêtes.
3. Propose **5 sujets** sous forme de tableau court :
   - le sujet ;
   - pourquoi c'est tendance maintenant (une source datée) ;
   - l'angle viral : surprise, contraste, mystère, « personne ne sait que… », compte à rebours ou avant/après ;
   - un hook d'ouverture prêt à dire ;
   - un potentiel viral noté de 1 à 5.
4. Laisse l'utilisateur choisir, ou proposer son propre sujet.

## Étape 2 : écrire le script viral

**Durée cible** : 30 à 60 s, 45 s par défaut. Le débit réel des voix Higgsfield (Seed Audio) en ton narratif est d'environ **1,7 mot par seconde** :
- 30 s ≈ 50 mots ;
- 45 s ≈ 75 mots ;
- 60 s ≈ 100 mots.

Ne dépasse pas ces chiffres. Un script de 150 mots donne environ 85 s, pas 60.

**Structure obligatoire :**
1. **Hook (0 à 2 s)** : une phrase choc de 12 mots maximum, qui pose une question, un contraste ou une promesse. Exemples de formes : « En 1953, ils ont exilé un roi… et ça s'est retourné contre eux. », « 99 % des gens ignorent ça sur… », « Ce truc à 5 $ a rendu quelqu'un millionnaire. »
2. **Mise en tension (2 à 8 s)** : pourquoi ça compte, l'enjeu.
3. **Corps en 3 ou 4 beats** : une idée par beat, des phrases courtes de 6 à 12 mots. Mets une relance tous les 8 à 10 s : « Mais attendez. », « Et c'est là que tout bascule. », « Le pire ? »
4. **Climax** : le chiffre, la révélation ou le retournement.
5. **Fin en boucle ou CTA** : soit une dernière phrase qui renvoie au hook (pour que la vidéo se relance en boucle), soit un CTA court (« Abonne-toi pour la partie 2 »).

**Règles de ton** : parlé, vivant, un brin d'humour ou de suspense, zéro jargon, des chiffres concrets et des dates précises. Vérifie chaque fait historique ou chiffré avec une recherche ; ne laisse aucun fait inventé dans le script.

Propose **2 ou 3 hooks alternatifs** en plus du script complet. Affiche le nombre de mots et la durée estimée, puis fais valider avant de générer la voix (la voix coûte des crédits).

## Étape 3 : la voix off avec Higgsfield

1. Charge les outils Higgsfield avec ToolSearch : `list_voices`, `generate_audio`, `jobs_wait`, `transactions`.
2. `list_voices` : propose 3 voix adaptées au ton (grave et documentaire, énergique, féminine posée). Si l'utilisateur a une voix clonée (type `element`), propose-la en premier.
3. Modèle par défaut : `seed_audio`, avec `voice_type` et `voice_id`. Un seul `generate_audio` par voix choisie. Ne régénère pas sans accord, car chaque génération coûte des crédits (environ 6 crédits pour 85 s, à vérifier au moment de l'appel).
4. Attends le résultat avec `jobs_wait`, en relançant tant que `all_terminal` est false.
5. Télécharge le .wav et mesure la durée réelle avec `ffprobe`. Si elle dépasse la cible de plus de 15 %, propose de couper des phrases et de régénérer. Ne déforme pas la voix en accélérant beaucoup ; une accélération discrète avec `atempo` de 1,05 à 1,1 reste acceptable.
6. Donne le lien du fichier et le coût exact en crédits (lis-le avec `transactions`).

## Étape 4 : proposer un style d'animation

Propose cette liste et recommande le style qui colle le mieux au sujet.

Styles faisables en code, gratuits (aucun crédit) :
1. **Cartoon flat et coloré** : personnages simples, pastille de date en haut, confettis, feux d'artifice. Idéal pour l'histoire, les fêtes et le storytelling grand public.
2. **Papier découpé** : formes simples, mouvements saccadés, look fait main. Idéal pour l'humour et les sketchs.
3. **Collage éditorial** : textures de journal, photos détourées, flèches, surlignages. Idéal pour l'économie, la géopolitique et l'actualité.
4. **Flat géométrique** : formes rondes, transitions fluides. Idéal pour vulgariser un concept.
5. **Infographie animée** : compteurs, graphiques qui se construisent, cartes. Idéal pour les chiffres et les comparaisons.
6. **Tableau blanc** : trait noir dessiné en direct. Idéal pour la pédagogie et les formations.
7. **Pixel art rétro** : look jeu vidéo 8-bit. Idéal pour un hook visuel original.
8. **Diorama papier** : couches de papier sépia avec effet de profondeur. Idéal pour un récit cinématique.

Styles via Higgsfield (payants en crédits) : anime, pâte à modeler, 3D façon film d'animation, rendu cinéma réaliste.

**Règle de droits** : ne reproduis jamais un personnage, une série ou un univers protégé (Simpson, South Park, Disney, Pokémon…), ni un rendu qui l'imite de près. Si l'utilisateur en demande un, dis-le en une phrase et propose le style libre le plus proche, avec des personnages originaux.

## Étape 5 : construire l'animation en code (styles gratuits)

Format : 1080×1920 (9:16), 30 fps, en MP4 H.264 avec l'audio en AAC.

**1. Timings des mots.** Installe et lance faster-whisper sur la voix off :
```bash
pip install --break-system-packages -q faster-whisper pycairo
ffmpeg -y -i vo.wav -ac 1 -ar 16000 -f s16le /tmp/vo.raw
```
Charge le fichier en tableau numpy (float32 / 32768) et passe-le à `WhisperModel('base.en' ou 'small', compute_type='int8').transcribe(audio, word_timestamps=True)`. Passer un tableau évite un bug de la bibliothèque av quand on donne un chemin de fichier. Sauve les triplets [mot, début, fin] en JSON. Corrige l'orthographe des noms propres d'après le script.

**2. Découpage en scènes.** Une scène par beat du script (5 à 6 s chacune environ). Cale les événements visuels sur les temps exacts des mots : un objet apparaît quand son mot est prononcé.

**3. Moteur de rendu.** Utilise pycairo, avec une fonction `render(ctx, t)` par frame. Prévois :
- des fonctions de dessin réutilisables (personnage, décor, drapeau ondulant, nuages, soleil, confettis, feux d'artifice, étiquettes) ;
- des courbes d'animation (`ease_out_back` pour les apparitions « pop », `ease_in_out` pour les mouvements) ;
- un léger zoom de caméra sur chaque scène et une transition en cercle de 0,45 s entre scènes ;
- une pastille de date ou de contexte en haut pour les récits ;
- un vignettage léger, un fondu au noir au début et à la fin.

**4. Sous-titres viraux** (obligatoires) :
- des groupes de 2 ou 3 mots, avec une coupure sur la ponctuation ou une pause de plus de 0,6 s ;
- en majuscules, gras (Poppins ou Inter), autour de 86 px, contour noir épais et ombre portée ;
- chaque mot apparaît avec un « pop » au moment exact où il est prononcé ;
- les mots-clés (chiffres, noms, mots forts) en jaune ou orange ;
- placés vers y≈1560, hors de la zone de l'interface des réseaux en bas.

**5. Hook visuel.** La première seconde doit déjà bouger. Aucun écran fixe ni titre lent : on entre directement dans l'action.

**6. Contrôle avant le rendu complet.** Rends 10 à 13 images clés, assemble-les en planche contact et regarde-la (outil Read). Corrige les chevauchements, les textes coupés et les éléments cachés.

**7. Rendu.** Découpe la timeline en N segments (N = `nproc`). Chaque processus envoie les frames brutes en BGRA à ffmpeg (`-preset veryfast -crf 19 -pix_fmt yuv420p`). Concatène ensuite les segments avec le demuxer concat et ajoute la voix off.

**8. Vérification.** Extrais quelques frames de transition du MP4 final, vérifie que la durée de la vidéo correspond à celle de l'audio, puis envoie le fichier.

## Étape 6 : livraison

Livre :
- la vidéo MP4 ;
- le lien de la voix off ;
- le coût total en crédits Higgsfield ;
- une légende prête à poster : un hook en une ligne, 2 lignes de contexte, un CTA et 5 à 8 hashtags ciblés (niche plus tendance) ;
- une suggestion de musique de fond libre de droits à ajouter dans l'app au montage, à volume bas.

Propose une seule prochaine étape utile : une variante de hook pour un test A/B, une version 30 s ou la partie 2.

## Garde-fous

- Ne génère jamais de voix ni de vidéo payante sans validation du script et de la voix.
- Annonce toujours les crédits consommés, y compris pour les essais.
- Vérifie les faits ; sur un sujet politique ou sensible, reste neutre et factuel.
- Pas de visages de personnes réelles reconnaissables, ni de personnages ou logos protégés.
