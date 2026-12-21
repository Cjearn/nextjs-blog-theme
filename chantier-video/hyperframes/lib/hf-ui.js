/*
 * Aides partagées par les compositions HyperFrames (écrit à la main).
 * - Les textes issus du JSON sont toujours insérés via textContent (échappement natif).
 * - Toutes les animations sont des tweens GSAP posés à des instants fixes :
 *   aucune horloge, aucun requestAnimationFrame.
 */
(function () {
  var E = window.SiteEngine;
  var P = E.normalizeProject(window.PROJECT_DATA || {});
  var L = E.getLayout('landscape');

  function el(tag, cls, parent, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    if (parent) parent.appendChild(n);
    return n;
  }
  function place(n, r) {
    n.style.left = r.x + 'px';
    n.style.top = r.y + 'px';
    if (r.w !== undefined) n.style.width = r.w + 'px';
    if (r.h !== undefined) n.style.height = r.h + 'px';
    return n;
  }
  /** Remplit les éléments [data-bind="champ"] avec la valeur du projet (ou le texte par défaut). */
  function bind(root) {
    root.querySelectorAll('[data-bind]').forEach(function (n) {
      var v = P[n.getAttribute('data-bind')];
      if (v !== null && v !== undefined && v !== '') n.textContent = String(v);
      else if (n.hasAttribute('data-hide-empty')) n.style.display = 'none';
    });
  }
  /** Instancie un <template> et renvoie son premier élément. */
  function fromTemplate(root, id) {
    var tpl = root.querySelector('template#' + id);
    return tpl.content.firstElementChild.cloneNode(true);
  }
  var ICONS = {
    structure: '<path d="M4 20h16M6 20V9M12 20V9M18 20V9M3 9h18M5 9l7-5 7 5"/>',
    facade: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h3v3H8zM13 7h3v3h-3zM8 13h3v3H8zM13 13h3v3h-3z"/>',
    plumbing: '<path d="M12 3c3 4.2 5 7 5 9.5a5 5 0 0 1-10 0C7 10 9 7.2 12 3z"/>',
    electricity: '<path d="M13 2L5 13h6l-1 9 8-11h-6l1-9z"/>',
    partitions: '<path d="M4 20V5h16v15M4 12h7M15 12h5M11 5v15"/>',
    finishing: '<rect x="4" y="3" width="13" height="6" rx="1.5"/><path d="M17 6h3v5h-8v3M12 14v7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.4v.1"/>',
    camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    flag: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
    work: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.5l2.7 2.7L16.5 9"/>'
  };
  function icon(name, size, color) {
    var w = document.createElement('span');
    w.className = 'icon';
    w.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.work) + '</svg>';
    return w;
  }
  /** Apparition par fondu + montée. */
  function fadeUp(tl, n, at, dur, dist) {
    tl.fromTo(n, { opacity: 0, y: dist === undefined ? 26 : dist }, { opacity: 1, y: 0, duration: dur || 0.6, ease: 'power3.out' }, at);
  }
  function fadeOut(tl, n, at, dur) {
    tl.to(n, { opacity: 0, duration: dur || 0.4, ease: 'power1.in' }, at);
  }
  /** Révélation par masque : l'élément .mask > * monte depuis la ligne de base. */
  function mask(tl, inner, at, dur) {
    tl.fromTo(inner, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: dur || 0.8, ease: 'power3.out' }, at);
  }
  /** Compteur numérique déterministe (format français). */
  function counter(tl, n, to, at, dur, decimals) {
    var o = { v: 0 };
    n.textContent = '0';
    tl.to(o, {
      v: to, duration: dur || 2.4, ease: 'power2.inOut',
      modifiers: { v: function (v) { n.textContent = Number(v).toFixed(decimals || 0).replace('.', ','); return v; } }
    }, at);
  }
  function bar(tl, fill, pct, at, dur) {
    tl.fromTo(fill, { width: '0%' }, { width: Math.max(0, Math.min(100, pct)) + '%', duration: dur || 2.4, ease: 'power2.inOut' }, at);
  }
  /** Fond navy + scrim latéral pour la lisibilité. */
  function scrim(root, tl, start, end, side) {
    var s = el('div', 'scrim scrim-' + (side || 'right'), root);
    tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.6 }, start);
    tl.to(s, { opacity: 0, duration: 0.5 }, end - 0.5);
    return s;
  }
  function header(root, tl, rect, eyebrow, title, at, exitAt) {
    var h = place(el('div', 'scene-header', root), rect);
    var e = el('div', 'eyebrow accent', h, eyebrow);
    var m = el('div', 'mask', h);
    var t = el('div', 'h-title clamp-1', m, title);
    fadeUp(tl, e, at, 0.5, 14);
    mask(tl, t, at + 0.15, 0.8);
    if (exitAt !== undefined) fadeOut(tl, h, exitAt, 0.4);
    return h;
  }
  /** Coche animée (cercle puis trait) — validation d'une tâche. */
  function check(tl, parent, at, size, color) {
    var w = document.createElement('span');
    w.className = 'icon';
    var C = 2 * Math.PI * 10;
    w.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="' + color + '" opacity="0.14"/><circle class="ring" cx="12" cy="12" r="10" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round" transform="rotate(-90 12 12)" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/><path class="tick" d="M7.5 12.4l3 3 6-6.4" fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="13" stroke-dashoffset="13"/></svg>';
    parent.appendChild(w);
    tl.to(w.querySelector('.ring'), { attr: { 'stroke-dashoffset': 0 }, duration: 0.45, ease: 'power2.out' }, at);
    tl.to(w.querySelector('.tick'), { attr: { 'stroke-dashoffset': 0 }, duration: 0.35, ease: 'power2.out' }, at + 0.3);
    return w;
  }

  window.HF = {
    E: E, P: P, L: L, el: el, place: place, bind: bind, fromTemplate: fromTemplate, icon: icon,
    fadeUp: fadeUp, fadeOut: fadeOut, mask: mask, counter: counter, bar: bar, scrim: scrim, header: header, check: check,
    scene: function (id) { return E.SCENES.filter(function (s) { return s.id === id; })[0]; },
    statusColor: { resolved: '#44C486', 'in-progress': '#F28C28', attention: '#E85D5D' },
    categoryLabel: { structure: 'Structure', facade: 'Façade', plumbing: 'Plomberie', electricity: 'Électricité', partitions: 'Cloisons', finishing: 'Finitions' }
  };
})();
