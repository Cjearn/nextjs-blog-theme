# Audit des données — 2027-01-01

## Composition du registre (391 lignes)
| Classe | Lignes |
|---|---|
| Fait directement vérifié | 6 |
| Témoignage public lu à la source | 21 |
| Résultat indexé non vérifié directement | 362 |
| Interprétation (propos de vendeurs ou de blogs) | 2 |

Les hypothèses à tester ne sont pas des preuves : elles figurent seulement dans l'analyse, étiquetées.

## Limites
1. **Aucune page d'avis Etsy n'a été lue.** Les citations Etsy viennent de résumés de recherche ; une citation peut être tronquée ou mal attribuée.
2. **Biais de sélection** : nous avons cherché des plaintes. Le nombre de plaintes ne donne pas un taux d'insatisfaction.
3. **Demande** : les ventes connues sont des totaux de boutique, tous produits confondus.
4. **« Déjà corrigé » par un concurrent** = annoncé par le vendeur. Aucun fichier n'a été acheté ni testé.
5. Les avis de funeraltemplates.com sont affichés par le vendeur lui-même ; une vingtaine sur 1 202 a été lue.
6. Aucun volume de recherche vérifié pour CV, repas, funérailles et mariage.
7. Quatre indices de volonté de payer n'ont pas d'URL (W030, W031, W032, W035) : **on ne peut pas remonter à l'original**, donc ils ne fondent aucune conclusion. W013, M038 et M039 n'ont pas d'URL non plus : la demande commerciale du CV n'est donc pas vérifiable.

## Sources inaccessibles (détail : `evidence/access_log.csv`)
| Source | Résultat |
|---|---|
| Etsy | 403, protection anti-bot ; arrêt |
| Reddit | Refusé ; retiré, 14 discussions hors score |
| Trustpilot | 403 |
| Sitejabber | Redirigé vers un autre domaine, non ouvert |
| Quora | robots.txt interdit les agents Claude ; aucune page ouverte |
| YouTube | Recherche interdite par robots.txt |
| elegantmemorials.com | 406 ; contenu écarté |
| spreadsheetshub.com et une fiche de funeraltemplates.com | 429 ; aucun nouvel essai |

## Erreurs de notre part
- Cinq requêtes YouTube envoyées vers un chemin interdit par robots.txt, avant lecture de ce fichier. Résultats écartés.
- Premier comptage CV annoncé à 7 fiches, corrigé ensuite à 6 pour la première passe ; 4 seulement relèvent de la mise en page.

## Contradictions
| Sujet | Version 1 | Version 2 | Traitement |
|---|---|---|---|
| Funérailles faciles à éditer ? | 8 fiches Etsy avec plainte | 94 % de notes maximales chez un vendeur (S011) | Problème réel mais minoritaire, déjà bien traité par certains |
| CV : fiche 580975115 | Plaintes C002, C003 | 4,7/5 sur 166 avis | Plainte minoritaire |
| Budget : fiche 1829748541 | Dysfonctionnements (C035) | Le vendeur n'en trouve pas | Non tranché |
| Plan to Eat, prix annuel | 39 USD (W021) | 49 ou 59 USD (recherche ultérieure) | Aucun prix retenu |
| Tiller, prix annuel | 99 USD | 79 USD | Aucun prix retenu |
