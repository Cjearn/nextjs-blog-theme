// Le seul fichier à changer pour une nouvelle pâtisserie.
// SCRIPT vide = mode démo : rien n'est envoyé, tout reste sur l'appareil.
const REGLAGES = {
  SCRIPT: '',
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
