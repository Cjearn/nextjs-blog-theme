// Le seul fichier à changer pour une nouvelle pâtisserie.
// SCRIPT vide = mode démo : rien n'est envoyé, tout reste sur l'appareil.
const REGLAGES = {
  SCRIPT: '',
  // La carte. Les prix sont calculés avec les goûts et décors du menu.
  // Un modèle dont le goût ou le décor n'existe plus disparaît tout seul.
  MODELES: [
    { nom: 'Perles et chocolat', photo: 'photos/1.jpg', choix: { personnes: 10, gout: 'Chocolat', decor: 'Perles', couleur: 'Blanc' } },
    { nom: 'Jardin de fraises', photo: 'photos/2.jpg', choix: { personnes: 12, gout: 'Vanille fraise', decor: 'Fleurs', couleur: 'Rose' } },
    { nom: 'Citron pistache', photo: 'photos/3.jpg', choix: { personnes: 8, gout: 'Citron', decor: 'Simple', couleur: 'Pistache' } },
    { nom: 'Grand jour', photo: 'photos/4.jpg', choix: { personnes: 40, gout: 'Amande', decor: 'Fleurs', couleur: 'Blanc' } },
    { nom: 'Fiançailles', photo: 'photos/5.jpg', choix: { personnes: 20, gout: 'Vanille fraise', decor: 'Perles', couleur: 'Rose' } },
    { nom: 'Bougies bleues', photo: 'photos/6.jpg', choix: { personnes: 12, gout: 'Chocolat', decor: 'Simple', couleur: 'Bleu' } },
  ],
  // Utilisé seulement en mode démo. En vrai, tout vient du Google Sheet.
  DEMO: {
    nom: 'Atelier Démo',
    delaiJours: 2,
    maxParJour: 3,
    acomptePourcent: 30,
    minPersonnes: 6,
    maxPersonnes: 40,
    gouts: [
      { nom: 'Chocolat', prix: 50 },
      { nom: 'Vanille fraise', prix: 48 },
      { nom: 'Citron', prix: 48 },
      { nom: 'Amande', prix: 55 },
    ],
    decors: [
      { nom: 'Simple', supplement: 0 },
      { nom: 'Fleurs', supplement: 80 },
      { nom: 'Perles', supplement: 60 },
    ],
  },
};
