// Lancer : node --test tests/commande-gateaux/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '../../src/commande-gateaux');
const lire = (f) => fs.readFileSync(path.join(dir, f), 'utf8');

// Faux Google Sheet, juste assez pour exécuter Code.gs.
function installer(code = 'test-code') {
  const feuilles = {}, cache = {};
  const feuille = () => {
    const v = [];
    return { v, getMaxRows: () => 1000, appendRow: (l) => v.push([...l]), getDataRange: () => ({ getValues: () => v.map((l) => [...l]) }),
      getRange: (r, c) => ({ setNumberFormat() {}, setValue: (x) => { v[r - 1][c - 1] = x; } }) };
  };
  const ctx = vm.createContext({
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => feuilles[n] || null, insertSheet: (n) => (feuilles[n] = feuille()) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, x) => { cache[k] = x; } }) },
    Utilities: { formatDate: (_, z, f) => (f.includes('HH') ? '2027-01-04 10:00' : '2027-01-04') },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: (t) => ({ t, setMimeType() { return this; } }) },
  });
  vm.runInContext(lire('moteur.js') + lire('Code.gs').replace("CODE_ATELIER = ''", `CODE_ATELIER = '${code}'`), ctx);
  vm.runInContext('installer()', ctx);
  feuilles['Goûts'].appendRow(['Chocolat', 50, 'oui']);
  feuilles['Goûts'].appendRow(['Citron', 40, 'non']);
  return { feuilles, post: (d) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(d) } }).t), get: () => JSON.parse(ctx.doGet().t) };
}
const bonne = (x) => ({ action: 'commander', commande: { identifiant: 'a' + Math.random(), nom: 'Test', telephone: '06 00-00 00 00', date: '2027-01-08', personnes: 10, gout: 'Chocolat', decor: 'Simple', couleur: 'Rose', message: '', note: '', ...x } });

test('le prix est calculé par le script, jamais par le client', () => {
  const s = installer();
  const r = s.post(bonne({ total: 1, acompte: 0 }));
  assert.deepStrictEqual(r, { ok: true, numero: 101, total: 500, acompte: 150 });
});
test('la même commande envoyée deux fois compte une fois', () => {
  const s = installer(), d = bonne();
  assert.strictEqual(s.post(d).numero, s.post(d).numero);
  assert.strictEqual(s.feuilles.Commandes.v.length, 2);
});
test('un jour plein refuse, une annulation libère la place', () => {
  const s = installer();
  for (let i = 0; i < 3; i++) assert.ok(s.post(bonne()).ok);
  assert.match(s.post(bonne()).erreur, /complet/);
  assert.ok(s.post({ action: 'modifier', code: 'test-code', numero: 101, statut: 'Annulée' }).ok);
  assert.ok(s.post(bonne()).ok);
});
test('les mauvaises commandes sont refusées', () => {
  const s = installer();
  for (const x of [{ personnes: 2 }, { personnes: 10.5 }, { personnes: '10' }, { gout: 'Citron' }, { gout: 'Inconnu' }, { decor: 'x' }, { couleur: 'x' },
    { date: '2027-01-05' }, { date: '2027-02-31' }, { date: '2028-01-01' }, { date: '' }, { nom: ' ' }, { telephone: '123' }, { identifiant: '' }])
    assert.strictEqual(s.post(bonne(x)).ok, false, JSON.stringify(x));
  assert.strictEqual(s.post({ action: 'commander' }).ok, false);
});
test('un texte client ne devient jamais une formule', () => {
  const s = installer();
  s.post(bonne({ nom: '=1+1', note: '@x' }));
  assert.strictEqual(s.feuilles.Commandes.v[1][3], "'=1+1");
  assert.strictEqual(s.post({ action: 'liste', code: 'test-code' }).commandes[0].nom, '=1+1');
});
test('sans le bon code, rien ne sort', () => {
  const s = installer();
  s.post(bonne());
  assert.strictEqual(s.post({ action: 'liste', code: 'faux' }).commandes, undefined);
  assert.ok(!JSON.stringify(s.get()).includes('0600000000'));
  const vide = installer('');
  assert.strictEqual(vide.post({ action: 'liste', code: '' }).ok, false);
});
test('vingt mauvais codes bloquent l’accès', () => {
  const s = installer();
  for (let i = 0; i < 20; i++) s.post({ action: 'liste', code: 'faux' });
  assert.match(s.post({ action: 'liste', code: 'test-code' }).erreur, /Trop/);
});
