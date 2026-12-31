{
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v).replace(/[&<>"']/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]);
const demo = !REGLAGES.SCRIPT;
const TEINTES = { Rose: ['#f27d9b', '#d95a7c'], Blanc: ['#fffaf0', '#ead9c3'], Bleu: ['#8cc4ea', '#639fc9'], Pistache: ['#b5cf86', '#8fae5e'] };
const MIE = { Chocolat: '#6b3a26', Citron: '#f6dc62', Amande: '#e3b77c' };
const local = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const jourFr = (d, o) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', o);
const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

let menu, pris = {}, aujourdhui = local(), commandes = null, code = '', vues = new Set(), audio;
let c = { personnes: 12, couleur: 'Rose', message: '', nom: '', telephone: '', note: '', date: '', identifiant: nouvelId() };

/* ---------- Démo : le même comportement que le script Google, sans rien envoyer ---------- */
const CLE = 'gateaux-demo-1';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(base)); } catch { /* la démo marche sans mémoire */ } };
const exemples = () => [
  { numero: 101, nom: 'Exemple 1', telephone: '0600000000', date: dateDans(aujourdhui, 2), personnes: 20, gout: 'Chocolat', decor: 'Perles', couleur: 'Blanc', message: 'Mabrouk', note: '', statut: 'Confirmée', acompteRecu: true },
  { numero: 102, nom: 'Exemple 2', telephone: '0600000000', date: dateDans(aujourdhui, 3), personnes: 10, gout: 'Citron', decor: 'Simple', couleur: 'Pistache', message: '', note: 'Sans noix', statut: 'Nouvelle', acompteRecu: false },
].map((x) => ({ ...x, identifiant: 'ex' + x.numero, ...calculer(REGLAGES.DEMO, x) }));
let base = demo && (lire() || exemples());
if (demo && !base.some((x) => x.date >= aujourdhui)) base = exemples();
const compter = (l) => l.filter((x) => x.statut !== 'Annulée').reduce((r, x) => ({ ...r, [x.date]: (r[x.date] || 0) + 1 }), {});

async function api(d) {
  if (!demo) {
    const r = await fetch(REGLAGES.SCRIPT, d ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) } : undefined);
    return r.json();
  }
  if (!d) return { ok: true, menu: REGLAGES.DEMO, pris: compter(base), aujourdhui };
  if (d.action === 'liste') return { ok: true, commandes: base, menu: REGLAGES.DEMO, aujourdhui };
  if (d.action === 'modifier') { Object.assign(base.find((x) => x.numero === d.numero), d.statut ? { statut: d.statut } : { acompteRecu: d.acompteRecu }); garder(); return { ok: true }; }
  const deja = base.find((x) => x.identifiant === d.commande.identifiant);
  if (deja) return { ok: true, numero: deja.numero, total: deja.total, acompte: deja.acompte };
  const r = verifier(REGLAGES.DEMO, d.commande, aujourdhui, compter(base));
  if (!r.ok) return r;
  const n = { ...r.commande, numero: Math.max(100, ...base.map((x) => x.numero)) + 1, statut: 'Nouvelle', acompteRecu: false };
  base = [...base, n]; garder();
  return { ok: true, numero: n.numero, total: n.total, acompte: n.acompte };
}

