/* Généré par scripts/build-hyperframes.mjs depuis src/engine — ne pas modifier à la main. */
"use strict";
var SiteEngine = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/engine/index.ts
  var index_exports = {};
  __export(index_exports, {
    DURATION_S: () => DURATION_S,
    FPS: () => FPS,
    MAX_STEPS: () => MAX_STEPS,
    MAX_VISIBLE_ISSUES: () => MAX_VISIBLE_ISSUES,
    MAX_VISIBLE_PHOTOS: () => MAX_VISIBLE_PHOTOS,
    MAX_VISIBLE_WORKS: () => MAX_VISIBLE_WORKS,
    OVERVIEW_TIMES: () => OVERVIEW_TIMES,
    SCENES: () => SCENES,
    activeStepIndex: () => activeStepIndex,
    audioCues: () => audioCues,
    buildingsGeometry: () => buildingsGeometry,
    cameraAt: () => cameraAt,
    clamp: () => clamp,
    clamp01: () => clamp01,
    easeInOut: () => easeInOut,
    easeOut: () => easeOut,
    escapeXml: () => escapeXml,
    formatPercent: () => formatPercent,
    getLayout: () => getLayout,
    issueSchedule: () => issueSchedule,
    lerp: () => lerp,
    normalizeCategory: () => normalizeCategory,
    normalizeProject: () => normalizeProject,
    photoRects: () => photoRects,
    photoSchedule: () => photoSchedule,
    ramp: () => ramp,
    renderSite: () => renderSite,
    scene: () => scene,
    siteStateAt: () => siteStateAt,
    smooth: () => smooth,
    stepSchedule: () => stepSchedule,
    windowed: () => windowed,
    workSchedule: () => workSchedule
  });

  // src/styles/theme.ts
  var palette = {
    night: "#0B1730",
    construction: "#1F4E79",
    concrete: "#D8D4CC",
    safety: "#F28C28",
    progress: "#44C486",
    alert: "#E85D5D",
    paper: "#F5F1E8",
    textGrey: "#9EACC1"
  };
  var scenePalette = {
    background: "#0B1730",
    ground: "#102041",
    groundEdge: "#0D1A36",
    road: "#16284A",
    roadMark: "#2E4570",
    sidewalk: "#1A2E52",
    cityTop: "#24385E",
    cityAccent: "#2B4470",
    lot: "#C9C4BA",
    lotDark: "#B5AFA3",
    concrete: palette.concrete,
    slab: "#E4E0D8",
    glass: "#3F77A8",
    panel: palette.paper,
    steel: "#8E9BB0",
    crane: palette.safety,
    tree: "#1F3D52",
    plumbing: "#5C9BD1",
    electricity: "#E9B44C",
    partition: "#EDE8DE",
    finishing: "#CFE3F2",
    workerLegs: "#1B2B4B"
  };
  var fonts = {
    fallback: '"Inter", "Helvetica Neue", Arial, "Liberation Sans", "DejaVu Sans", sans-serif'
  };
  var statusColors = {
    resolved: palette.progress,
    "in-progress": palette.safety,
    attention: palette.alert
  };

  // src/engine/normalize.ts
  var str = (v, max = 140) => {
    if (typeof v !== "string" && typeof v !== "number") return null;
    const s = String(v).replace(/\s+/g, " ").trim();
    if (!s) return null;
    return s.length > max ? s.slice(0, max - 1).trimEnd() + "\u2026" : s;
  };
  var num = (v) => {
    const n = typeof v === "string" ? Number(v.replace(",", ".").replace("%", "")) : Number(v);
    return typeof v === "boolean" || v === null || v === void 0 || v === "" || !Number.isFinite(n) ? null : n;
  };
  var clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  var pct = (v) => {
    const n = num(v);
    return n === null ? null : clamp(Math.round(n * 10) / 10, 0, 100);
  };
  var HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
  var color = (v, fallback) => typeof v === "string" && HEX.test(v.trim()) ? v.trim() : fallback;
  var CATEGORY_ALIASES = {
    structure: "structure",
    "gros-oeuvre": "structure",
    "gros oeuvre": "structure",
    "gros \u0153uvre": "structure",
    facade: "facade",
    fa\u00E7ade: "facade",
    enveloppe: "facade",
    plumbing: "plumbing",
    plomberie: "plumbing",
    cvc: "plumbing",
    electricity: "electricity",
    electrical: "electricity",
    electricite: "electricity",
    \u00E9lectricit\u00E9: "electricity",
    partitions: "partitions",
    partition: "partitions",
    cloisons: "partitions",
    cloison: "partitions",
    finishing: "finishing",
    finishes: "finishing",
    finitions: "finishing",
    finition: "finishing"
  };
  var normalizeCategory = (v) => {
    var _a;
    if (typeof v !== "string") return null;
    return (_a = CATEGORY_ALIASES[v.trim().toLowerCase()]) != null ? _a : null;
  };
  var workStatus = (v, progress) => {
    const s = typeof v === "string" ? v.trim().toLowerCase() : "";
    if (["completed", "done", "termin\xE9", "termine", "termin\xE9e"].includes(s)) return "completed";
    if (["planned", "pr\xE9vu", "prevu", "\xE0 venir"].includes(s)) return "planned";
    if (s) return "in-progress";
    return progress === 100 ? "completed" : "in-progress";
  };
  var stepStatus = (v) => {
    const s = typeof v === "string" ? v.trim().toLowerCase() : "";
    if (["done", "completed", "termin\xE9", "termine"].includes(s)) return "done";
    if (["next", "active", "current", "in-progress", "en cours", "prochain"].includes(s)) return "next";
    return "planned";
  };
  var issueLevel = (status, severity) => {
    const s = typeof status === "string" ? status.trim().toLowerCase() : "";
    const sev = typeof severity === "string" ? severity.trim().toLowerCase() : "";
    if (["resolved", "r\xE9solu", "resolu", "closed", "done"].includes(s)) return "resolved";
    if (["attention", "blocked", "bloqu\xE9", "critical", "critique"].includes(s)) return "attention";
    if (["high", "critical", "haute", "\xE9lev\xE9e", "critique"].includes(sev)) return "attention";
    return "in-progress";
  };
  var arr = (v) => Array.isArray(v) ? v : [];
  function normalizeProject(raw) {
    var _a, _b, _c, _d, _e, _f;
    const r = raw && typeof raw === "object" ? raw : {};
    const overall = pct(r.overallProgress);
    const completedWorks = arr(r.completedWorks).map((w) => {
      var _a2;
      const progress = pct(w == null ? void 0 : w.progress);
      return {
        label: (_a2 = str(w == null ? void 0 : w.label, 90)) != null ? _a2 : "",
        category: normalizeCategory(w == null ? void 0 : w.category),
        status: workStatus(w == null ? void 0 : w.status, progress),
        progress,
        building: str(w == null ? void 0 : w.building, 40)
      };
    }).filter((w) => w.label);
    const nextSteps = arr(r.nextSteps).map((s) => {
      var _a2;
      return { label: (_a2 = str(s == null ? void 0 : s.label, 60)) != null ? _a2 : "", date: str(s == null ? void 0 : s.date, 40), status: stepStatus(s == null ? void 0 : s.status) };
    }).filter((s) => s.label);
    const issues = arr(r.issues).map((i) => {
      var _a2;
      return {
        label: (_a2 = str(i == null ? void 0 : i.label, 70)) != null ? _a2 : "",
        level: issueLevel(i == null ? void 0 : i.status, i == null ? void 0 : i.severity),
        description: str(i == null ? void 0 : i.description, 110)
      };
    }).filter((i) => i.label);
    const photos = arr(r.photos).map((p) => {
      var _a2;
      return { src: (_a2 = str(p == null ? void 0 : p.src, 400)) != null ? _a2 : "", label: str(p == null ? void 0 : p.label, 60), date: str(p == null ? void 0 : p.date, 40), zone: str(p == null ? void 0 : p.zone, 40) };
    }).filter((p) => p.src);
    const rawBuildings = arr(r.buildings).slice(0, 4);
    const defaultFloors = clamp(Math.round((_a = num(r.floors)) != null ? _a : 6), 2, 12);
    const fallbackProgress = (overall != null ? overall : 0) / 100;
    const buildings = rawBuildings.length ? rawBuildings.map((b2) => {
      var _a2, _b2, _c2;
      return {
        name: str(b2 == null ? void 0 : b2.name, 30),
        floors: clamp(Math.round((_a2 = num(b2 == null ? void 0 : b2.floors)) != null ? _a2 : defaultFloors), 2, 12),
        progress: ((_c2 = (_b2 = pct(b2 == null ? void 0 : b2.progress)) != null ? _b2 : overall) != null ? _c2 : 0) / 100
      };
    }) : [{ name: null, floors: defaultFloors, progress: fallbackProgress }];
    const b = (_b = r.brand) != null ? _b : {};
    const brand = {
      logo: str(b.logo, 400),
      primaryColor: color(b.primaryColor, palette.construction),
      accentColor: color(b.accentColor, palette.safety),
      fontFamily: ((_d = (_c = str(b.fontFamily, 60)) == null ? void 0 : _c.replace(/[;{}<>"]/g, "")) != null ? _d : "").length ? `"${str(b.fontFamily, 60).replace(/[;{}<>"]/g, "")}", ${fonts.fallback}` : fonts.fallback
    };
    const a = (_e = r.audio) != null ? _e : {};
    const audio = {
      music: str(a.music, 400),
      whoosh: str(a.whoosh, 400),
      click: str(a.click, 400),
      alert: str(a.alert, 400),
      voiceover: str(a.voiceover, 400),
      musicVolume: clamp((_f = num(a.musicVolume)) != null ? _f : 0.35, 0, 1)
    };
    const days = num(r.daysElapsed);
    return {
      projectName: str(r.projectName, 60),
      clientName: str(r.clientName, 60),
      week: str(r.week, 30),
      reportDate: str(r.reportDate, 40),
      overallProgress: overall,
      estimatedDelivery: str(r.estimatedDelivery, 40),
      nextUpdate: str(r.nextUpdate, 40),
      location: str(r.location, 60),
      daysElapsed: days === null || days < 0 ? null : Math.round(days),
      buildings,
      completedWorks,
      nextSteps,
      issues,
      photos,
      brand,
      audio
    };
  }
  var escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  var formatPercent = (v) => `${Math.round(v)}\u202F%`;

  // src/engine/timing.ts
  var FPS = 30;
  var DURATION_S = 45;
  var SCENES = [
    { id: "intro", start: 0, duration: 5, title: "Introduction" },
    { id: "project-overview", start: 5, duration: 7, title: "Vue globale du projet" },
    { id: "completed-works", start: 12, duration: 10, title: "Travaux r\xE9alis\xE9s" },
    { id: "site-photos", start: 22, duration: 7, title: "Photos du chantier" },
    { id: "issues", start: 29, duration: 6, title: "Probl\xE8mes et risques" },
    { id: "next-steps", start: 35, duration: 6, title: "Prochaines \xE9tapes" },
    { id: "outro", start: 41, duration: 4, title: "Conclusion" }
  ];
  var scene = (id) => SCENES.find((s) => s.id === id);
  var clamp01 = (v) => Math.min(1, Math.max(0, v));
  var lerp = (a, b, t) => a + (b - a) * t;
  var easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  var easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  var smooth = (t) => {
    const x = clamp01(t);
    return x * x * (3 - 2 * x);
  };
  var ramp = (t, a, b) => smooth((t - a) / (b - a));
  var windowed = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));
  var MAX_VISIBLE_WORKS = 3;
  function workSchedule(project) {
    const s = scene("completed-works");
    const works = project.completedWorks;
    if (!works.length) return [];
    const pages = Math.ceil(works.length / MAX_VISIBLE_WORKS);
    const t0 = s.start + 0.9;
    const t1 = s.start + s.duration - 0.5;
    const pageLen = (t1 - t0) / pages;
    return works.map((_, i) => {
      const page = Math.floor(i / MAX_VISIBLE_WORKS);
      const inPage = i % MAX_VISIBLE_WORKS;
      const count = Math.min(MAX_VISIBLE_WORKS, works.length - page * MAX_VISIBLE_WORKS);
      const pStart = t0 + page * pageLen;
      const step = (pageLen - 0.8) / count;
      const enter = pStart + inPage * step;
      return {
        index: i,
        page,
        enter,
        focus: enter + 0.35,
        focusEnd: enter + step,
        exit: page === pages - 1 ? s.start + s.duration : pStart + pageLen
      };
    });
  }
  var MAX_VISIBLE_PHOTOS = 3;
  function photoSchedule(project) {
    const s = scene("site-photos");
    const photos = project.photos;
    if (!photos.length) return [];
    const pages = Math.ceil(photos.length / MAX_VISIBLE_PHOTOS);
    const t0 = s.start + 0.5;
    const pageLen = (s.duration - 0.7) / pages;
    return photos.map((_, i) => {
      const page = Math.floor(i / MAX_VISIBLE_PHOTOS);
      const slot = i % MAX_VISIBLE_PHOTOS;
      const count = Math.min(MAX_VISIBLE_PHOTOS, photos.length - page * MAX_VISIBLE_PHOTOS);
      const enter = t0 + page * pageLen + slot * 0.45;
      return { index: i, page, slot, count, enter, exit: page === pages - 1 ? s.start + s.duration : t0 + (page + 1) * pageLen };
    });
  }
  var MAX_VISIBLE_ISSUES = 4;
  function issueSchedule(project) {
    const s = scene("issues");
    return project.issues.slice(0, MAX_VISIBLE_ISSUES).map((_, i) => ({ index: i, enter: s.start + 0.7 + i * 0.55 }));
  }
  var MAX_STEPS = 5;
  function stepSchedule(project) {
    const s = scene("next-steps");
    const steps = project.nextSteps.slice(0, MAX_STEPS);
    const span = Math.min(0.7, 3.2 / Math.max(1, steps.length));
    return steps.map((_, i) => ({ index: i, enter: s.start + 1 + i * span }));
  }
  function activeStepIndex(project) {
    const steps = project.nextSteps.slice(0, MAX_STEPS);
    const n = steps.findIndex((s) => s.status === "next");
    if (n >= 0) return n;
    return steps.findIndex((s) => s.status !== "done");
  }
  function audioCues(project) {
    const whoosh = SCENES.slice(1).map((s) => s.start - 0.15);
    const click = workSchedule(project).map((w) => w.focus + 0.25);
    const alert = project.issues.slice(0, MAX_VISIBLE_ISSUES).map((iss, i) => ({ iss, t: issueSchedule(project)[i].enter })).filter((x) => x.iss.level === "attention").map((x) => x.t);
    return { whoosh, click, alert };
  }

  // src/engine/layout.ts
  var landscape = {
    orientation: "landscape",
    W: 1920,
    H: 1080,
    safe: 96,
    camera: [
      { t: 0, az: 18, el: 44, scale: 1.55, target: [0, 0, 0], fx: 0.5, fy: 0.52 },
      { t: 4.7, az: 36, el: 33, scale: 9.6, target: [-3, 2, 7], fx: 0.64, fy: 0.6 },
      { t: 5.6, az: 40, el: 32, scale: 10.2, target: [-3, 2, 8], fx: 0.5, fy: 0.6 },
      { t: 11.7, az: 74, el: 32, scale: 10.8, target: [-3, 2, 8], fx: 0.5, fy: 0.6 },
      { t: 12.8, az: 66, el: 31, scale: 13.2, target: [-3, 2, 8], fx: 0.3, fy: 0.62 },
      { t: 21.6, az: 54, el: 31, scale: 13.6, target: [-3, 2, 8], fx: 0.3, fy: 0.62 },
      { t: 22.7, az: 48, el: 40, scale: 8.2, target: [-3, 2, 4], fx: 0.5, fy: 0.8 },
      { t: 28.6, az: 42, el: 40, scale: 8.6, target: [-3, 2, 4], fx: 0.5, fy: 0.8 },
      { t: 29.7, az: 38, el: 34, scale: 9.4, target: [-2, 0, 4], fx: 0.33, fy: 0.6 },
      { t: 34.7, az: 33, el: 34, scale: 9.8, target: [-2, 0, 4], fx: 0.33, fy: 0.6 },
      { t: 35.8, az: 30, el: 28, scale: 15.5, target: [-3, 2, 16], fx: 0.5, fy: 0.44 },
      { t: 40.7, az: 24, el: 28, scale: 16.5, target: [-3, 2, 17], fx: 0.5, fy: 0.44 },
      { t: 42.3, az: 42, el: 36, scale: 7.4, target: [-1, 0, 4], fx: 0.5, fy: 0.6 },
      { t: 45, az: 47, el: 38, scale: 6.6, target: [-1, 0, 4], fx: 0.5, fy: 0.5 }
    ],
    intro: { x: 128, y: 300, w: 760, align: "left" },
    overview: {
      progress: { x: 110, y: 330, w: 470, h: 380 },
      days: { x: 1330, y: 250, w: 480, h: 200 },
      delivery: { x: 1330, y: 560, w: 480, h: 200 }
    },
    works: { header: { x: 1040, y: 150, w: 780, h: 90 }, list: { x: 1040, y: 290, w: 780, h: 560 }, rowH: 176 },
    photos: { header: { x: 110, y: 72, w: 900, h: 70 }, area: { x: 110, y: 170, w: 1700, h: 520 } },
    issues: { header: { x: 1060, y: 160, w: 760, h: 90 }, list: { x: 1060, y: 290, w: 760, h: 620 }, rowH: 150 },
    steps: { header: { x: 128, y: 96, w: 900, h: 90 }, line: { x: 200, y: 850, w: 1520, h: 150 }, vertical: false },
    outro: { y: 0 }
  };
  var portrait = {
    orientation: "portrait",
    W: 1080,
    H: 1920,
    safe: 72,
    camera: [
      { t: 0, az: 18, el: 44, scale: 1.25, target: [0, 0, 0], fx: 0.5, fy: 0.36 },
      { t: 4.7, az: 36, el: 33, scale: 9, target: [-3, 2, 7], fx: 0.5, fy: 0.34 },
      { t: 5.6, az: 40, el: 32, scale: 8.4, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
      { t: 11.7, az: 74, el: 32, scale: 8.8, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
      { t: 12.8, az: 66, el: 31, scale: 10, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
      { t: 21.6, az: 54, el: 31, scale: 10.4, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
      { t: 22.7, az: 48, el: 40, scale: 5.4, target: [-3, 2, 4], fx: 0.5, fy: 0.86 },
      { t: 28.6, az: 42, el: 40, scale: 5.8, target: [-3, 2, 4], fx: 0.5, fy: 0.86 },
      { t: 29.7, az: 38, el: 34, scale: 7.4, target: [-2, 0, 4], fx: 0.5, fy: 0.32 },
      { t: 34.7, az: 33, el: 34, scale: 7.8, target: [-2, 0, 4], fx: 0.5, fy: 0.32 },
      { t: 35.8, az: 30, el: 28, scale: 11.5, target: [-3, 2, 16], fx: 0.5, fy: 0.3 },
      { t: 40.7, az: 24, el: 28, scale: 12.5, target: [-3, 2, 17], fx: 0.5, fy: 0.3 },
      { t: 42.3, az: 42, el: 36, scale: 5.4, target: [-1, 0, 4], fx: 0.5, fy: 0.4 },
      { t: 45, az: 47, el: 38, scale: 4.8, target: [-1, 0, 4], fx: 0.5, fy: 0.34 }
    ],
    intro: { x: 72, y: 1180, w: 936, align: "center" },
    overview: {
      progress: { x: 72, y: 1060, w: 936, h: 360 },
      days: { x: 72, y: 1460, w: 448, h: 230 },
      delivery: { x: 560, y: 1460, w: 448, h: 230 }
    },
    works: { header: { x: 72, y: 1080, w: 936, h: 90 }, list: { x: 72, y: 1200, w: 936, h: 600 }, rowH: 186 },
    photos: { header: { x: 72, y: 96, w: 936, h: 70 }, area: { x: 90, y: 200, w: 900, h: 1240 } },
    issues: { header: { x: 72, y: 1080, w: 936, h: 90 }, list: { x: 72, y: 1200, w: 936, h: 640 }, rowH: 156 },
    steps: { header: { x: 72, y: 1050, w: 936, h: 90 }, line: { x: 150, y: 1190, w: 830, h: 620 }, vertical: true },
    outro: { y: 0 }
  };
  var getLayout = (o) => o === "portrait" ? portrait : landscape;
  function photoRects(layout, count) {
    const a = layout.photos.area;
    const n = Math.max(1, Math.min(3, count));
    const ratio = 3 / 4;
    if (layout.orientation === "landscape") {
      const gap2 = 56;
      const w2 = Math.min(640, (a.w - gap2 * (n - 1)) / n);
      const h2 = w2 * ratio;
      const total = n * w2 + (n - 1) * gap2;
      const x0 = a.x + (a.w - total) / 2;
      return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w2 + gap2), y: a.y + (n === 1 ? 10 : 30) + i % 2 * 24, w: w2, h: h2 }));
    }
    const gap = 40;
    const cap = 110;
    const h = Math.min(560, (a.h - gap * (n - 1)) / n - cap);
    const w = Math.min(a.w, h / ratio);
    return Array.from({ length: n }, (_, i) => ({ x: a.x + (a.w - w) / 2 + (i % 2 ? 24 : -24) * (n > 1 ? 1 : 0), y: a.y + i * (h + cap + gap), w, h }));
  }

  // src/engine/color.ts
  var cache = /* @__PURE__ */ new Map();
  function rgb(hex) {
    let c = cache.get(hex);
    if (c) return c;
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h, 16);
    c = [n >> 16 & 255, n >> 8 & 255, n & 255];
    cache.set(hex, c);
    return c;
  }
  var hx = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  function mix(a, b, t) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    const A = rgb(a);
    const B = rgb(b);
    return "#" + hx(A[0] + (B[0] - A[0]) * t) + hx(A[1] + (B[1] - A[1]) * t) + hx(A[2] + (B[2] - A[2]) * t);
  }

  // src/engine/iso.ts
  var f1 = (n) => (Math.round(n * 10) / 10).toString();
  var LAYER = { ground: 0, groundOverlay: 1, shadow: 2, objects: 3, overhead: 4, overlay: 5 };
  var NIGHT = "#0B1730";
  var LIGHT = (() => {
    const v = [-0.35, -0.75, 1.1];
    const l = Math.hypot(...v);
    return [v[0] / l, v[1] / l, v[2] / l];
  })();
  var SHADOW_DIR = [0.55, 0.9];
  var IsoScene = class {
    constructor(cam) {
      this.units = [];
      this.seq = 0;
      this.cam = cam;
      const a = cam.az * Math.PI / 180;
      const e = cam.el * Math.PI / 180;
      this.ca = Math.cos(a);
      this.sa = Math.sin(a);
      this.ce = Math.cos(e);
      this.se = Math.sin(e);
    }
    p(x, y, z) {
      const [tx, ty, tz] = this.cam.target;
      const dx = x - tx;
      const dy = y - ty;
      const dz = z - tz;
      const xr = dx * this.ca - dy * this.sa;
      const yr = dx * this.sa + dy * this.ca;
      return {
        x: this.cam.cx + xr * this.cam.scale,
        y: this.cam.cy - (yr * this.se + dz * this.ce) * this.cam.scale,
        d: yr * this.ce - dz * this.se
      };
    }
    depth(x, y, z) {
      return this.p(x, y, z).d;
    }
    /** Une normale (monde) est-elle tournée vers la caméra ? */
    facing(n) {
      const nyr = n[0] * this.sa + n[1] * this.ca;
      return -nyr * this.ce + n[2] * this.se > 1e-6;
    }
    shade(base, n) {
      const dot = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const k = 0.52 + 0.48 * Math.min(1, dot / 0.8);
      return mix(NIGHT, base, k);
    }
    add(layer, key, svg) {
      if (svg) this.units.push({ layer, key, seq: this.seq++, svg });
    }
    poly(pts, attrs) {
      return `<polygon points="${pts.map((q) => f1(q.x) + "," + f1(q.y)).join(" ")}" ${attrs}/>`;
    }
    /** Quadrilatère / polygone plan en 3D. */
    face(pts, fill, extra = "") {
      return this.poly(pts.map((q) => this.p(q[0], q[1], q[2])), `fill="${fill}"${extra ? " " + extra : ""}`);
    }
    line(a, b, stroke, width, extra = "") {
      const A = this.p(a[0], a[1], a[2]);
      const B = this.p(b[0], b[1], b[2]);
      return `<line x1="${f1(A.x)}" y1="${f1(A.y)}" x2="${f1(B.x)}" y2="${f1(B.y)}" stroke="${stroke}" stroke-width="${f1(width)}"${extra ? " " + extra : ""}/>`;
    }
    polyline(pts, stroke, width, extra = "") {
      const s = pts.map((q) => {
        const P = this.p(q[0], q[1], q[2]);
        return f1(P.x) + "," + f1(P.y);
      });
      return `<polyline points="${s.join(" ")}" fill="none" stroke="${stroke}" stroke-width="${f1(width)}"${extra ? " " + extra : ""}/>`;
    }
    /**
     * Boîte orientée : origine o, axes u (largeur), v (profondeur), w (hauteur).
     * Renvoie les faces visibles, ombrées selon la lumière.
     */
    obox(o, u, v, w, opts) {
      var _a, _b, _c, _d, _e;
      const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      const neg = (a) => [-a[0], -a[1], -a[2]];
      const norm = (a) => {
        const l = Math.hypot(a[0], a[1], a[2]) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
      };
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const c000 = o;
      const c100 = add(o, u);
      const c010 = add(o, v);
      const c110 = add(c100, v);
      const c001 = add(o, w);
      const c101 = add(c100, w);
      const c011 = add(c010, w);
      const c111 = add(c110, w);
      const nu = norm(u);
      const nv = norm(v);
      const nw = norm(cross(u, v));
      const faces = [
        [[c001, c101, c111, c011], nw, true],
        [[c000, c010, c011, c001], neg(nu), false],
        [[c100, c110, c111, c101], nu, false],
        [[c000, c100, c101, c001], neg(nv), false],
        [[c010, c110, c111, c011], nv, false],
        [[c000, c100, c110, c010], neg(nw), false]
      ];
      const op = (_a = opts.opacity) != null ? _a : 1;
      if (op <= 0.01) return "";
      let out = "";
      const sw = (_b = opts.strokeWidth) != null ? _b : 0.6;
      for (const [pts, n, isTop] of faces) {
        if (!this.facing(n)) continue;
        const base = isTop && opts.top ? opts.top : opts.fill;
        const fill = opts.noFill ? "none" : this.shade(base, n);
        const stroke = (_d = (_c = opts.outline) != null ? _c : opts.stroke) != null ? _d : mix(NIGHT, opts.fill, 0.45);
        const swidth = opts.outline ? (_e = opts.outlineWidth) != null ? _e : 1.6 : sw;
        let attrs = `fill="${fill}" stroke="${stroke}" stroke-width="${f1(swidth)}" stroke-linejoin="round"`;
        if (op < 1) attrs += ` opacity="${op.toFixed(3)}"`;
        if (opts.dash) attrs += ` stroke-dasharray="${opts.dash}"`;
        out += this.poly(
          pts.map((q) => this.p(q[0], q[1], q[2])),
          attrs
        );
      }
      return out;
    }
    /** Boîte alignée sur les axes : coin min (x, y, z), dimensions w × d × h. */
    box(x, y, z, w, d, h, opts) {
      return this.obox([x, y, z], [w, 0, 0], [0, d, 0], [0, 0, h], opts);
    }
    /** Ombre douce projetée au sol d'une boîte posée à hauteur z0. */
    shadow(x, y, w, d, h, alpha = 0.32) {
      if (h <= 0.05) return "";
      const sx = SHADOW_DIR[0] * h * 0.55;
      const sy = SHADOW_DIR[1] * h * 0.55;
      const pts = [
        [x, y],
        [x + w, y],
        [x + w, y + d],
        [x, y + d],
        [x + sx, y + sy],
        [x + w + sx, y + sy],
        [x + w + sx, y + d + sy],
        [x + sx, y + d + sy]
      ];
      const proj = pts.map(([a, b]) => this.p(a, b, 0.02));
      return this.poly(hull(proj), `fill="${NIGHT}" opacity="${alpha}"`);
    }
    circle(c, rPx, fill, extra = "") {
      const P = this.p(c[0], c[1], c[2]);
      return `<circle cx="${f1(P.x)}" cy="${f1(P.y)}" r="${f1(rPx)}" fill="${fill}"${extra ? " " + extra : ""}/>`;
    }
    /** Ellipse au sol (cercle dans le plan z) en polyline. */
    groundCircle(cx, cy, r, z, from = 0, to = 1, segments = 96) {
      const pts = [];
      const n = Math.max(2, Math.ceil(segments * Math.abs(to - from)));
      for (let i = 0; i <= n; i++) {
        const t = from + (to - from) * i / n;
        const a = -Math.PI / 2 + t * Math.PI * 2;
        pts.push([cx + Math.cos(a) * r, cy - Math.sin(a) * r, z]);
      }
      return pts;
    }
    /**
     * Matrice SVG pour écrire du texte à plat sur une face verticale.
     * origin = coin bas-gauche, along = direction horizontale (unitaire), 1 unité locale = 1 m.
     */
    faceMatrix(origin, along) {
      const O = this.p(origin[0], origin[1], origin[2]);
      const U = this.p(origin[0] + along[0], origin[1] + along[1], origin[2] + along[2]);
      const Vt = this.p(origin[0], origin[1], origin[2] - 1);
      return `matrix(${[U.x - O.x, U.y - O.y, Vt.x - O.x, Vt.y - O.y, O.x, O.y].map((n) => n.toFixed(3)).join(" ")})`;
    }
    toSVG(width, height, defs, layerAttrs = {}) {
      var _a;
      const sorted = [...this.units].sort((a, b) => a.layer - b.layer || b.key - a.key || a.seq - b.seq);
      let out = "";
      let current = -1;
      for (const u of sorted) {
        if (u.layer !== current) {
          if (current !== -1) out += "</g>";
          current = u.layer;
          out += `<g data-layer="${current}" ${(_a = layerAttrs[current]) != null ? _a : ""}>`;
        }
        out += u.svg;
      }
      if (current !== -1) out += "</g>";
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs}</defs>${out}</svg>`;
    }
  };
  function hull(points) {
    const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
    if (pts.length < 3) return pts;
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (const p of pts) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    upper.pop();
    lower.pop();
    return lower.concat(upper);
  }
  function hash01(n) {
    let x = (n | 0) ^ 2654435769;
    x = Math.imul(x ^ x >>> 16, 2246822507);
    x = Math.imul(x ^ x >>> 13, 3266489909);
    x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  }

  // src/engine/site.ts
  var FH = 3.2;
  var SLAB = 0.35;
  var LOT = { x0: -34, y0: -25, x1: 34, y1: 25 };
  var PITCH = { x: 92, y: 74 };
  var BLOCK = { w: 72, d: 54 };
  function buildingsGeometry(project) {
    const n = project.buildings.length;
    const usable = 60;
    const gap = 7;
    const w = n === 1 ? 26 : Math.min(26, (usable - gap * (n - 1)) / n);
    const d = n === 1 ? 16 : 14;
    const total = n * w + (n - 1) * gap;
    const start = -3 - total / 2;
    return project.buildings.map((b, i) => {
      const x0 = start + i * (w + gap);
      const y0 = n === 1 ? -6 : -5;
      const crane = n === 1 ? { x: x0 + w + 3.5, y: y0 + d + 3, height: b.floors * FH + 14, jib: 32, phase: 0 } : { x: x0 + w * 0.5, y: y0 + d + 4.2, height: b.floors * FH + 12, jib: 26, phase: i * 1.7 };
      return {
        index: i,
        x0,
        y0,
        w,
        d,
        floors: b.floors,
        progress: b.progress,
        name: b.name,
        core: { x: x0 + w * 0.5 - 2.2, y: y0 + d * 0.62, w: 4.4, d: Math.min(5, d * 0.32) },
        crane
      };
    });
  }
  function buildLevels(b) {
    const p = clamp01(b.progress);
    const F = b.floors;
    return {
      structure: F * clamp01(p / 0.6),
      partitions: F * clamp01((p - 0.25) / 0.5),
      mep: F * clamp01((p - 0.3) / 0.5),
      facade: F * clamp01((p - 0.35) / 0.5),
      windows: F * clamp01((p - 0.5) / 0.4),
      finishing: F * clamp01((p - 0.7) / 0.3)
    };
  }
  var NO_FX = { tint: null, amount: 0, outline: 0, xray: 0 };
  var ZONE_KEYS = ["structure", "facade", "plumbing", "electricity", "partitions", "finishing"];
  var INTERIOR = /* @__PURE__ */ new Set(["plumbing", "electricity", "partitions", "finishing"]);
  function cameraAt(t, layout) {
    const keys = layout.camera;
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const u = easeInOut(clamp01((t - a.t) / (b.t - a.t)));
    return {
      az: lerp(a.az, b.az, u),
      el: lerp(a.el, b.el, u),
      scale: lerp(a.scale, b.scale, u),
      target: [lerp(a.target[0], b.target[0], u), lerp(a.target[1], b.target[1], u), lerp(a.target[2], b.target[2], u)],
      cx: lerp(a.fx, b.fx, u) * layout.W,
      cy: lerp(a.fy, b.fy, u) * layout.H
    };
  }
  function zoneAnchor(b, cat) {
    const L = buildLevels(b);
    const top = Math.max(1, Math.ceil(L.structure));
    const open = Math.min(top - 1, Math.max(0, Math.floor(L.facade)));
    const zOpen = open * FH;
    switch (cat) {
      case "structure":
        return [b.x0, b.y0, top * FH];
      case "facade":
        return [b.x0 + b.w * 0.35, b.y0, Math.max(1, Math.min(L.facade, top) * 0.5) * FH];
      case "plumbing":
        return [b.core.x - 0.8, b.core.y + 0.5, zOpen + FH * 0.6];
      case "electricity":
        return [b.x0 + b.w * 0.72, b.y0 + b.d * 0.3, zOpen + FH - 0.6];
      case "partitions":
        return [b.x0 + b.w * 0.25, b.y0 + b.d * 0.3, zOpen + 1.4];
      case "finishing":
        return [b.x0 + b.w * 0.6, b.y0 + b.d * 0.4, Math.max(0, Math.floor(L.finishing) - 1) * FH + 0.4];
    }
  }
  var issueAnchors = (g) => [
    [7, LOT.y0, 1.2],
    [g[0].crane.x, g[0].crane.y, g[0].crane.height],
    [g[0].x0, g[0].y0 + g[0].d * 0.5, g[0].floors * FH],
    [-31, -21, 5.2]
  ];
  var rightMid = (r) => ({ x: r.x + r.w, y: r.y + r.h / 2 });
  var leftMid = (r) => ({ x: r.x, y: r.y + r.h / 2 });
  var topMid = (r) => ({ x: r.x + r.w / 2, y: r.y });
  var OVERVIEW_TIMES = { progress: 5.5, days: 6.3, delivery: 7 };
  function siteStateAt(project, t, layout) {
    const geo = buildingsGeometry(project);
    const camera = cameraAt(t, layout);
    const portrait2 = layout.orientation === "portrait";
    const build = ramp(t, 0.6, 4.3);
    const callouts = [];
    const pins = [];
    const zonesPerBuilding = geo.map(() => Object.fromEntries(ZONE_KEYS.map((k) => [k, { ...NO_FX }])));
    const accent = project.brand.accentColor;
    const sched = workSchedule(project);
    const wScene = scene("completed-works");
    const outroIn = ramp(t, 41.4, 42.6);
    project.completedWorks.forEach((w, i) => {
      if (!w.category) return;
      const s = sched[i];
      const targets = geo.filter((b) => !w.building || !b.name || b.name === w.building);
      const doneColor = w.status === "completed" ? palette.progress : palette.safety;
      for (const b of targets) {
        const z = zonesPerBuilding[b.index][w.category];
        const focus = windowed(t, s.focus, s.focusEnd + 0.2, 0.35, 0.45);
        const after = t > s.focusEnd ? windowed(t, s.focusEnd, wScene.start + wScene.duration + 0.2, 0.4, 0.6) : 0;
        const pulse = 0.85 + 0.15 * Math.sin((t - s.focus) * Math.PI * 2 * 0.9);
        const fx = { tint: null, amount: 0, outline: 0, xray: 0 };
        if (focus > 1e-3) {
          fx.tint = accent;
          fx.amount = 0.6 * focus * pulse;
          fx.outline = focus;
          fx.xray = INTERIOR.has(w.category) ? focus : 0;
        } else if (after > 1e-3) {
          fx.tint = doneColor;
          fx.amount = 0.42 * after;
        }
        if (outroIn > 0) {
          fx.tint = doneColor;
          fx.amount = Math.max(fx.amount, 0.55 * outroIn);
          fx.outline = Math.max(fx.outline, 0.45 * outroIn);
        }
        if (fx.amount >= z.amount) Object.assign(z, fx);
      }
    });
    const ov = scene("project-overview");
    let ring = null;
    const ringAlpha = windowed(t, ov.start + 0.1, ov.start + ov.duration + 0.2, 0.6, 0.6);
    if (ringAlpha > 0 && project.overallProgress !== null) {
      ring = { progress: project.overallProgress / 100 * easeInOut(ramp(t, OVERVIEW_TIMES.progress, OVERVIEW_TIMES.progress + 2.6)), alpha: ringAlpha };
    }
    const b0 = geo[0];
    const H0 = b0.floors * FH;
    if (t > ov.start && t < ov.start + ov.duration + 0.5) {
      const end = ov.start + ov.duration;
      const gx0 = Math.min(...geo.map((g) => g.x0));
      const gx1 = Math.max(...geo.map((g) => g.x0 + g.w));
      const gy0 = Math.min(...geo.map((g) => g.y0));
      const gy1 = Math.max(...geo.map((g) => g.y0 + g.d));
      const ringR = Math.min(Math.max(gx1 - gx0, gy1 - gy0) * 0.5 + 9, 30);
      const cxr = (gx0 + gx1) / 2;
      const cyr = (gy0 + gy1) / 2;
      const ro = layout.overview;
      callouts.push(
        { from: [cxr - ringR * 0.92, cyr - ringR * 0.38, 0], to: portrait2 ? topMid(ro.progress) : rightMid(ro.progress), color: palette.progress, alpha: windowed(t, OVERVIEW_TIMES.progress + 0.3, end, 0.5, 0.4), elbow: portrait2 ? "v" : "h" },
        { from: [b0.x0 + b0.w, b0.y0, H0], to: portrait2 ? topMid(ro.days) : leftMid(ro.days), color: palette.paper, alpha: windowed(t, OVERVIEW_TIMES.days + 0.3, end, 0.5, 0.4), elbow: portrait2 ? "v" : "h" },
        { from: [b0.x0 + b0.w * 0.7, b0.y0, 1.6], to: portrait2 ? topMid(ro.delivery) : leftMid(ro.delivery), color: accent, alpha: windowed(t, OVERVIEW_TIMES.delivery + 0.3, end, 0.5, 0.4), elbow: portrait2 ? "v" : "h" }
      );
    }
    project.completedWorks.forEach((w, i) => {
      var _a;
      if (!w.category) return;
      const s = sched[i];
      const a = windowed(t, s.focus, s.focusEnd + 0.15, 0.3, 0.3);
      if (a <= 0) return;
      const target = (_a = geo.find((b) => !w.building || b.name === w.building)) != null ? _a : b0;
      const row = i % MAX_VISIBLE_WORKS;
      const lst = layout.works.list;
      const to = portrait2 ? { x: lst.x + 40, y: lst.y + row * layout.works.rowH - 6 } : { x: lst.x - 12, y: lst.y + row * layout.works.rowH + layout.works.rowH / 2 - 8 };
      callouts.push({ from: zoneAnchor(target, w.category), to, color: accent, alpha: a, elbow: portrait2 ? "v" : "h" });
    });
    const ps = photoSchedule(project);
    ps.forEach((slot) => {
      const a = windowed(t, slot.enter + 0.4, slot.exit, 0.5, 0.4);
      if (a <= 0) return;
      const r = photoRects(layout, slot.count)[slot.slot];
      const anchors = [[b0.x0 + b0.w * 0.2, b0.y0, H0 * 0.7], [b0.x0 + b0.w * 0.55, b0.y0 + b0.d * 0.5, H0], [b0.x0 + b0.w, b0.y0 + b0.d * 0.3, H0 * 0.5]];
      const to = portrait2 ? { x: r.x + r.w, y: r.y + r.h * 0.6 } : { x: r.x + r.w / 2, y: r.y + r.h + 96 };
      callouts.push({ from: anchors[slot.slot % 3], to, color: palette.paper, alpha: a * 0.7, elbow: portrait2 ? "h" : "v" });
    });
    const isched = issueSchedule(project);
    const ia = issueAnchors(geo);
    const is = scene("issues");
    project.issues.slice(0, isched.length).forEach((iss, i) => {
      const a = windowed(t, isched[i].enter, is.start + is.duration + 0.1, 0.45, 0.45);
      if (a <= 0) return;
      const color2 = iss.level === "resolved" ? palette.progress : iss.level === "attention" ? palette.alert : palette.safety;
      const lst = layout.issues.list;
      const to = portrait2 ? { x: lst.x + lst.w - 60 - i * 40, y: lst.y + i * layout.issues.rowH - 4 } : { x: lst.x - 12, y: lst.y + i * layout.issues.rowH + layout.issues.rowH / 2 - 10 };
      pins.push({ at: ia[i % ia.length], color: color2, alpha: a });
      callouts.push({ from: ia[i % ia.length], to, color: color2, alpha: a, elbow: portrait2 ? "v" : "h" });
    });
    const ns = scene("next-steps");
    const ghost = Math.max(0.25 * windowed(t, 0, 4.5, 0.01, 1.5), windowed(t, ns.start + 0.2, ns.start + ns.duration + 0.4, 0.8, 0.8));
    const blueprint = Math.max(windowed(t, ov.start - 0.2, ov.start + ov.duration, 0.8, 0.8), 0.8 * windowed(t, ns.start, ns.start + ns.duration + 0.4, 0.8, 0.8));
    const dim = 0.55 * windowed(t, 22.2, 29, 0.6, 0.6) + 0.55 * ramp(t, 42.6, 43.4);
    return { camera, build, zonesPerBuilding, ghost, blueprint, ring, callouts, pins, dim };
  }
  var tinted = (base, fx) => fx.tint && fx.amount > 0 ? mix(base, fx.tint, fx.amount) : base;
  var outlineOf = (fx) => fx.tint && fx.outline > 0.02 ? { outline: mix(scenePalette.slab, fx.tint, 0.9), outlineWidth: 0.8 + 1.4 * fx.outline } : {};
  function renderSite(project, t, layout, opts = {}) {
    const st = siteStateAt(project, t, layout);
    if (opts.camera) st.camera = opts.camera;
    if (opts.plain) {
      st.callouts = [];
      st.pins = [];
      st.dim = 0;
      st.ring = null;
      st.blueprint = 0;
      st.ghost = 0;
      st.zonesPerBuilding = st.zonesPerBuilding.map(() => Object.fromEntries(ZONE_KEYS.map((k) => [k, { ...NO_FX }])));
    }
    const S = new IsoScene(st.camera);
    const sc = st.camera.scale;
    const geo = buildingsGeometry(project);
    const primary = project.brand.primaryColor;
    drawCity(S, sc);
    drawLot(S, sc, st, geo, project);
    geo.forEach((b) => drawBuilding(S, b, st.zonesPerBuilding[b.index], st, t, sc, primary));
    geo.forEach((b) => drawCrane(S, b, t, st.build, sc));
    drawProps(S, t, sc, geo);
    drawOverlays(S, st, sc);
    const defs = `
    <radialGradient id="warm" r="0.5"><stop offset="0" stop-color="#FFE3B0" stop-opacity="0.95"/><stop offset="0.35" stop-color="#FFC877" stop-opacity="0.35"/><stop offset="1" stop-color="#FFC877" stop-opacity="0"/></radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="${scenePalette.background}" stop-opacity="0"/><stop offset="1" stop-color="${scenePalette.background}" stop-opacity="0.92"/></radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${Math.max(1, sc * 0.35).toFixed(1)}"/></filter>`;
    const svg = S.toSVG(layout.W, layout.H, defs, { [LAYER.shadow]: 'filter="url(#soft)"' });
    const closing = (opts.plain ? "" : `<rect width="${layout.W}" height="${layout.H}" fill="url(#vignette)"/>`) + (st.dim > 0 ? `<rect width="${layout.W}" height="${layout.H}" fill="${scenePalette.background}" opacity="${st.dim.toFixed(3)}"/>` : "");
    return svg.replace(/<\/svg>$/, closing + "</svg>");
  }
  function drawCity(S, sc) {
    const E = 700;
    S.add(LAYER.ground, 0, S.face([[-E, -E, -0.05], [E, -E, -0.05], [E, E, -0.05], [-E, E, -0.05]], scenePalette.road));
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const cx = i * PITCH.x;
        const cy = j * PITCH.y;
        const dist = Math.hypot(cx, cy);
        const fog = clamp01((dist - 40) / 200) * 0.8;
        const x0 = cx - BLOCK.w / 2;
        const y0 = cy - BLOCK.d / 2;
        S.add(LAYER.ground, 0, S.face([[x0, y0, 0], [x0 + BLOCK.w, y0, 0], [x0 + BLOCK.w, y0 + BLOCK.d, 0], [x0, y0 + BLOCK.d, 0]], mix(scenePalette.sidewalk, scenePalette.background, fog)));
        if (j <= 1) {
          const yl = cy + PITCH.y / 2;
          for (let k = 0; k < 6; k++) {
            const xa = x0 + 4 + k * 12;
            S.add(LAYER.ground, 0, S.line([xa, yl, 0], [xa + 6, yl, 0], mix(scenePalette.roadMark, scenePalette.background, fog), Math.max(0.6, sc * 0.25)));
          }
        }
        if (i <= 1) {
          const xl = cx + PITCH.x / 2;
          for (let k = 0; k < 5; k++) {
            const ya = y0 + 4 + k * 11;
            S.add(LAYER.ground, 0, S.line([xl, ya, 0], [xl, ya + 5.5, 0], mix(scenePalette.roadMark, scenePalette.background, fog), Math.max(0.6, sc * 0.25)));
          }
        }
        if (i === 0 && j === 0) continue;
        for (let q = 0; q < 4; q++) {
          const seed = (i + 7) * 131 + (j + 7) * 17 + q * 3;
          const r = hash01(seed);
          const px = x0 + 4 + q % 2 * (BLOCK.w / 2 - 2);
          const py = y0 + 4 + Math.floor(q / 2) * (BLOCK.d / 2 - 2);
          const pw = BLOCK.w / 2 - 6;
          const pd = BLOCK.d / 2 - 6;
          if (r < 0.16) {
            for (let k = 0; k < 4; k++) drawTree(S, px + 4 + k % 2 * (pw - 8), py + 4 + Math.floor(k / 2) * (pd - 8), sc, fog);
            continue;
          }
          const h = 5 + Math.floor(hash01(seed + 1) * 6) * 3.2;
          const inset = 1 + hash01(seed + 2) * 3;
          const bw = pw - inset * 2;
          const bd = pd - inset * 2;
          const fill = mix(hash01(seed + 3) > 0.5 ? scenePalette.cityTop : scenePalette.cityAccent, scenePalette.background, fog);
          S.add(LAYER.shadow, 0, S.shadow(px + inset, py + inset, bw, bd, h, 0.4));
          S.add(LAYER.objects, S.depth(px + inset + bw / 2, py + inset + bd / 2, h / 2), S.box(px + inset, py + inset, 0, bw, bd, h, { fill, strokeWidth: 0.5, top: mix(fill, "#3A5583", 0.35) }));
        }
        for (let k = 0; k < 3; k++) drawTree(S, x0 + 10 + k * 24, y0 + 1.5, sc, fog);
        if ((i + j) % 2 === 0) drawStreetLight(S, x0 + 1.2, y0 + 1.2, sc, fog);
      }
    }
  }
  function drawTree(S, x, y, sc, fog = 0) {
    const c = mix(scenePalette.tree, scenePalette.background, fog);
    S.add(LAYER.shadow, 0, S.circle([x + 1.2, y + 1.8, 0], Math.max(1, sc * 1.6), scenePalette.background, 'opacity="0.35"'));
    S.add(
      LAYER.objects,
      S.depth(x, y, 2),
      S.line([x, y, 0], [x, y, 2.2], mix("#2A3550", scenePalette.background, fog), Math.max(0.8, sc * 0.25)) + S.circle([x, y, 3.2], Math.max(1.2, sc * 1.7), c) + S.circle([x - 0.3, y - 0.3, 3.7], Math.max(0.6, sc * 0.8), mix(c, "#3D6A80", 0.35))
    );
  }
  function drawStreetLight(S, x, y, sc, fog = 0) {
    S.add(LAYER.objects, S.depth(x, y, 3), S.line([x, y, 0], [x, y, 5.5], mix("#47587A", scenePalette.background, fog), Math.max(0.8, sc * 0.18)));
    S.add(LAYER.overlay, 0, S.circle([x, y, 5.6], Math.max(3, sc * 2.4), "url(#warm)", `opacity="${(0.8 - fog * 0.6).toFixed(2)}"`));
  }
  function drawLot(S, sc, st, geo, project) {
    const { x0, y0, x1, y1 } = LOT;
    S.add(LAYER.ground, -1, S.face([[x0, y0, 0.02], [x1, y0, 0.02], [x1, y1, 0.02], [x0, y1, 0.02]], scenePalette.lot));
    S.add(LAYER.ground, -2, S.face([[3, y0, 0.03], [13, y0, 0.03], [13, -8.5, 0.03], [3, -8.5, 0.03]], scenePalette.lotDark));
    for (const b of geo) {
      S.add(LAYER.ground, -3, S.box(b.x0 - 1.5, b.y0 - 1.5, 0, b.w + 3, b.d + 3, 0.3, { fill: scenePalette.concrete, strokeWidth: 0.5 }));
    }
    if (st.blueprint > 0.01) {
      const a = st.blueprint;
      const blue = mix(project.brand.primaryColor, "#7FB2E5", 0.55);
      let g = "";
      for (let x = x0 + 2; x <= x1 - 2; x += 4) g += S.line([x, y0 + 2, 0.04], [x, y1 - 2, 0.04], blue, 0.6);
      for (let y = y0 + 2; y <= y1 - 2; y += 4) g += S.line([x0 + 2, y, 0.04], [x1 - 2, y, 0.04], blue, 0.6);
      S.add(LAYER.groundOverlay, 0, `<g opacity="${(0.32 * a).toFixed(3)}">${g}</g>`);
      let dims = "";
      for (const b of geo) {
        const yy = b.y0 - 4.2;
        const xx = b.x0 - 4.2;
        dims += S.line([b.x0, yy, 0.05], [b.x0 + b.w, yy, 0.05], blue, 1.4);
        dims += S.line([b.x0, yy - 1, 0.05], [b.x0, yy + 1, 0.05], blue, 1.4) + S.line([b.x0 + b.w, yy - 1, 0.05], [b.x0 + b.w, yy + 1, 0.05], blue, 1.4);
        dims += S.line([xx, b.y0, 0.05], [xx, b.y0 + b.d, 0.05], blue, 1.4);
        dims += S.line([xx - 1, b.y0, 0.05], [xx + 1, b.y0, 0.05], blue, 1.4) + S.line([xx - 1, b.y0 + b.d, 0.05], [xx + 1, b.y0 + b.d, 0.05], blue, 1.4);
      }
      S.add(LAYER.groundOverlay, 1, `<g opacity="${(0.85 * a).toFixed(3)}">${dims}</g>`);
    }
    if (st.ring && geo.length) {
      const gx0 = Math.min(...geo.map((g) => g.x0));
      const gx1 = Math.max(...geo.map((g) => g.x0 + g.w));
      const gy0 = Math.min(...geo.map((g) => g.y0));
      const gy1 = Math.max(...geo.map((g) => g.y0 + g.d));
      const cx = (gx0 + gx1) / 2;
      const cy = (gy0 + gy1) / 2;
      const R = Math.min(Math.max(gx1 - gx0, gy1 - gy0) * 0.5 + 9, 30);
      const w = Math.max(2, sc * 0.9);
      let ring = S.polyline(S.groundCircle(cx, cy, R, 0.06), "#FFFFFF", w, 'opacity="0.16" stroke-linecap="round"');
      for (let k = 0; k < 20; k++) {
        const a = -Math.PI / 2 + k / 20 * Math.PI * 2;
        const r1 = R + 1.2;
        const r2 = R + (k % 5 === 0 ? 2.8 : 1.9);
        ring += S.line([cx + Math.cos(a) * r1, cy - Math.sin(a) * r1, 0.06], [cx + Math.cos(a) * r2, cy - Math.sin(a) * r2, 0.06], "#FFFFFF", Math.max(1, sc * 0.12), 'opacity="0.35"');
      }
      if (st.ring.progress > 2e-3) {
        ring += S.polyline(S.groundCircle(cx, cy, R, 0.07, 0, st.ring.progress), palette.progress, w * 1.6, 'stroke-linecap="round"');
      }
      S.add(LAYER.groundOverlay, 2, `<g opacity="${st.ring.alpha.toFixed(3)}">${ring}</g>`);
    }
    const fence = (ax, ay, bx, by) => {
      const len = Math.hypot(bx - ax, by - ay);
      const n = Math.max(1, Math.round(len / 10));
      for (let k = 0; k < n; k++) {
        const sx = ax + (bx - ax) * k / n;
        const sy = ay + (by - ay) * k / n;
        const ex = ax + (bx - ax) * (k + 1) / n;
        const ey = ay + (by - ay) * (k + 1) / n;
        const horiz = Math.abs(ey - sy) < 1e-6;
        const w = horiz ? ex - sx : 0.18;
        const d = horiz ? 0.18 : ey - sy;
        const x = horiz ? sx : sx - 0.09;
        const y = horiz ? sy - 0.09 : sy;
        S.add(LAYER.shadow, 0, S.shadow(x, y, w, d, 2.2, 0.25));
        S.add(
          LAYER.objects,
          S.depth(x + w / 2, y + d / 2, 1.1),
          S.box(x, y, 0, w, d, 2.2, { fill: scenePalette.panel, strokeWidth: 0.4 }) + S.box(x - (horiz ? 0 : 0.03), y - (horiz ? 0.03 : 0), 1.55, horiz ? w : 0.24, horiz ? 0.24 : d, 0.32, { fill: palette.safety, strokeWidth: 0.3 })
        );
      }
    };
    fence(x0, y0, 3, y0);
    fence(13, y0, x1, y0);
    fence(x0, y1, x1, y1);
    fence(x0, y0, x0, y1);
    fence(x1, y0, x1, y1);
    drawSiteBoard(S, project, sc);
  }
  function drawSiteBoard(S, project, sc) {
    const x = -10;
    const y = LOT.y0 - 1.6;
    const w = 10;
    let svg = S.line([x + 1, y + 0.1, 0], [x + 1, y + 0.1, 1.4], "#5B6B88", Math.max(1, sc * 0.18));
    svg += S.line([x + w - 1, y + 0.1, 0], [x + w - 1, y + 0.1, 1.4], "#5B6B88", Math.max(1, sc * 0.18));
    svg += S.box(x, y, 1.4, w, 0.2, 3.6, { fill: scenePalette.panel, strokeWidth: 0.5 });
    svg += S.box(x, y - 0.02, 4.2, w, 0.22, 0.8, { fill: project.brand.primaryColor, strokeWidth: 0.3 });
    if (S.facing([0, -1, 0]) && sc > 5 && project.projectName) {
      const m = S.faceMatrix([x + 0.5, y - 0.03, 3.5], [1, 0, 0]);
      const name = project.projectName.length > 26 ? project.projectName.slice(0, 25) + "\u2026" : project.projectName;
      svg += `<text data-layout-ignore="true" transform="${m}" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="0.82" fill="#0B1730">${escapeText(name)}</text>`;
      svg += `<rect transform="${m}" x="0" y="0.9" width="${(w - 1).toFixed(2)}" height="0.08" fill="${palette.safety}"/>`;
    }
    S.add(LAYER.objects, S.depth(x + w / 2, y, 2), svg);
  }
  var escapeText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function drawBuilding(S, b, zones, st, t, sc, primary) {
    const L = buildLevels(b);
    const F = b.floors;
    const shown = L.structure * st.build;
    const H = Math.min(F, shown) * FH;
    const zs = zones.structure;
    const zf = zones.facade;
    const xrayAll = Math.max(zones.plumbing.xray, zones.electricity.xray, zones.partitions.xray, zones.finishing.xray);
    const facadeOpacity = 1 - 0.72 * xrayAll;
    S.add(LAYER.shadow, 0, S.shadow(b.x0, b.y0, b.w, b.d, H, 0.42));
    let svg = "";
    const cols = [];
    const nx = Math.max(3, Math.round(b.w / 6.5));
    const ny = Math.max(2, Math.round(b.d / 6.5));
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) if (i === 0 || j === 0 || i === nx || j === ny) cols.push([b.x0 + b.w * i / nx, b.y0 + b.d * j / ny]);
    const slabColor = tinted(scenePalette.slab, zs);
    const colColor = tinted(scenePalette.concrete, zs);
    const structOutline = outlineOf(zs);
    for (let k = 0; k < F; k++) {
      const a = clamp01(shown - k);
      if (a <= 0) break;
      const drop = (1 - easeOutQuad(a)) * 4;
      const z0 = k * FH + drop;
      const op = clamp01(a * 1.6);
      svg += S.box(b.x0, b.y0, z0, b.w, b.d, SLAB, { fill: slabColor, opacity: op, ...structOutline });
      const items = [];
      const push = (x, y, z, s) => items.push({ key: S.depth(x, y, z), svg: s });
      const zc = z0 + SLAB;
      const hc = FH - SLAB;
      const levelGrow = clamp01((a - 0.15) / 0.85);
      for (const [cx, cy] of cols) {
        const px = Math.min(Math.max(cx - 0.3, b.x0), b.x0 + b.w - 0.6);
        const py = Math.min(Math.max(cy - 0.3, b.y0), b.y0 + b.d - 0.6);
        push(px + 0.3, py + 0.3, zc, S.box(px, py, zc, 0.6, 0.6, hc * levelGrow, { fill: colColor, opacity: op, strokeWidth: 0.4, ...structOutline }));
      }
      push(b.core.x + b.core.w / 2, b.core.y + b.core.d / 2, zc, S.box(b.core.x, b.core.y, zc, b.core.w, b.core.d, hc * levelGrow, { fill: tinted(mix(scenePalette.concrete, "#8C97A8", 0.25), zs), opacity: op, ...structOutline }));
      if (k < Math.ceil(L.partitions) && a >= 1) {
        const fx = zones.partitions;
        const col = tinted(scenePalette.partition, fx);
        const o = outlineOf(fx);
        const yw = b.y0 + b.d * 0.42;
        const segs = [
          [b.x0 + 1, yw, b.core.x - 1 - (b.x0 + 1), 0.16],
          [b.core.x + b.core.w + 1, yw, b.x0 + b.w - 1 - (b.core.x + b.core.w + 1), 0.16],
          [b.x0 + b.w * 0.25, b.y0 + 1, 0.16, yw - b.y0 - 1],
          [b.x0 + b.w * 0.75, b.y0 + 1, 0.16, yw - b.y0 - 1],
          [b.x0 + b.w * 0.25, yw, 0.16, b.y0 + b.d - 1 - yw]
        ];
        for (const [sx, sy, sw, sd] of segs) if (sw > 0.1 && sd > 0.1) push(sx + sw / 2, sy + sd / 2, zc, S.box(sx, sy, zc, sw, sd, hc - 0.2, { fill: col, strokeWidth: 0.4, ...o }));
      }
      if (k < Math.ceil(L.mep) && a >= 1) {
        const fx = zones.plumbing;
        const col = tinted(scenePalette.plumbing, fx);
        const o = outlineOf(fx);
        const rx = b.core.x - 1;
        const ry = b.core.y + 0.4;
        push(rx, ry, zc, S.box(rx, ry, zc, 0.42, 0.42, hc, { fill: col, strokeWidth: 0.3, ...o }) + S.box(rx + 0.6, ry, zc, 0.32, 0.32, hc, { fill: col, strokeWidth: 0.3, ...o }));
        push(b.x0 + b.w * 0.2, ry - 1.2, zc + hc - 0.5, S.box(b.x0 + 1.2, ry - 1.2, zc + hc - 0.55, rx - b.x0 - 1.2, 0.26, 0.26, { fill: col, strokeWidth: 0.3, ...o }));
      }
      if (k < Math.ceil(L.mep) && a >= 1) {
        const fx = zones.electricity;
        const col = tinted(scenePalette.electricity, fx);
        const o = outlineOf(fx);
        const ty = b.y0 + b.d * 0.26;
        push(b.x0 + b.w / 2, ty, zc + hc - 0.4, S.box(b.x0 + 1.2, ty, zc + hc - 0.45, b.w - 2.4, 0.55, 0.12, { fill: col, strokeWidth: 0.3, ...o }));
        const ex = b.core.x + b.core.w + 0.4;
        push(ex, b.core.y + 0.4, zc, S.box(ex, b.core.y + 0.4, zc, 0.3, 0.5, hc, { fill: col, strokeWidth: 0.3, ...o }));
      }
      if (k < Math.floor(L.finishing) || zones.finishing.amount > 0.01 && k === 0) {
        const fx = zones.finishing;
        const col = tinted(scenePalette.finishing, fx);
        push(b.x0 + b.w / 2, b.y0 + b.d / 2, zc - 0.5, S.box(b.x0 + 0.7, b.y0 + 0.7, zc, b.w - 1.4, b.d - 1.4, 0.06, { fill: col, strokeWidth: 0.3, ...outlineOf(fx) }));
      }
      const facadeK = clamp01(L.facade - k) * clamp01((st.build - 0.55) / 0.45);
      if (facadeK > 0 && a >= 1) {
        const col = tinted(scenePalette.panel, zf);
        const o = outlineOf(zf);
        const glass = k < Math.floor(L.windows) ? scenePalette.glass : mix(scenePalette.background, "#1A2A4A", 0.3);
        const lit = k < Math.floor(L.finishing);
        const sides = [
          { o: [b.x0, b.y0, zc], dir: [1, 0, 0], len: b.w, n: [0, -1, 0] },
          { o: [b.x0 + b.w, b.y0, zc], dir: [0, 1, 0], len: b.d, n: [1, 0, 0] },
          { o: [b.x0 + b.w, b.y0 + b.d, zc], dir: [-1, 0, 0], len: b.w, n: [0, 1, 0] },
          { o: [b.x0, b.y0 + b.d, zc], dir: [0, -1, 0], len: b.d, n: [-1, 0, 0] }
        ];
        for (const s of sides) {
          const len = s.len * facadeK;
          const th = 0.3;
          const out = [s.n[0] * th, s.n[1] * th, 0];
          const o0 = [s.o[0] - out[0] * 0, s.o[1], s.o[2]];
          const u = [s.dir[0] * len, s.dir[1] * len, 0];
          const base = [o0[0] + (s.n[0] > 0 ? 0 : s.n[0] * th), o0[1] + (s.n[1] > 0 ? 0 : s.n[1] * th), o0[2]];
          const v = [Math.abs(s.n[0]) * th, Math.abs(s.n[1]) * th, 0];
          const corner = [Math.min(base[0], base[0] + u[0]), Math.min(base[1], base[1] + u[1]), base[2]];
          const uu = [Math.abs(u[0]), Math.abs(u[1]), 0];
          let ps = S.obox(corner, uu[0] ? uu : v, uu[0] ? v : uu, [0, 0, hc], { fill: col, opacity: facadeOpacity, strokeWidth: 0.5, ...o });
          if (S.facing(s.n) && facadeOpacity > 0.5) {
            const nwin = Math.floor(s.len / 3.4);
            for (let wI = 0; wI < nwin; wI++) {
              const c = (wI + 0.5) * s.len / nwin;
              if (c + 0.9 > len) break;
              const off = 0.33;
              const P = (along, z) => [s.o[0] + s.dir[0] * along + s.n[0] * off, s.o[1] + s.dir[1] * along + s.n[1] * off, z];
              const zA = zc + 0.75;
              const zB = zc + 0.75 + 1.65;
              ps += S.face([P(c - 0.95, zA), P(c + 0.95, zA), P(c + 0.95, zB), P(c - 0.95, zB)], lit ? "#F7D9A4" : glass, `opacity="${facadeOpacity.toFixed(2)}"`);
            }
          }
          const mid = [s.o[0] + s.dir[0] * len * 0.5 + s.n[0] * 0.5, s.o[1] + s.dir[1] * len * 0.5 + s.n[1] * 0.5, zc + hc / 2];
          push(mid[0], mid[1], mid[2], ps);
        }
      }
      items.sort((p, q) => q.key - p.key);
      for (const it of items) svg += it.svg;
    }
    const roofA = clamp01((shown - (F - 0.2)) / 0.2);
    const topZ = Math.min(F, Math.ceil(shown)) * FH;
    if (roofA > 0) {
      svg += S.box(b.x0, b.y0, F * FH, b.w, b.d, SLAB, { fill: slabColor, opacity: roofA, ...structOutline });
      svg += S.box(b.x0 + b.w * 0.55, b.y0 + b.d * 0.55, F * FH + SLAB, 3, 2.2, 1.6, { fill: mix(scenePalette.concrete, "#8C97A8", 0.3), opacity: roofA });
    }
    if (st.build > 0.95) {
      const zTop = (roofA > 0 ? F * FH : topZ) + SLAB;
      svg += workerSvg(S, b.x0 + 3 + Math.sin(t * 0.6) * 1.2, b.y0 + 3, zTop, sc);
      svg += workerSvg(S, b.x0 + b.w - 5, b.y0 + b.d - 4 + Math.sin(t * 0.5 + 1) * 1, zTop, sc);
    }
    if (st.ghost > 0.01) {
      const blue = mix(primary, "#8CC0F0", 0.55);
      let g = "";
      for (let k = Math.floor(L.facade); k < F; k++) {
        g += S.box(b.x0 - 0.3, b.y0 - 0.3, k * FH + SLAB, b.w + 0.6, b.d + 0.6, FH - SLAB, { fill: blue, noFill: true, stroke: blue, strokeWidth: 1.2, dash: "6 5" });
      }
      if (Math.ceil(shown) < F) g += S.box(b.x0, b.y0, topZ, b.w, b.d, (F - Math.ceil(shown)) * FH, { fill: blue, noFill: true, stroke: blue, strokeWidth: 1.2, dash: "6 5" });
      svg += `<g opacity="${st.ghost.toFixed(3)}">${g}</g>`;
    }
    S.add(LAYER.objects, S.depth(b.x0 + b.w / 2, b.y0 + b.d / 2, H / 2), svg);
    if (L.facade < F - 0.01 && H > 1) drawScaffold(S, b, H, sc);
    if (st.build > 0.9) {
      const zl = Math.min(F, Math.ceil(shown)) * FH;
      S.add(LAYER.overlay, 0, S.circle([b.x0 + 0.5, b.y0 + 0.5, zl + 1.2], Math.max(4, sc * 3.2), "url(#warm)", 'opacity="0.85"') + S.circle([b.x0 + b.w - 0.5, b.y0 + 0.5, zl + 1.2], Math.max(4, sc * 3.2), "url(#warm)", 'opacity="0.7"'));
    }
  }
  var easeOutQuad = (x) => 1 - (1 - x) * (1 - x);
  function drawScaffold(S, b, H, sc) {
    const yA = b.y0 - 2.4;
    const yB = b.y0 - 1;
    const steel = "#A9B4C6";
    const w = Math.max(0.7, sc * 0.09);
    let svg = "";
    const n = Math.round(b.w / 3);
    const levels = Math.floor(H / FH);
    for (let lv = 1; lv <= levels; lv++) {
      const z = lv * FH;
      svg += S.box(b.x0, yA, z - 0.08, b.w, yB - yA, 0.08, { fill: "#9C8F7A", strokeWidth: 0.2 });
      svg += S.line([b.x0, yA, z + 0.25], [b.x0 + b.w, yA, z + 0.25], palette.safety, Math.max(0.8, sc * 0.12));
      svg += S.line([b.x0, yA, z + 1.05], [b.x0 + b.w, yA, z + 1.05], steel, w);
    }
    for (let i = 0; i <= n; i++) {
      const x = b.x0 + b.w * i / n;
      svg += S.line([x, yB, 0], [x, yB, H + 1], steel, w);
      svg += S.line([x, yA, 0], [x, yA, H + 1], steel, w);
      if (i < n && i % 2 === 0) svg += S.line([x, yA, 0], [b.x0 + b.w * (i + 1) / n, yA, Math.min(H, FH * 2)], steel, w * 0.8, 'opacity="0.7"');
    }
    S.add(LAYER.objects, S.depth(b.x0 + b.w / 2, yA, H / 2), svg);
  }
  function drawCrane(S, b, t, build, sc) {
    const { x, y, height, jib } = b.crane;
    const appear = clamp01((build - 0.05) / 0.5);
    if (appear <= 0) return;
    const H = height * (0.35 + 0.65 * easeInOut(appear));
    const m = 1.7;
    const col = palette.safety;
    const w = Math.max(0.8, sc * 0.14);
    let mast = S.box(x - 1.6, y - 1.6, 0, 3.2 + m, 3.2 + m, 0.9, { fill: scenePalette.concrete, strokeWidth: 0.4 });
    const corners = [[x, y], [x + m, y], [x + m, y + m], [x, y + m]];
    for (const [cx2, cy2] of corners) mast += S.line([cx2, cy2, 0.9], [cx2, cy2, H], col, w * 1.3);
    for (let z = 0.9; z < H - 0.5; z += 2.2) {
      mast += S.line([x, y, z], [x + m, y, z + 2.2], col, w * 0.7) + S.line([x, y, z], [x, y + m, z + 2.2], col, w * 0.7);
      mast += S.line([x + m, y, z], [x + m, y + m, z + 2.2], col, w * 0.7) + S.line([x, y + m, z], [x + m, y + m, z + 2.2], col, w * 0.7);
    }
    S.add(LAYER.shadow, 0, S.shadow(x, y, m, m, H * 0.9, 0.18));
    S.add(LAYER.objects, S.depth(x + m / 2, y + m / 2, H / 2), mast);
    const ang = (188 + 16 * Math.sin(t * 0.16 + b.crane.phase) + 6 * Math.sin(t * 0.07)) * (Math.PI / 180);
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const px = -dy;
    const py = dx;
    const cx = x + m / 2;
    const cy = y + m / 2;
    const top = H;
    const J = jib * (0.4 + 0.6 * appear);
    const jw = 0.75;
    let up = "";
    up += S.obox([cx - dx * 9 - px * jw, cy - dy * 9 - py * jw, top], [dx * (9 + J), dy * (9 + J), 0], [px * jw * 2, py * jw * 2, 0], [0, 0, 0.9], { fill: col, strokeWidth: 0.4 });
    up += S.obox([cx - dx * 8.5 - px * 1.1, cy - dy * 8.5 - py * 1.1, top - 1.4], [dx * 3, dy * 3, 0], [px * 2.2, py * 2.2, 0], [0, 0, 1.4], { fill: "#5A6680", strokeWidth: 0.4 });
    up += S.obox([cx - px * 1.1 + dx * 0.4, cy - py * 1.1 + dy * 0.4, top - 2.2], [dx * 2, dy * 2, 0], [px * 2.2, py * 2.2, 0], [0, 0, 2.2], { fill: scenePalette.panel, strokeWidth: 0.4 });
    up += S.line([cx, cy, top + 0.9], [cx, cy, top + 5.5], col, w * 1.2);
    up += S.line([cx, cy, top + 5.5], [cx + dx * J * 0.85, cy + dy * J * 0.85, top + 0.9], "#C7D0DD", Math.max(0.5, sc * 0.06));
    up += S.line([cx, cy, top + 5.5], [cx - dx * 9, cy - dy * 9, top + 0.9], "#C7D0DD", Math.max(0.5, sc * 0.06));
    const r = J * (0.55 + 0.2 * Math.sin(t * 0.21 + b.crane.phase));
    const hx2 = cx + dx * r;
    const hy = cy + dy * r;
    const loadZ = top - 6 - 4 * (0.5 + 0.5 * Math.sin(t * 0.13 + 0.5));
    up += S.line([hx2, hy, top], [hx2, hy, loadZ + 1.2], "#C7D0DD", Math.max(0.5, sc * 0.06));
    up += S.obox([hx2 - 1.2, hy - 0.8, loadZ], [2.4, 0, 0], [0, 1.6, 0], [0, 0, 1], { fill: "#A89A83", strokeWidth: 0.3 });
    S.add(LAYER.overhead, -top, `<g opacity="${appear.toFixed(3)}">${up}</g>`);
    S.add(LAYER.overlay, 1, S.circle([cx + dx * J, cy + dy * J, top + 1], Math.max(1.5, sc * 0.35), "#FF5A4E", `opacity="${(0.6 + 0.4 * Math.sin(t * 3)).toFixed(2)}"`));
  }
  function workerSvg(S, x, y, z, sc) {
    let s = S.box(x - 0.22, y - 0.15, z, 0.44, 0.3, 0.85, { fill: scenePalette.workerLegs, strokeWidth: 0.2 });
    s += S.box(x - 0.28, y - 0.18, z + 0.85, 0.56, 0.36, 0.62, { fill: palette.safety, strokeWidth: 0.2 });
    s += S.circle([x, y, z + 1.72], Math.max(1.2, sc * 0.27), scenePalette.panel);
    return s;
  }
  function drawProps(S, t, sc, geo) {
    const bx = -32.5;
    const by = -23.2;
    S.add(LAYER.shadow, 0, S.shadow(bx, by, 6.4, 2.6, 5.4, 0.3));
    let office = S.box(bx, by, 0, 6.4, 2.6, 2.6, { fill: scenePalette.panel, strokeWidth: 0.4 });
    office += S.box(bx, by, 2.65, 6.4, 2.6, 2.6, { fill: scenePalette.panel, strokeWidth: 0.4 });
    office += S.box(bx, by - 0.02, 2.2, 6.4, 0.04, 0.3, { fill: palette.construction, strokeWidth: 0 });
    office += S.box(bx, by - 0.02, 4.85, 6.4, 0.04, 0.3, { fill: palette.construction, strokeWidth: 0 });
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) office += S.face([[bx + 0.8 + i * 2, by - 0.05, 0.9 + k * 2.65], [bx + 1.9 + i * 2, by - 0.05, 0.9 + k * 2.65], [bx + 1.9 + i * 2, by - 0.05, 1.8 + k * 2.65], [bx + 0.8 + i * 2, by - 0.05, 1.8 + k * 2.65]], "#F7D9A4", 'opacity="0.9"');
    S.add(LAYER.objects, S.depth(bx + 3.2, by + 1.3, 2.6), office);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const x = -22 + i * 1.7;
        const y = -18 + j * 1.7;
        const h = 0.9 + (i + j) % 2 * 0.5;
        S.add(LAYER.shadow, 0, S.shadow(x, y, 1.3, 1.3, h, 0.25));
        S.add(LAYER.objects, S.depth(x + 0.6, y + 0.6, h / 2), S.box(x, y, 0, 1.3, 1.3, 0.15, { fill: "#9C8F7A", strokeWidth: 0.2 }) + S.box(x + 0.05, y + 0.05, 0.15, 1.2, 1.2, h, { fill: "#BEB8AE", strokeWidth: 0.3 }));
      }
    let rebar = S.box(-12, -19.4, 0, 0.3, 2.4, 0.3, { fill: "#7B6A55", strokeWidth: 0.2 }) + S.box(-6.5, -19.4, 0, 0.3, 2.4, 0.3, { fill: "#7B6A55", strokeWidth: 0.2 });
    for (let k = 0; k < 7; k++) rebar += S.box(-13, -19.2 + k * 0.3, 0.3 + k % 2 * 0.12, 8, 0.14, 0.14, { fill: "#8E7A66", strokeWidth: 0.15 });
    S.add(LAYER.objects, S.depth(-9, -18.2, 0.3), rebar);
    const fx = -31;
    const fy = -6;
    S.add(LAYER.shadow, 0, S.shadow(fx, fy, 2.6, 5, 1.4, 0.25));
    let form = "";
    for (let k = 0; k < 5; k++) form += S.box(fx, fy, k * 0.28, 2.6, 5, 0.24, { fill: k % 2 ? "#D9CCB5" : "#CDBFA5", strokeWidth: 0.25 });
    S.add(LAYER.objects, S.depth(fx + 1.3, fy + 2.5, 0.7), form);
    const tx = 15.5;
    const ty = -19;
    S.add(LAYER.shadow, 0, S.shadow(tx, ty, 9, 2.6, 3, 0.3));
    let truck = "";
    for (const wx of [1.2, 3.2, 7.4]) truck += S.box(tx + wx - 0.5, ty - 0.1, 0, 1, 2.8, 0.9, { fill: "#1B2335", strokeWidth: 0.2 });
    truck += S.box(tx, ty, 0.7, 9, 2.6, 0.5, { fill: "#2B3550", strokeWidth: 0.3 });
    truck += S.box(tx, ty, 1.2, 6.2, 2.6, 1.7, { fill: "#BFC6D1", strokeWidth: 0.3 });
    truck += S.box(tx + 0.3, ty + 0.3, 2.9, 5.6, 2, 0.5, { fill: "#A89A83", strokeWidth: 0.2 });
    truck += S.box(tx + 6.5, ty, 1.2, 2.5, 2.6, 2.3, { fill: palette.construction, strokeWidth: 0.3, top: "#3C6EA0" });
    S.add(LAYER.objects, S.depth(tx + 4.5, ty + 1.3, 1.5), truck);
    const ex = -26;
    const ey = 12;
    S.add(LAYER.shadow, 0, S.shadow(ex, ey, 4.4, 3, 2.6, 0.3));
    let exc = S.box(ex, ey, 0, 4.4, 0.9, 0.8, { fill: "#1B2335", strokeWidth: 0.2 }) + S.box(ex, ey + 2.1, 0, 4.4, 0.9, 0.8, { fill: "#1B2335", strokeWidth: 0.2 });
    exc += S.box(ex + 0.4, ey + 0.3, 0.8, 3.4, 2.4, 1.1, { fill: palette.safety, strokeWidth: 0.3 });
    exc += S.box(ex + 0.5, ey + 1.5, 1.9, 1.4, 1.2, 1.3, { fill: "#5A86B0", strokeWidth: 0.3 });
    const arm = 0.25 * Math.sin(t * 0.5);
    const b1 = [3.2 * Math.cos(0.6 + arm), 0, 3.2 * Math.sin(0.6 + arm)];
    const o1 = [ex + 3.6, ey + 1, 1.6];
    exc += S.obox(o1, b1, [0, 0.45, 0], [-0.45 * Math.sin(0.6 + arm), 0, 0.45 * Math.cos(0.6 + arm)], { fill: palette.safety, strokeWidth: 0.3 });
    const o2 = [o1[0] + b1[0], o1[1], o1[2] + b1[2]];
    exc += S.obox(o2, [1.4, 0, -2.4], [0, 0.4, 0], [0.35, 0, 0.2], { fill: palette.safety, strokeWidth: 0.3 });
    exc += S.box(o2[0] + 1.1, o2[1] - 0.2, o2[2] - 3.1, 0.9, 0.8, 0.7, { fill: "#2B3550", strokeWidth: 0.2 });
    S.add(LAYER.objects, S.depth(ex + 2.2, ey + 1.5, 1.2), exc);
    S.add(LAYER.objects, S.depth(-29, 19, 0.5), S.obox([-31.5, 17, 0], [5, 0, 0], [0, 4, 0], [0, 0, 1.2], { fill: "#A2927A", strokeWidth: 0.3, top: "#B4A58C" }));
    for (const sx of [2.2, 13.8]) {
      const sy = LOT.y0 - 0.6;
      const P = S.p(sx, sy, 2.9);
      const r = Math.max(5, sc * 0.85);
      let sign = S.line([sx, sy, 0], [sx, sy, 2.5], "#5B6B88", Math.max(1, sc * 0.14));
      sign += `<polygon points="${P.x.toFixed(1)},${(P.y - r).toFixed(1)} ${(P.x + r * 0.95).toFixed(1)},${(P.y + r * 0.7).toFixed(1)} ${(P.x - r * 0.95).toFixed(1)},${(P.y + r * 0.7).toFixed(1)}" fill="${palette.safety}" stroke="${scenePalette.panel}" stroke-width="${Math.max(1, r * 0.14).toFixed(1)}" stroke-linejoin="round"/>`;
      sign += `<rect x="${(P.x - r * 0.07).toFixed(1)}" y="${(P.y - r * 0.45).toFixed(1)}" width="${(r * 0.14).toFixed(1)}" height="${(r * 0.62).toFixed(1)}" fill="#0B1730"/>`;
      S.add(LAYER.objects, S.depth(sx, sy, 1), sign);
    }
    const crew = [
      [-19, -15, 0, 1],
      [-14, -16.5, 1.3, 0],
      [7, -12, 2.1, 1],
      [10.5, -15, 0.7, 0],
      [-27, 8, 1.7, 1],
      [geo[0].x0 + geo[0].w + 1.5, geo[0].y0 + 4, 2.6, 0]
    ];
    for (const [x, y, ph, axis] of crew) {
      const m = Math.sin(t * 0.45 + ph) * 1.4;
      const wx = x + (axis ? m : 0);
      const wy = y + (axis ? 0 : m);
      S.add(LAYER.shadow, 0, S.circle([wx + 0.4, wy + 0.6, 0], Math.max(1, sc * 0.45), scenePalette.background, 'opacity="0.35"'));
      S.add(LAYER.objects, S.depth(wx, wy, 0.9), workerSvg(S, wx, wy, 0, sc));
    }
  }
  function drawOverlays(S, st, sc) {
    for (const pin of st.pins) {
      if (pin.alpha <= 0) continue;
      const [x, y, z] = pin.at;
      const P = S.p(x, y, z + 3.5);
      const r = 11;
      let s = S.line([x, y, z], [x, y, z + 3.5], pin.color, 2.5);
      s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${(r * 2.1).toFixed(1)}" fill="${pin.color}" opacity="0.18"/>`;
      s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r}" fill="${pin.color}" stroke="#F5F1E8" stroke-width="2.5"/>`;
      S.add(LAYER.overlay, 2, `<g opacity="${pin.alpha.toFixed(3)}">${s}</g>`);
    }
    for (const c of st.callouts) {
      if (c.alpha <= 0.01) continue;
      const P = S.p(c.from[0], c.from[1], c.from[2]);
      const sx = c.to.x;
      const sy = c.to.y;
      const K = c.elbow === "h" ? { x: sx - Math.sign(sx - P.x) * Math.min(90, Math.abs(sx - P.x) * 0.5), y: sy } : { x: sx, y: sy - Math.sign(sy - P.y) * Math.min(80, Math.abs(sy - P.y) * 0.5) };
      const len = Math.hypot(K.x - P.x, K.y - P.y) + Math.hypot(sx - K.x, sy - K.y);
      const drawn = len * clamp01(c.alpha * 1.25);
      let s = `<polyline points="${P.x.toFixed(1)},${P.y.toFixed(1)} ${K.x.toFixed(1)},${K.y.toFixed(1)} ${sx.toFixed(1)},${sy.toFixed(1)}" fill="none" stroke="${c.color}" stroke-width="2" stroke-dasharray="${drawn.toFixed(1)} ${(len + 10).toFixed(1)}" stroke-linecap="round"/>`;
      s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="12" fill="none" stroke="${c.color}" stroke-width="1.5" opacity="0.6"/>`;
      s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="5" fill="${c.color}"/>`;
      s += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4" fill="${c.color}" opacity="${clamp01(c.alpha * 2 - 1).toFixed(2)}"/>`;
      S.add(LAYER.overlay, 3, `<g opacity="${Math.min(1, c.alpha * 1.5).toFixed(3)}">${s}</g>`);
    }
    void sc;
  }
  return __toCommonJS(index_exports);
})();
