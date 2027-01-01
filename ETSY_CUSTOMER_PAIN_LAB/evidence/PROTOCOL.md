# Protocole de preuve (obligatoire pour tous les agents)

Date de consultation : 2027-01-01.

## Accès constaté
- etsy.com (recherche et fiches) : HTTP 403, protection anti-bot. NE PAS contourner (pas d'Apify, proxy, cache, API, ni connecteur Etsy/RankHero/Etsycloud).
- reddit, trustpilot, pinterest, sitejabber : bloqués par le réseau de la session.
- Moyen disponible : WebSearch (résumés et extraits indexés) ; agent web-fetch pour pages tierces non bloquées. Ne pas réessayer un site qui refuse.

## Niveau de preuve
- V1 : page source ouverte et lue directement.
- V2 : extrait que l'outil de recherche présente comme citation mot pour mot, rattaché SANS ambiguïté à une URL.
- V3 : extrait ou paraphrase du moteur, URL probable mais incertaine, ou constat général.
WebSearch rédige un résumé généré : il peut se tromper. Un texte sans mise en citation claire est une paraphrase (V3), jamais une citation.

## Format JSONL (un objet par ligne), clés fixes
id, niche, product, url, source_type (etsy_review | etsy_listing | forum | blog | community), rating (nombre ou null), date_consulted,
verbatim (citation exacte ou null), paraphrase_fr, expected, seller_promise, reported_result, problem_category, observed_problem,
explicit_request (null sauf si le client demande littéralement quelque chose), inferred_need, hypothetical_solution,
evidence_level (V1|V2|V3), speaker (buyer | seller | third_party), sentiment (negative|neutral|positive), query (requête qui l'a trouvé), note

Règles : null si inconnu ; jamais de note, citation, prix ou chiffre inventé ; un avis = une ligne ; plusieurs avis d'une même fiche ne sont pas des preuves indépendantes ;
les propos de vendeurs (speaker=seller) ne sont pas une demande d'acheteur ; aucune donnée personnelle (pas de nom d'acheteur).
Mieux vaut 15 lignes solides que 60 douteuses.

## MISE À JOUR (consigne utilisateur) : étiquette de preuve obligatoire
Ajouter à chaque ligne JSONL la clé `evidence_label` :
- SOURCE DIRECTE : avis lu directement sur la fiche produit (aucun à ce jour : fiches en 403).
- EXTRAIT INDEXÉ : extrait d'avis ou de fiche visible via un moteur de recherche. Jamais présenté comme un avis lu en entier.
- SOURCE SECONDAIRE : discussion, forum, article externe (même si la page a été ouverte, V1).
- HYPOTHÈSE : interprétation non confirmée (besoins déduits, solutions).
Si l'identité du produit n'est pas vérifiable : url et product = null, ne rien attribuer. Ne jamais compléter un contexte manquant.

## Protocole 403
1. Un essai normal. 2. Si 403 : consigner dans evidence/access_log.csv (url, date, erreur, alternative). 3. Aucun contournement.
4-7. Chercher extraits indexés, avis indexés, forums, vendeurs comparables accessibles. 8. Continuer.
Preuves insuffisantes => opportunité NON VALIDÉE.

## PROVENANCE (consigne utilisateur, clé `provenance`)
Une seule valeur par ligne : "Avis Etsy consulté directement" | "Extrait Etsy indexé" | "Discussion Reddit" | "Forum externe" | "Autre source publique".
Stratégie CUSTOMER PAIN FIRST : attente -> promesse -> reçu -> problème. Popularité et tendances ne justifient jamais une opportunité à elles seules.
Ne jamais mélanger demande explicite, problème observé, besoin déduit, solution hypothétique.

## ARCHITECTURE RÉSILIENTE (consigne utilisateur ; remplace toute mention de Reddit ci-dessus)
- Reddit : RETIRÉ. Aucune nouvelle collecte, par aucune voie (accès direct, recherche web, connecteur vidIQ, cache).
- Les 14 discussions de evidence/reddit.jsonl venaient du connecteur vidIQ, jamais de la page Reddit. Elles sont conservées avec
  `verification_status` = "NON VÉRIFIABLE ICI" et `counts_in_score` = false tant que l'utilisateur n'a pas ouvert l'URL.
- Familles de sources (aucune n'est indispensable) : S1 extraits Etsy indexés ; S2 forums spécialisés et Q&R ; S3 YouTube ;
  S4 avis publics et comparateurs ; S5 blogs spécialisés ; S6 documentation officielle.
- Source inaccessible : une tentative, consignation dans access_log.csv, passage à la famille suivante.
- Une source perdue ne change pas une conclusion ; seules des preuves disponibles la modifient.
- YouTube : ne jamais interroger /results ni /comment (robots.txt). Quora : aucune page (robots.txt interdit les agents Claude). Lire robots.txt AVANT la première requête, dans une commande séparée.