/* ---------- Le gâteau dessiné ---------- */
function gateau(x) {
  const etages = x.personnes <= 12 ? 1 : x.personnes <= 24 ? 2 : 3;
  const [clair, sombre] = TEINTES[x.couleur], mie = MIE[x.gout] || '#f7d9a8';
  let s = '', y = 318;
  for (let i = 0; i < etages; i++) {
    const w = (etages === 1 ? 230 + x.personnes * 3 : 290) - i * 78, h = etages === 1 ? 120 : 84, g = 220 - w / 2, d = 220 + w / 2, r = w * 0.1;
    y -= h;
    s += `<path d="M${g} ${y}v${h}a${w / 2} ${r} 0 0 0 ${w} 0v${-h}z" fill="${clair}"/><path d="M${d - w * 0.2} ${y}v${h + r * 0.75}q${w * 0.19} ${-r * 0.2} ${w * 0.2} ${-r * 0.75}v${-h}z" fill="${sombre}" opacity=".55"/>`;
    if (i === 0) s += `<path d="M${g + 26} ${y + 34}l46 ${r * 0.9}v${h - 42}l-46 ${-r * 0.75}z" fill="${mie}"/><path d="M${g + 26} ${y + 34 + (h - 42) / 2}l46 ${r * 0.8}" stroke="${clair}" stroke-width="7"/>`;
    s += `<ellipse cx="220" cy="${y}" rx="${w / 2}" ry="${r}" fill="${clair}"/><ellipse cx="220" cy="${y}" rx="${w / 2 - 7}" ry="${r - 5}" fill="#fff" opacity=".32"/>`;
    const n = 11;
    for (let k = 0; k < n; k++) {
      const a = Math.PI * (k + 0.5) / n, px = 220 - Math.cos(a) * w / 2, py = y + Math.sin(a) * r;
      if (x.decor === 'Perles') s += `<circle cx="${px}" cy="${py + 5}" r="6" fill="#fffdf8" stroke="${sombre}"/>`;
      else if (x.decor === 'Fleurs') { if (k % 3 === 1) s += `<g transform="translate(${px} ${py + 4})">${[0, 72, 144, 216, 288].map((t) => `<circle r="7" cx="9" transform="rotate(${t})" fill="${x.couleur === 'Rose' ? '#fff2f5' : '#ef6a8c'}"/>`).join('')}<circle r="5" fill="#f5c542"/></g>`; }
      else if (k > 0 && k < n - 1) s += `<rect x="${px - 8}" y="${py - 4}" width="16" height="${16 + (k * 7) % 5 * 6}" rx="8" fill="#fff" opacity=".85"/>`;
    }
  }
  const haut = y, texte = x.message.trim(), bas = etages === 1 ? 266 : 292;
  for (const cx of [200, 220, 240]) s += `<rect x="${cx - 3}" y="${haut - 42}" width="6" height="40" rx="2" fill="#c4103c"/><path d="M${cx} ${haut - 62}q9 12 0 18q-9-6 0-18z" fill="#f59b1b"/>`;
  if (texte) s += `<rect x="${238 - 82}" y="${bas - 21}" width="180" height="34" rx="9" fill="#3b1420"/><text x="246" y="${bas + 1}" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="800" font-size="${texte.length > 15 ? 13 : 17}" fill="#fff">${esc(texte)}</text>`;
  return `<svg viewBox="0 ${etages === 3 ? 0 : etages === 2 ? 60 : 110} 440 ${etages === 3 ? 400 : etages === 2 ? 340 : 290}"><ellipse cx="220" cy="352" rx="195" ry="27" fill="#3b1420" opacity=".22"/><path d="M190 340h60l12 46h-84z" fill="#e6d9d0"/><ellipse cx="220" cy="336" rx="188" ry="25" fill="#d9c8bd"/><ellipse cx="220" cy="329" rx="188" ry="25" fill="#fff"/>${s}</svg>`;
}

/* ---------- Accueil : la carte vient de reglages.js, les prix du menu ---------- */
function accueil() {
  const l = REGLAGES.MODELES.map((m) => ({ ...m, prix: calculer(menu, m.choix) })).filter((m) => m.prix);
  $('modeles').innerHTML = l.map((m, i) => `<button type="button" data-i="${i}"><img src="${esc(m.photo)}" alt="" loading="lazy" width="800" height="800"><strong>${esc(m.nom)}</strong><b>${m.prix.total} DH</b><span>${m.choix.personnes} pers., ${esc(m.choix.gout.toLowerCase())}, décor ${esc(m.choix.decor.toLowerCase())}</span></button>`).join('');
  $('modeles').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    Object.assign(c, l[b.dataset.i].choix);
    $('merci').hidden = true; $('form').hidden = false;
    dessiner(); retenir(); $('vitrine').scrollIntoView();
  };
  $('infos').innerHTML = [
    ['Délai', `Commandez au moins ${menu.delaiJours} jours à l’avance.`],
    ['Confirmation', 'Vous envoyez la demande. L’atelier vous répond sur WhatsApp.'],
    ['Acompte', `${menu.acomptePourcent} % à la confirmation, le reste à la remise du gâteau.`],
  ].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('');
}

