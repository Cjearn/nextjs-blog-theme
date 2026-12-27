{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = {
  en: { tabs: ['Price', 'Speak', 'Plan', 'Safe'], h: 'How much are they asking?', what: 'What for?', price: 'Their price', fair: 'Fair price', a: 'a little high', bad: 'Too much', low: 'Suspiciously cheap', fairT: 'You can say yes.', aT: 'Push back a little.', badT: 'x times the top fair price. Do not pay this.', lowT: 'Check the quality before you pay.', usual: 'Usual price', start: 'Offer first', aim: 'Aim for', stop: 'Walk away above', fixed: 'This is not haggled. Ask for the meter or the printed price.', say: 'Say this', where: 'Where to buy it', map: 'Open map', paid: 'What did you pay in the end?', save: 'Save', undo: 'Undo last', saved: 'You have saved', copy: 'Copy to share', copied: 'Copied', src: 'Price ranges compared from online sources, {d}. They are a guide: season, quality and area change them.', check: 'Sources disagree on this one, so treat it as a rough guide.', pp: 'per person', sp: 'Say it in Darija', spT: 'Tap play. Or show the card to the person in front of you.', show: 'Show', close: 'Close', novoice: 'This phone has no Arabic voice. Show the card instead.', tempvoice: 'Voice: your phone\'s Arabic voice.', pl: 'What will your trip cost?', plT: 'Write one line per day. Taxi, hammam, train, Sahara and amounts like "gifts 500 DH" are priced for you.', days: 'Start from a route', nd: 'days', ppl: 'Travelers', style: 'Style', trip: 'Your trip, one line per day', whole: 'Whole trip', each: 'per person', perday: 'per person per day', room: 'Rooms', food: 'Meals', tax: 'City tax, paid at the hotel in cash', act: 'Taxi, transport and activities', yours: 'Your own amounts', desert: 'The Sahara tour price already covers 2 nights.', noflight: 'Flights are not included.', seen: 'Priced from your text', nights: 'nights', sf: 'Stay calm, know the trick', sfT: 'Most trips go well. These eight tricks explain most of the bad stories.', solo: 'Traveling alone as a woman', soloL: ['Book the first airport transfer through your riad.', 'Walk as if you know the way, even when you do not. Check your map inside a shop.', 'Sit in the back of taxis and send the plate to a friend.', 'If someone follows you, go into a shop, a hotel or a pharmacy and ask for help.', 'Say no once, firmly, and stop answering. You owe nobody a conversation.'], hot: 'Hotel fees nobody mentions', hotT: 'In a Marrakech riad, expect about 26 DH per person per night in tourist taxes, usually in cash. Ask before you book if it is included.', em: 'Emergency numbers', emL: ['Police, in town', 'Ambulance and fire', 'Gendarmerie, outside town'], ecl: 'Solar eclipse, 2 August 2027', eclT: 'The north of Morocco, including Tangier and Tetouan, is in the path of totality that morning. Rooms and ferries will fill early, so book well ahead. Bring certified eclipse glasses.' },
  fr: { tabs: ['Prix', 'Parler', 'Budget', 'Serein'], h: 'On vous demande combien ?', what: 'Pour quoi ?', price: 'Leur prix', fair: 'Juste prix', a: 'Un peu élevé', bad: 'Trop cher', low: 'Étrangement bas', fairT: 'Vous pouvez dire oui.', aT: 'Négociez un peu.', badT: 'x fois le haut du juste prix. Ne payez pas ça.', lowT: 'Vérifiez la qualité avant de payer.', usual: 'Prix habituel', start: 'Proposez', aim: 'Visez', stop: 'Partez au-dessus de', fixed: 'Ça ne se négocie pas. Demandez le compteur ou le prix affiché.', say: 'Dites ceci', where: 'Où l\'acheter', map: 'Voir la carte', paid: 'Combien avez-vous payé au final ?', save: 'Garder', undo: 'Annuler le dernier', saved: 'Vous avez économisé', copy: 'Copier pour partager', copied: 'Copié', src: 'Fourchettes comparées sur plusieurs sources en ligne, {d}. C\'est un repère : la saison, la qualité et le quartier les font varier.', check: 'Les sources se contredisent pour ce prix : prenez-le comme un ordre de grandeur.', pp: 'par personne', sp: 'Dites-le en darija', spT: 'Touchez lecture. Ou montrez la carte à la personne en face.', show: 'Montrer', close: 'Fermer', novoice: 'Ce téléphone n\'a pas de voix arabe. Montrez plutôt la carte.', tempvoice: 'Voix : la voix arabe de votre téléphone.', pl: 'Combien coûtera votre voyage ?', plT: 'Écrivez une ligne par jour. Taxi, hammam, train, Sahara et montants comme « cadeaux 500 DH » sont chiffrés pour vous.', days: 'Partir d\'un itinéraire', nd: 'jours', ppl: 'Voyageurs', style: 'Style', trip: 'Votre voyage, une ligne par jour', whole: 'Tout le voyage', each: 'par personne', perday: 'par personne et par jour', room: 'Chambres', food: 'Repas', tax: 'Taxe de séjour, payée à l\'hôtel en espèces', act: 'Taxis, transports et activités', yours: 'Vos montants', desert: 'Le prix du circuit Sahara couvre déjà 2 nuits.', noflight: 'Les vols ne sont pas compris.', seen: 'Chiffré à partir de votre texte', nights: 'nuits', sf: 'Restez serein, connaissez l\'astuce', sfT: 'La plupart des voyages se passent bien. Ces huit pièges expliquent l\'essentiel des mauvaises histoires.', solo: 'Voyager seule', soloL: ['Réservez le premier transfert aéroport avec votre riad.', 'Marchez comme si vous connaissiez le chemin. Regardez la carte à l\'intérieur d\'une boutique.', 'Montez à l\'arrière du taxi et envoyez la plaque à une amie.', 'Si quelqu\'un vous suit, entrez dans une boutique, un hôtel ou une pharmacie et demandez de l\'aide.', 'Dites non une fois, fermement, puis ne répondez plus. Vous ne devez de conversation à personne.'], hot: 'Les frais d\'hôtel dont on ne parle pas', hotT: 'Dans un riad à Marrakech, comptez environ 26 DH de taxes par personne et par nuit, souvent en espèces. Demandez avant de réserver si c\'est compris.', em: 'Numéros d\'urgence', emL: ['Police, en ville', 'Ambulance et pompiers', 'Gendarmerie, hors des villes'], ecl: 'Éclipse solaire, 2 août 2027', eclT: 'Le nord du Maroc, dont Tanger et Tétouan, est sur la bande de totalité ce matin-là. Chambres et ferries se rempliront vite : réservez longtemps à l\'avance et prenez des lunettes d\'éclipse certifiées.' },
};
T.en.a = 'A little high';
for (const k in T.fr) if (typeof T.fr[k] === 'string') T.fr[k] = T.fr[k].replace(/ ([?!:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const KEY = 'chhal1', nav = (navigator.language || 'en').slice(0, 2);
const S = Object.assign({ lang: LANGS[nav] ? nav : 'en', cur: nav === 'en' ? 'USD' : ({ pl: 'PLN', sv: 'SEK', da: 'DKK', nb: 'NOK' }[nav] || 'EUR'), item: 'djellaba', price: '60', inMad: false, topic: 'taxi', days: 7, ppl: 2, style: 'mid', trip: null, wins: [] }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const ui = () => (S.lang === 'fr' ? 'fr' : 'en'), colon = () => (ui() === 'fr' ? '\u00a0: ' : ': '), t = k => T[ui()][k], ix = () => (ui() === 'fr' ? 1 : 0);
const nice = n => { const s = n < 20 ? 1 : n < 200 ? 5 : n < 2000 ? 10 : 50; return Math.max(1, Math.round(n / s) * s); };
const mad = n => nice(n).toLocaleString(ui()) + ' DH';
const home = n => { const v = n / RATES[S.cur]; return new Intl.NumberFormat(S.lang, { style: 'currency', currency: S.cur, maximumFractionDigits: v < 10 ? 1 : 0, minimumFractionDigits: 0 }).format(v); };
const num = v => parseFloat(String(v).replace(/\s/g, '').replace(',', '.')) || 0;
const toast = m => { $('#toast').textContent = m; clearTimeout(toast.t); toast.t = setTimeout(() => $('#toast').textContent = '', 3500); };

// Le verdict : juste jusqu'au haut de la fourchette, un peu élevé jusqu'à 1,5 fois, trop cher au-delà.
const judge = (p, [lo, hi]) => p < lo * 0.5 ? 'low' : p <= hi ? 'fair' : p <= hi * 1.5 ? 'a' : 'bad';
const offer = (p, [lo, hi]) => Math.min(Math.max(p / 3, lo * 0.7), lo);

const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';
const ph = id => { const p = PHRASES.find(x => x.id === id); return p ? `<div class="ph" data-ph="${p.id}"><button class="play" data-play="${p.id}" aria-label="Play">${PLAY}</button><div><b>${esc(p.tr[S.lang])}</b><span class="say">${esc(p.say)}</span></div><button data-show="${p.id}">${t('show')}</button></div>` : ''; };
const zel = () => `<svg class="zel" aria-hidden="true"><defs><pattern id="z" width="72" height="72" patternUnits="userSpaceOnUse"><g fill="none" stroke="#4d66f2" stroke-width="1.6"><path d="M36 8l8 8h12v12l8 8-8 8v12H44l-8 8-8-8H16V44l-8-8 8-8V16h12z"/><path d="M36 22l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#12238a"/><path d="M0 0l16 16M72 0L56 16M0 72l16-16M72 72L56 56M64 36h8M0 36h8M36 0v8M36 64v8"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#z)"/></svg>`;
const hero = (h, body) => `<section class="hero">${zel()}<div class="in"><h1>${h}</h1>${body}</div></section>`;

function verdict() {
  const it = ITEMS.find(i => i.id === S.item) || ITEMS[0], p = num(S.price) * (S.inMad ? 1 : RATES[S.cur]), [lo, hi] = it.p;
  let o = '';
  if (p > 0) {
    const v = judge(p, it.p), cls = { low: 'mid', fair: 'ok', a: 'mid', bad: 'bad' }[v], max = Math.max(hi * 2.2, p * 1.1), pc = x => (x / max * 100).toFixed(1) + '%', m = Math.min(Math.max(p / max * 100, 1), 99);
    const mult = (p / hi).toLocaleString(ui(), { maximumFractionDigits: 1 });
    o += `<div class="verdict"><div class="big ${cls}">${t(v)}</div><p>${v === 'bad' ? t('badT').replace('x', mult) : t(v + 'T')}</p></div>
    <div class="scale" style="--a:${pc(lo)};--b:${pc(hi)};--c:${pc(hi * 1.5)}"><em style="${m > 55 ? 'right:' + (100 - m) : 'left:' + m}%">${mad(p)}</em><i style="left:${m}%"></i><span style="left:0">${t('usual')}${colon()}${mad(lo)} – ${mad(hi)}</span></div>
    <p><b>${home(lo)} – ${home(hi)}</b>${it.pp ? ' ' + t('pp') : ''}</p>`;
    if (it.fix) o += `<p class="note">${t('fixed')}</p>`;
    else if (v !== 'low') { const a = offer(p, it.p), top = Math.min(hi, p), aim = Math.max(a, Math.min((lo + hi) / 2, p * 0.85)); o += `<div class="steps">${[['start', a], ['aim', aim], ['stop', top]].map(([k, n]) => `<div><small>${t(k)}</small><b>${mad(n)}</b><small>${home(n)}</small></div>`).join('')}</div>`; }
    o += `<h2>${t('say')}</h2>` + (it.g === 'taxi' ? ph('meter') + ph('othertaxi') : it.g === 'food' ? ph('menu') + ph('billwrong') : v === 'fair' ? ph('last') + ph('myprice') : ph('lower') + ph('last') + ph('looking'));
  }
  if (it.tip) o += `<p class="note">${it.tip[ui()]}</p>`;
  if (it.w) o += `<h2>${t('where')}</h2>` + it.w.map(w => `<div class="row"><span><strong>${w[0]}</strong><br>${w[1 + ix()]}</span><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w[3])}" target="_blank" rel="noopener">${t('map')}</a></div>`).join('');
  const sum = S.wins.reduce((a, b) => a + b, 0);
  o += `<h2>${t('paid')}</h2><div class="ask"><input id="paid" inputmode="decimal" aria-label="${t('paid')}" style="font:inherit;height:48px" placeholder="${S.inMad ? 'DH' : S.cur}"><button class="go" id="win">${t('save')}</button></div>`;
  if (sum > 0) o += `<div class="total"><small>${t('saved')}</small><div class="big">${home(sum)}</div><button id="share">${t('copy')}</button> <button id="undo">${t('undo')}</button></div>`;
  return o + `<p><small>${t('src').replace('{d}', CHECKED[ui()])}${it.q ? ' ' + t('check') : ''}</small></p>`;
}

// Lit le voyage écrit par le client. Les repas courants sont déjà dans le budget repas.
function cost() {
  const lines = S.trip.split('\n').filter(l => l.trim()), nights = Math.max(lines.length - 1, 0), st = STYLE[S.style], n = S.ppl, hit = {}; let own = 0;
  for (const l of lines) {
    let ids = ITEMS.filter(i => i.k && i.k.test(l)).map(i => i.id);
    if (ids.includes('airport-day')) ids = ids.filter(i => i !== 'taxi-day');
    if (ids.includes('essaouira')) ids = ids.filter(i => i !== 'intercity');
    if (ids.includes('spa')) ids = ids.filter(i => i !== 'hammam');
    if (ids.some(i => ['airport-day', 'intercity', 'essaouira'].includes(i)) && ids.includes('daytrip') && !/day trip|excursion/i.test(l)) ids = ids.filter(i => i !== 'daytrip');
    for (const i of ids) hit[i] = i === 'desert' ? 1 : (hit[i] || 0) + 1;
    for (const m of l.matchAll(/(\d+(?:[.,]\d+)?)\s*(dh|mad|dirhams?|€|eur|\$|usd|£|gbp|z[łl]|pln|sek|dkk|nok|kr)(?![a-z])/gi)) { const u = m[2].toLowerCase(), r = /^d|mad/.test(u) && u !== 'dkk' ? 1 : /€|eur/.test(u) ? RATES.EUR : /\$|usd/.test(u) ? RATES.USD : /£|gbp/.test(u) ? RATES.GBP : /z|pln/.test(u) ? RATES.PLN : RATES[u.toUpperCase()] || RATES[S.cur]; own += num(m[1]) * r; }
  }
  const rooms = Math.ceil(n / 2), paidNights = Math.max(nights - (hit.desert ? 2 : 0), 0), R = { room: st.room.map(x => x * rooms * paidNights), food: st.food.map(x => x * n * lines.length), tax: [CITYTAX * n * paidNights, CITYTAX * n * paidNights], act: [0, 0], yours: [own, own] }, seen = [];
  for (const id in hit) { const i = ITEMS.find(x => x.id === id); if (i.g === 'food' && id !== 'dinner') continue; const k = hit[id] * (i.pp ? n : id.startsWith('taxi') || id.startsWith('airport') ? Math.ceil(n / 3) : 1); R.act[0] += i.p[0] * k; R.act[1] += i.p[1] * k; seen.push(`${hit[id] > 1 ? hit[id] + ' × ' : ''}${i[ui()]}`); }
  return { R, seen, desert: hit.desert, nights: paidNights, rooms, days: lines.length, tot: [0, 1].map(j => Object.values(R).reduce((a, x) => a + x[j], 0)) };
}
function bill() {
  const c = cost(), n = S.ppl, r = x => x[0] === x[1] ? home(x[0]) : `${home(x[0])} – ${home(x[1])}`;
  if (!c.days) return '';
  return `<div class="total"><small>${t('whole')}, ${c.days} ${t('nd')}</small><div class="big">${r(c.tot)}</div><p>${r(c.tot.map(x => x / n))} ${t('each')}<br><small>${r(c.tot.map(x => x / n / c.days))} ${t('perday')}</small></p></div>` + ['room', 'food', 'act', 'tax', 'yours'].filter(k => c.R[k][1]).map(k => `<div class="row"><span>${t(k)}${k === 'room' ? ` (${c.rooms} × ${c.nights} ${t('nights')})` : ''}</span><b>${r(c.R[k])}</b></div>`).join('') + (c.seen.length ? `<p><small>${t('seen')}${colon()}${c.seen.join(', ')}.</small></p>` : '') + `<p><small>${c.desert ? t('desert') + ' ' : ''}${t('noflight')} ${t('src').replace('{d}', CHECKED[ui()])}</small></p>`;
}

const V = {
  price: () => hero(t('h'), `<label for="item">${t('what')}</label><select id="item">${Object.entries(GROUPS).map(([g, n]) => `<optgroup label="${n[ix()]}">${ITEMS.filter(i => i.g === g).map(i => `<option value="${i.id}"${i.id === S.item ? ' selected' : ''}>${i[ui()]}</option>`).join('')}</optgroup>`).join('')}</select><label for="price">${t('price')}</label><div class="ask"><input id="price" inputmode="decimal" autocomplete="off" value="${esc(S.price)}"><div class="seg"><button data-mad="0" aria-pressed="${!S.inMad}">${S.cur}</button><button data-mad="1" aria-pressed="${!!S.inMad}">DH</button></div></div>`) + `<div class="in" id="out">${verdict()}</div>`,
  speak: () => hero(t('sp'), `<p>${t('spT')}</p>`) + `<div class="in"><div class="chips" style="margin-top:16px">${Object.entries(TOPICS).map(([k, n]) => `<button data-topic="${k}" aria-pressed="${k === S.topic}">${n[ix()]}</button>`).join('')}</div>${PHRASES.filter(p => p.t === S.topic).map(p => ph(p.id)).join('')}${AUDIO.length < PHRASES.length ? `<p><small>${t('tempvoice')}</small></p>` : ''}</div>`,
  plan: () => { if (S.trip == null) S.trip = ROUTES[S.days][ui()].join('\n'); return hero(t('pl'), `<p>${t('plT')}</p>`) + `<div class="in"><h2>${t('days')}</h2><div class="chips">${Object.keys(ROUTES).map(d => `<button data-days="${d}" aria-pressed="${+d === +S.days}">${d} ${t('nd')}</button>`).join('')}</div><div class="two"><label>${t('ppl')}<select id="ppl">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option${n === S.ppl ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>${t('style')}<select id="style">${Object.entries(STYLE).map(([k, s]) => `<option value="${k}"${k === S.style ? ' selected' : ''}>${s[ui()]}</option>`).join('')}</select></label></div><p><label for="trip">${t('trip')}</label></p><textarea id="trip" rows="${Math.min(S.days, 10) + 1}">${esc(S.trip)}</textarea><div id="bill">${bill()}</div></div>`; },
  safe: () => hero(t('sf'), `<p>${t('sfT')}</p>`) + `<div class="in">${SCAMS.map(s => `<details><summary>${s[ui()][0]}</summary><p>${s[ui()][1]}</p><p><strong>${s[ui()][2]}</strong></p>${s.ph ? ph(s.ph) : ''}</details>`).join('')}<h2>${t('solo')}</h2><ul>${t('soloL').map(x => `<li>${x}</li>`).join('')}</ul>${ph('husband')}${ph('away')}${ph('police')}<h2>${t('em')}</h2><div class="sos">${['19', '15', '177'].map((n, i) => `<a href="tel:${n}"><b>${n}</b>${t('emL')[i]}</a>`).join('')}</div>${ph('help')}${ph('doctor')}<h2>${t('hot')}</h2><p>${t('hotT')}</p>${ph('included')}<h2>${t('ecl')}</h2><p>${t('eclT')}</p></div>`,
};
const ICON = { price: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>', speak: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', plan: '<path d="M4 6h16v14H4zM4 11h16M9 3v5M15 3v5"/>', safe: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>' };
const tab = () => { const h = location.hash.slice(1); return V[h] ? h : 'price'; };
function draw(top) {
  document.documentElement.lang = ui();
  $('#lang').innerHTML = Object.entries(LANGS).map(([k, n]) => `<option value="${k}"${k === S.lang ? ' selected' : ''}>${n}</option>`).join('');
  $('#cur').innerHTML = Object.keys(RATES).map(k => `<option${k === S.cur ? ' selected' : ''}>${k}</option>`).join('');
  $('#view').innerHTML = V[tab()]();
  $('#tabs').innerHTML = '<div>' + Object.keys(V).map((k, i) => `<a href="#${k}"${k === tab() ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${t('tabs')[i]}</a>`).join('') + '</div>';
  if (top) scrollTo(0, 0);
  keep();
}

let au;
function play(id) {
  const p = PHRASES.find(x => x.id === id), on = v => document.querySelectorAll(`[data-ph="${id}"]`).forEach(e => e.classList.toggle('on', v));
  if (au) au.pause();
  if (AUDIO.includes(id)) { au = new Audio(`audio/${id}.mp3`); au.onended = () => on(false); on(true); au.play().catch(() => { on(false); toast(t('novoice')); }); return; }
  const sy = window.speechSynthesis, vs = sy ? sy.getVoices().filter(v => /^ar/i.test(v.lang)) : [];
  if (!vs.length) return toast(t('novoice'));
  sy.cancel(); const u = new SpeechSynthesisUtterance(p.ar); u.voice = vs.find(v => /MA/i.test(v.lang)) || vs[0]; u.lang = u.voice.lang; u.rate = .85; u.onend = u.onerror = () => on(false); on(true); sy.speak(u);
}
if (window.speechSynthesis) speechSynthesis.getVoices();
function show(id) { const p = PHRASES.find(x => x.id === id), c = $('#card'); c.innerHTML = `<div class="ar" lang="ar" dir="rtl">${esc(p.ar)}</div><p>${esc(p.tr[S.lang])}</p><button id="close">${t('close')}</button>`; c.hidden = false; $('#close').focus(); }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.play) play(d.play);
  else if (d.show) show(d.show);
  else if (b.id === 'close') $('#card').hidden = true;
  else if (d.mad) { S.inMad = d.mad === '1'; draw(); }
  else if (d.topic) { S.topic = d.topic; draw(); }
  else if (d.days) { S.days = +d.days; S.trip = ROUTES[S.days][ui()].join('\n'); draw(); }
  else if (b.id === 'win') { const r = S.inMad ? 1 : RATES[S.cur], raw = $('#paid').value, g = (num(S.price) - num(raw)) * r; if (raw && g > 0) { S.wins.push(g); draw(); } }
  else if (b.id === 'undo') { S.wins.pop(); draw(); }
  else if (b.id === 'share') { const s = home(S.wins.reduce((a, c) => a + c, 0)); navigator.clipboard?.writeText(ui() === 'fr' ? `J'ai économisé ${s} au Maroc en connaissant le juste prix.` : `I saved ${s} in Morocco by knowing the fair price.`).then(() => toast(t('copied')), () => {}); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#card').hidden = true; });
document.addEventListener('input', e => {
  const i = e.target.id, v = e.target.value;
  if (i === 'price') { S.price = v; $('#out').innerHTML = verdict(); keep(); }
  if (i === 'trip') { S.trip = v; $('#bill').innerHTML = bill(); keep(); }
});
document.addEventListener('change', e => {
  const i = e.target.id, v = e.target.value;
  if (i === 'item') S.item = v; else if (i === 'ppl') S.ppl = +v; else if (i === 'style') S.style = v; else if (i === 'cur') S.cur = v;
  else if (i === 'lang') { const old = ROUTES[S.days][ui()].join('\n'); const same = S.trip === old; S.lang = v; if (same) S.trip = null; } else return;
  draw();
});
addEventListener('hashchange', () => draw(true));
draw();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
