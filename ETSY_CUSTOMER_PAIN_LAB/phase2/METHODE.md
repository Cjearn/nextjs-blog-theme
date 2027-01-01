# Méthode d'analyse (fixée avant de lire les avis)

`collecte/*.txt` → `outil.py import` → `avis.jsonl` (texte original) → `analyses.jsonl` (lecture) → `outil.py synthese` → `SYNTHESE.md`

## Statut des avis
Un avis collé par l'utilisateur est un **avis Etsy consulté directement par l'utilisateur**. Il prouve ce que le client a écrit, pas que le défaut existe : le fichier n'a pas été testé.

## Les neuf points
| # | Champ | Nature imposée |
|---|---|---|
| 1 | `probleme` | Citation obligatoire |
| 2 | `attendu` | Citation, sinon déduit ou non précisé |
| 3 | `recu` | Citation, sinon déduit ou non précisé |
| 4 | `gravite` (0 à 3) | Interprétation, selon la grille |
| 5 | Récurrence | Calculée, jamais saisie |
| 6 | `correction_vendeur` | Citation de la réponse ou de l'avis, sinon non précisé |
| 7 | `solutions` | Identifiants K ou C : annoncées, non testées |
| 8 | `achat_meilleur` | Citation obligatoire, sinon « non » |
| 9 | `differenciation` | Toujours une hypothèse |

Une citation absente du texte original bloque la synthèse.

## Gravité
0 : aucune gêne. 1 : mineure, produit utilisé. 2 : forte, temps perdu ou résultat partiel. 3 : produit inutilisable ou remboursement demandé.

## Récurrence, en boutiques distinctes par niche
5 ou plus : récurrent. 3 ou 4 : à confirmer. 1 ou 2 : isolé. Ces seuils sont un choix de méthode.
Un même texte, ou un même acheteur signalé, compte une fois. La fréquence se calcule seulement sur les avis `recent`.

## Codes de problème
`mise_en_page`, `zones_de_texte`, `polices`, `compatibilite`, `formules`, `verrouillage`, `categories_lignes`, `complexite`, `instructions`, `acces_fichier`, `apercu_trompeur`, `support`, `autre`
