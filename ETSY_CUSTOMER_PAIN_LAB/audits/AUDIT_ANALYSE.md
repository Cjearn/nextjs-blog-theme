# Audit indépendant de l'analyse — 2027-01-01

Contrôle hors ligne, par scripts, de la cohérence avec les preuves enregistrées. Aucune source d'origine rouverte.

**Verdict : à corriger avant usage.** « Aucune niche validée » tient et les comptages sont presque tous exacts, mais placer Budget devant CV n'est pas démontré.

## Erreurs (ANALYSE, sauf mention)
| Phrase | Valeur correcte |
|---|---|
| Budget : « 9 des 11 concurrents » | **9 sur 10** (K013 à K022) |
| Mariage : 9 fiches satisfaites, « plus que de plaintes » | B018 à B020 sont un plan de table et des invitations. Tableurs : **6** (C063 à C068), autant que de plaintes |
| Mariage : 2 demandes explicites | **1** pour un tableur (B014) ; B017 vise un plan de table |
| Budget : 5 demandes explicites | **4 sûres** : C029 n'est « pas forcément un budget ». Fiche identifiée : A010 et C034 seulement |
| CV « seule confirmée sur une autre plateforme » | Faux : voir aussi S012 à S014 et S027 |
| S001 à S005 cassent « quand on ajoute du texte » | Explicite pour S002 seulement. Aucun extrait ne cite les zones de texte : défaut voisin, pas confirmation |
| « Sauf S et P, tout est indexé » (et RECOUPEMENT, P3 « lues directement ») | S008 est indexée ; S007 et S019 sont des interprétations |
| « 69 contre 67 » | Aucune trace dans le dossier : non recalculable |
| Demandes « trouvées en deuxième passe » | 2 sur 5 (C029, C034) |
| AUDIT_DONNEES, limite 7 : W013, « voir M038, M039 » | Ces deux lignes n'ont **pas d'URL** non plus, or elles portent seules la demande CV |

## Points fragiles
- **W001**, pivot du classement : fiche non identifiée, et le reproche est la complexité, pas la rigidité visée par H1 et H2.
- **Budget, omissions** : plaintes de complexité (C031, C032, A023) ; A024, catégories faciles à modifier ; K016 « fully customizable categories », malgré « aucun ne l'annonce clairement ». C031 peut viser un autre article ; C035 est contestée.
- **CV** : 2 des 11 plaintes sont des craintes sur les logiciels de tri (B007, C012), ce que l'analyse ne dit pas. B006 et C004 citent peut-être le même avis. K010 n'annonce que « sans tableaux ».
- **Funérailles** : S012 finit satisfaite, non dit. Demande « moyenne » sans identifiant ; W033 n'est pas cité.
- **Repas** : « ceux qui paient achètent des applications » est trop absolu (C044 à C046 sont des acheteurs Etsy). C039 à C042 et S025 sont omis.
- **Mariage** : K044 et K048, comptés complets, ne précisent pas l'ajout de catégories.
- **RECOUPEMENT** : « 7 comptes distincts, vérifié » n'est pas contrôlable, le registre ne garde que des numéros de messages.
- **Traces** : `access_log.csv` ne note qu'un refus pour la page de S004, pourtant classée lue. Le registre n'a ni colonne « demande explicite » ni verdict de concurrent.

## Confirmé
- Identifiants cités tous présents ; 391 lignes ; classes 6 / 21 / 362 / 2.
- Fiches de plainte : CV 11, Budget 9 et 5, Funérailles 8, Repas 4, Mariage 6. Satisfaites : CV 9, Budget 4, Funérailles 6, Repas 4.
- Concurrents : CV 7/12 ; Funérailles 2 et 8 sur 10 ; Repas 4 et 5 sur 9 ; Mariage 4/9.
- P1 et P2 : une fiche commune (688802666, B048 et C056), aucune plainte comptée deux fois.
- Reddit : R001 à R014 ni comptés ni cités.
- Insatisfaction et intention d'achat restent séparées.

## Classement
Défendable comme ordre de vérification, pas comme hiérarchie de preuves. **Meilleur argument contre** : Budget passe devant grâce à W001, qui parle d'un autre problème, et à des demandes disparates. Le CV a la plainte la plus homogène ; il est pénalisé pour une solution existante que Budget a aussi (A024, C038, K014, K016). À critère égal, rien ne départage nettement les deux.


## Suite donnée
Les dix erreurs ont été corrigées dans les fichiers audités. CV et Budget sont désormais ex æquo. Les corrections n’ont pas fait l’objet d’un second audit.
