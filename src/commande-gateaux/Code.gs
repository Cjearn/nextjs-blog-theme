// Moteur de commande de gâteaux. À coller dans Apps Script avec « Moteur.gs ».
// Choisis un code long (3 mots et 4 chiffres). Vide = l'atelier reste fermé.
const CODE_ATELIER = '';

const TITRES = ['Numéro', 'Reçue le', 'Date', 'Nom', 'Téléphone', 'Personnes', 'Goût', 'Décor', 'Couleur',
  'Message', 'Note', 'Total', 'Acompte', 'Acompte reçu', 'Statut', 'Identifiant'];
const CHAMPS = ['numero', 'recue', 'date', 'nom', 'telephone', 'personnes', 'gout', 'decor', 'couleur',
  'message', 'note', 'total', 'acompte', 'acompteRecu', 'statut', 'identifiant'];

// À lancer une fois : crée les onglets. Remplis ensuite tes vrais goûts et tes vrais prix.
function installer() {
  onglet('Réglages', ['Clé', 'Valeur'], [['nom', ''], ['delaiJours', 2], ['maxParJour', 3],
    ['acomptePourcent', 30], ['minPersonnes', 6], ['maxPersonnes', 40]]);
  onglet('Goûts', ['Nom', 'Prix par personne', 'Disponible'], []);
  onglet('Décors', ['Nom', 'Supplément', 'Disponible'], [['Simple', 0, 'oui']]);
  onglet('Commandes', TITRES, []);
}

function onglet(nom, titres, lignes) {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  let f = classeur.getSheetByName(nom);
  if (f) return f;
  f = classeur.insertSheet(nom);
  // Format texte : garde le 0 des téléphones et bloque les formules.
  if (nom === 'Commandes') f.getRange(1, 1, f.getMaxRows(), titres.length).setNumberFormat('@');
  f.appendRow(titres);
  lignes.forEach((l) => f.appendRow(l));
  return f;
}

function lignes(nom) {
  const f = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nom);
  return f ? f.getDataRange().getValues().slice(1).filter((l) => l[0] !== '') : [];
}

function lireMenu() {
  const r = {};
  lignes('Réglages').forEach((l) => { r[l[0]] = l[1]; });
  const dispo = (l) => String(l[2]).trim().toLowerCase() === 'oui';
  return {
    nom: String(r.nom || ''),
    delaiJours: Number(r.delaiJours), maxParJour: Number(r.maxParJour), acomptePourcent: Number(r.acomptePourcent),
    minPersonnes: Number(r.minPersonnes), maxPersonnes: Number(r.maxPersonnes),
    gouts: lignes('Goûts').filter(dispo).map((l) => ({ nom: String(l[0]), prix: Number(l[1]) })).filter((g) => g.prix > 0),
    decors: lignes('Décors').filter(dispo).map((l) => ({ nom: String(l[0]), supplement: Number(l[1]) || 0 })),
  };
}

function lireCommandes() {
  return lignes('Commandes').map((l) => {
    const c = {};
    CHAMPS.forEach((k, i) => { c[k] = String(l[i]).replace(/^'/, ''); });
    ['numero', 'personnes', 'total', 'acompte'].forEach((k) => { c[k] = Number(c[k]); });
    c.acompteRecu = c.acompteRecu === 'oui';
    return c;
  });
}

function jours(commandes) {
  const pris = {};
  commandes.filter((c) => c.statut !== 'Annulée').forEach((c) => { pris[c.date] = (pris[c.date] || 0) + 1; });
  return pris;
}

function aujourdhui() {
  return Utilities.formatDate(new Date(), 'Africa/Casablanca', 'yyyy-MM-dd');
}

function repondre(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return repondre({ ok: true, menu: lireMenu(), pris: jours(lireCommandes()), aujourdhui: aujourdhui() });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return repondre({ ok: false, erreur: 'Demande illisible.' }); }
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(10000)) return repondre({ ok: false, erreur: 'Trop de demandes. Réessayez.' });
  try {
    if (d.action === 'commander') return repondre(commander(d.commande));
    const refus = codeRefuse(d.code);
    if (refus) return repondre({ ok: false, erreur: refus });
    if (d.action === 'liste') return repondre({ ok: true, commandes: lireCommandes(), menu: lireMenu(), aujourdhui: aujourdhui() });
    if (d.action === 'modifier') return repondre(modifier(d));
    return repondre({ ok: false, erreur: 'Action inconnue.' });
  } finally {
    verrou.releaseLock();
  }
}

// 20 mauvais codes en 10 minutes ferment l'accès pendant 10 minutes.
function codeRefuse(code) {
  const cache = CacheService.getScriptCache();
  const essais = Number(cache.get('essais') || 0);
  if (essais >= 20) return 'Trop d’essais. Attendez 10 minutes.';
  if (CODE_ATELIER && code === CODE_ATELIER) return null;
  cache.put('essais', String(essais + 1), 600);
  return 'Code incorrect.';
}

function sansFormule(v) {
  return /^[=+\-@\t\r]/.test(String(v)) ? "'" + v : v;
}

function commander(brut) {
  const toutes = lireCommandes();
  const deja = brut && toutes.find((c) => c.identifiant === String(brut.identifiant));
  if (deja) return { ok: true, numero: deja.numero, total: deja.total, acompte: deja.acompte };
  const r = verifier(lireMenu(), brut, aujourdhui(), jours(toutes));
  if (!r.ok) return r;
  const c = r.commande;
  c.numero = toutes.reduce((m, x) => Math.max(m, x.numero), 100) + 1;
  c.recue = Utilities.formatDate(new Date(), 'Africa/Casablanca', 'yyyy-MM-dd HH:mm');
  c.acompteRecu = 'non';
  c.statut = 'Nouvelle';
  const f = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Commandes');
  f.appendRow(CHAMPS.map((k) => sansFormule(c[k])));
  return { ok: true, numero: c.numero, total: c.total, acompte: c.acompte };
}

function modifier(d) {
  const f = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Commandes');
  const rang = f.getDataRange().getValues().findIndex((l, i) => i > 0 && Number(l[0]) === Number(d.numero));
  if (rang < 1) return { ok: false, erreur: 'Commande introuvable.' };
  if (d.statut !== undefined) {
    if (!STATUTS.includes(d.statut)) return { ok: false, erreur: 'Statut inconnu.' };
    f.getRange(rang + 1, CHAMPS.indexOf('statut') + 1).setValue(d.statut);
  }
  if (d.acompteRecu !== undefined)
    f.getRange(rang + 1, CHAMPS.indexOf('acompteRecu') + 1).setValue(d.acompteRecu ? 'oui' : 'non');
  return { ok: true };
}