/* ---------- Vue client ---------- */
const boutons = (id, liste, cle, html) => { $(id).innerHTML = liste.map((n) => `<button type="button" data-v="${esc(n)}" aria-pressed="${c[cle] === n}">${html(n)}</button>`).join(''); };
function dessiner() {
  const prix = calculer(menu, c);
  $('gateau').innerHTML = gateau(c);
  $('personnes').textContent = c.personnes;
  $('moins').disabled = c.personnes <= menu.minPersonnes;
  $('plus').disabled = c.personnes >= menu.maxPersonnes;
  boutons('gouts', menu.gouts.map((g) => g.nom), 'gout', (n) => `${esc(n)}<span>${trouver(menu.gouts, n).prix} DH / pers.</span>`);
  boutons('decors', menu.decors.map((g) => g.nom), 'decor', (n) => { const p = trouver(menu.decors, n).supplement; return `${esc(n)}<span>${p ? `+ ${p} DH` : 'inclus'}</span>`; });
  boutons('couleurs', COULEURS, 'couleur', (n) => `<i class="pastille" style="background:${TEINTES[n][0]}"></i>${n}`);
  $('total').textContent = prix ? `${prix.total} DH` : '';
  $('acompte').textContent = prix && prix.acompte ? `dont ${prix.acompte} DH d’acompte` : '';
}
function dessinerJours() {
  const l = Array.from({ length: 21 }, (_, i) => dateDans(aujourdhui, menu.delaiJours + i));
  if (!l.includes(c.date) || (pris[c.date] || 0) >= menu.maxParJour) c.date = '';
  $('jours').innerHTML = l.map((d) => { const plein = (pris[d] || 0) >= menu.maxParJour; return `<button type="button" data-v="${d}" aria-pressed="${c.date === d}" ${plein ? 'disabled' : ''}>${jourFr(d, { weekday: 'short' })}<br>${jourFr(d, { day: 'numeric', month: 'short' })}${plein ? '<span>complet</span>' : ''}</button>`; }).join('');
}
for (const [id, cle] of [['gouts', 'gout'], ['decors', 'decor'], ['couleurs', 'couleur'], ['jours', 'date']])
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    c[cle] = b.dataset.v;
    if (cle === 'date') for (const x of $('jours').children) x.setAttribute('aria-pressed', x === b);
    else { dessiner(); [...$(id).children].find((x) => x.dataset.v === c[cle])?.focus(); }
    retenir();
  });
const pas = (n) => { c.personnes = Math.min(menu.maxPersonnes, Math.max(menu.minPersonnes, c.personnes + n)); dessiner(); retenir(); };
$('moins').onclick = () => pas(-2);
$('plus').onclick = () => pas(2);
for (const [id, cle] of [['message', 'message'], ['nomc', 'nom'], ['tel', 'telephone'], ['note', 'note']])
  $(id).addEventListener('input', (e) => { c[cle] = e.target.value; if (cle === 'message') $('gateau').innerHTML = gateau(c); retenir(); });
