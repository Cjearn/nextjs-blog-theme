# Chhal? (nom provisoire)

Application web pour voyageurs au Maroc : juste prix, phrases en darija, budget de voyage, arnaques.
Site statique sans compilation. Fonctionne hors ligne après la première ouverture.

- `data.js` : prix, phrases (9 langues), arnaques, itinéraires, taux de change.
- `app.js` : écrans et calculs. Interface en français et en anglais ; sous-titres en 9 langues.
- `PRIX-A-VALIDER.csv` : prix à confirmer sur le terrain avant toute vente.
- `sw.js` : cache hors ligne. Changer `V` à chaque mise à jour.

À faire avant la vente : valider les prix et les phrases, enregistrer les voix, contrôler l'accès par commande Etsy, héberger.

Essayer en local : `npx serve morocco-app`
