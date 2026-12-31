// Règles communes à la page et au script Google (à coller aussi dans « Moteur.gs »).
const STATUTS = ['Nouvelle', 'Confirmée', 'Prête', 'Remise', 'Annulée'];
const COULEURS = ['Rose', 'Blanc', 'Bleu', 'Pistache'];

function trouver(liste, nom) {
  return liste.find((x) => x.nom === nom);
}

function calculer(menu, c) {
  const gout = trouver(menu.gouts, c.gout);
  const decor = trouver(menu.decors, c.decor);
  if (!gout || !decor) return null;
  const total = Math.round(gout.prix * c.personnes + decor.supplement);
  return { total, acompte: Math.round((total * menu.acomptePourcent) / 100) };
}

function telephoneMaroc(t) {
  const n = String(t || '').replace(/[\s.\-()]/g, '').replace(/^(\+|00)212/, '0').replace(/^212/, '0');
  return /^0[5-7]\d{8}$/.test(n) ? n : null;
}

function dateDans(jour, n) {
  const d = new Date(jour + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function dateValide(d) {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(d + 'T12:00:00Z')) && dateDans(d, 0) === d;
}

// pris = { '2027-01-05': 2, ... } : gâteaux déjà réservés par jour
function verifier(menu, c, aujourdhui, pris) {
  const non = (erreur) => ({ ok: false, erreur });
  const texte = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  if (!c || typeof c !== 'object') return non('Commande illisible.');
  const p = c.personnes;
  if (!Number.isInteger(p) || p < menu.minPersonnes || p > menu.maxPersonnes)
    return non(`Choisissez entre ${menu.minPersonnes} et ${menu.maxPersonnes} personnes.`);
  const prix = calculer(menu, c);
  if (!prix) return non('Ce goût ou ce décor n’est plus disponible.');
  if (!COULEURS.includes(c.couleur)) return non('Choisissez une couleur.');
  const date = String(c.date || '');
  if (!dateValide(date)) return non('Choisissez une date.');
  if (date < dateDans(aujourdhui, menu.delaiJours)) return non('Cette date est trop proche. Choisissez-en une autre.');
  if (date > dateDans(aujourdhui, 90)) return non('Cette date est trop loin.');
  if ((pris[date] || 0) >= menu.maxParJour) return non('Ce jour est complet. Choisissez-en un autre.');
  const nom = texte(c.nom, 60);
  if (!nom) return non('Écrivez votre nom.');
  const telephone = telephoneMaroc(c.telephone);
  if (!telephone) return non('Vérifiez votre numéro : 10 chiffres, par exemple 06 00 00 00 00.');
  const identifiant = texte(c.identifiant, 60);
  if (!identifiant) return non('Commande illisible.');
  return {
    ok: true,
    commande: {
      identifiant, nom, telephone, date, personnes: p, gout: c.gout, decor: c.decor, couleur: c.couleur,
      message: texte(c.message, 22), note: texte(c.note, 200), total: prix.total, acompte: prix.acompte,
    },
  };
}