const retenir = () => { $('erreur').textContent = ''; return window.claude?.hot?.snapshot(() => ({ c })); };

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if ($('commander').disabled) return; // double clic
  $('erreur').textContent = '';
  const v = verifier(menu, c, aujourdhui, pris);
  if (!v.ok) { $('erreur').textContent = v.erreur; $('erreur').scrollIntoView({ block: 'center' }); return; }
  $('commander').disabled = true; $('commander').textContent = 'Envoi…';
  try {
    const r = await api({ action: 'commander', commande: c });
    if (!r.ok) { $('erreur').textContent = r.erreur; const m = await api(); if (m.ok) { pris = m.pris; dessinerJours(); } return; }
    pris[c.date] = (pris[c.date] || 0) + 1;
    $('merci').innerHTML = `<h2>Commande n° ${r.numero} envoyée</h2><p><b>${c.personnes} personnes, ${esc(c.gout)}</b>, pour le ${jourFr(c.date, { weekday: 'long', day: 'numeric', month: 'long' })}.</p><p>Total : <b>${r.total} DH</b>. Acompte à verser : <b>${r.acompte} DH</b>.</p><p>L’atelier vous écrit sur WhatsApp pour confirmer. Rien n’est débité ici.</p><div class="choix">${demo ? '<button type="button" class="fort" id="voir">Voir ce que reçoit l’atelier</button>' : ''}<button type="button" id="encore">Un autre gâteau</button></div>`;
    $('form').hidden = true; $('merci').hidden = false; $('merci').focus();
    if (demo) { $('voir').onclick = () => { location.hash = 'atelier'; montrer(); }; rafraichir(); }
    $('encore').onclick = () => { $('merci').hidden = true; $('form').hidden = false; dessinerJours(); };
    c = { ...c, identifiant: nouvelId(), date: '', message: '', note: '' };
    $('message').value = $('note').value = ''; dessiner(); retenir();
  } catch { $('erreur').textContent = 'La commande n’est pas partie. Vérifiez votre connexion et réessayez.'; }
  finally { $('commander').disabled = false; $('commander').textContent = 'Commander'; }
});

/* ---------- Vue atelier ---------- */
const SUITE = { Nouvelle: ['Confirmée', 'Confirmer'], Confirmée: ['Prête', 'Gâteau prêt'], Prête: ['Remise', 'Gâteau remis'] };
const ecrire = (x) => `Salam ${x.nom}, commande dialek n° ${x.numero} : gâteau ${x.gout}, ${x.personnes} personnes, nhar ${jourFr(x.date, { day: 'numeric', month: 'long' })}. Total ${x.total} DH. Bach n2kdouha, l'acompte howa ${x.acompte} DH. Chokran !`;
function fiche(x) {
  const m = ecrire(x), s = SUITE[x.statut];
  return `<article class="${vues.has(x.numero) ? '' : 'neuve'}"><h3>${esc(x.nom)}, n° ${x.numero}</h3><p class="etat">${esc(x.statut)}</p><p><b>${x.personnes} pers., ${esc(x.gout)}</b><br>${esc(x.decor)}, ${esc(x.couleur)}${x.message ? `<br>Texte : « ${esc(x.message)} »` : ''}${x.note ? `<br>Note : ${esc(x.note)}` : ''}</p><p>${esc(x.telephone)}<br><b>${x.total} DH</b>, acompte ${x.acompte} DH ${x.acompteRecu ? 'reçu' : 'pas encore reçu'}</p><div class="actes">${s ? `<button type="button" class="fort" data-n="${x.numero}" data-s="${s[0]}">${s[1]}</button>` : ''}<button type="button" data-n="${x.numero}" data-a="${x.acompteRecu ? 0 : 1}">${x.acompteRecu ? 'Annuler l’acompte' : 'Acompte reçu'}</button>${x.statut === 'Nouvelle' || x.statut === 'Confirmée' ? `<button type="button" data-n="${x.numero}" data-s="Annulée">Refuser</button>` : ''}</div><details><summary>Message prêt pour le client</summary><p>${esc(m)}</p>${demo ? '<small>En vrai, un bouton ouvre WhatsApp avec ce message.</small>' : `<a href="https://wa.me/212${x.telephone.slice(1)}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">Ouvrir WhatsApp</a>`}</details></article>`;
}
function dessinerAtelier() {
  const l = commandes.filter((x) => x.date >= aujourdhui && !['Annulée', 'Remise'].includes(x.statut)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.numero - b.numero));
  const n = l.filter((x) => x.statut === 'Nouvelle').length;
  $('nb').hidden = !n; $('nb').textContent = n;
  const occupe = compter(commandes);
  $('liste').innerHTML = [...new Set(l.map((x) => x.date))].map((d) => `<div class="jour"><h3>${jourFr(d, { weekday: 'long', day: 'numeric', month: 'long' })}</h3><b>${occupe[d]} sur ${menu.maxParJour}${occupe[d] >= menu.maxParJour ? ', complet' : ''}</b></div><div class="fiches">${l.filter((x) => x.date === d).map(fiche).join('')}</div>`).join('') || '<p>Aucune commande à préparer. La prochaine arrivera ici.</p>';
}
function sonner() {
  if (!audio) return;
  [0, 0.18].forEach((t, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = i ? 1175 : 880; g.gain.setValueAtTime(0.25, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + t + 0.4); o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.4); });
}
async function rafraichir() {
  const r = await api({ action: 'liste', code });
  if (!r.ok) return r;
  const premiere = !commandes, avant = new Set((commandes || []).map((x) => x.numero));
  const neuves = r.commandes.some((x) => !avant.has(x.numero));
  if (premiere) vues = new Set(r.commandes.map((x) => x.numero));
  const change = JSON.stringify(r.commandes) !== JSON.stringify(commandes);
  commandes = r.commandes.map((x) => ({ ...x })); menu = r.menu; aujourdhui = r.aujourdhui;
  if (change) dessinerAtelier();
  if (neuves && !premiere) sonner();
  return r;
}
$('liste').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-n]'); if (!b) return;
  const numero = +b.dataset.n; b.disabled = true;
  try {
    const r = await api({ action: 'modifier', code, numero, ...(b.dataset.s ? { statut: b.dataset.s } : { acompteRecu: b.dataset.a === '1' }) });
    if (!r.ok) throw new Error(r.erreur);
    vues.add(numero); await rafraichir(); $('panne').hidden = true;
    if (demo) { pris = compter(base); dessinerJours(); }
  } catch { b.disabled = false; $('panne').textContent = 'Le changement n’est pas enregistré. Réessayez.'; $('panne').hidden = false; }
});
$('son').onclick = () => { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); $('son').textContent = 'Son activé'; sonner(); };
$('entrer').addEventListener('submit', async (e) => {
  e.preventDefault(); code = $('code').value; $('refus').textContent = '';
  try { const r = await rafraichir(); if (r.ok) { $('code').value = ''; montrer(); setInterval(() => rafraichir().catch(() => {}), 10000); } else $('refus').textContent = r.erreur; }
  catch { $('refus').textContent = 'Pas de réponse. Vérifiez la connexion.'; }
});
function montrer() {
  const a = location.hash === '#atelier';
  $('client').hidden = $('accueil').hidden = $('pied').hidden = a; $('atelier').hidden = !a;
  $('entrer').hidden = !!commandes; $('tableau').hidden = !commandes;
  $('v-client').toggleAttribute('aria-current', !a); $('v-atelier').toggleAttribute('aria-current', a);
  if (a || location.hash === '#client') scrollTo({ top: 0, behavior: 'instant' });
}
$('v-client').onclick = () => { location.hash = 'client'; montrer(); };
$('v-atelier').onclick = () => { location.hash = 'atelier'; montrer(); };
addEventListener('hashchange', montrer);

async function demarrer(sauve) {
  try {
    const r = await api();
    if (!r.ok || !r.menu.gouts.length || !r.menu.decors.length) throw new Error('menu');
    ({ menu, pris, aujourdhui } = r);
  } catch { $('panne').textContent = 'Le menu ne s’affiche pas. Rechargez la page dans un moment.'; $('panne').hidden = false; $('client').hidden = $('accueil').hidden = $('pied').hidden = true; return; }
  c.gout = menu.gouts[0].nom; c.decor = menu.decors[0].nom;
  if (sauve?.c) c = { ...c, ...sauve.c };
  if (!calculer(menu, c)) { c.gout = menu.gouts[0].nom; c.decor = menu.decors[0].nom; }
  c.personnes = Math.min(menu.maxPersonnes, Math.max(menu.minPersonnes, c.personnes));
  $('message').value = c.message; $('nomc').value = c.nom; $('tel').value = c.telephone; $('note').value = c.note;
  $('nom').textContent = menu.nom; $('demo').hidden = $('vues').hidden = !demo;
  dessiner(); dessinerJours(); accueil();
  if (demo) await rafraichir();
  montrer();
}
const hot = window.claude?.hot;
hot?.ready ? hot.ready(demarrer) : demarrer(hot?.data);
}
