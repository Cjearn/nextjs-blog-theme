// Prépare le projet HyperFrames à partir des mêmes sources que Remotion :
//   1. compile le moteur 3D (src/engine) → hyperframes/lib/site-engine.js
//   2. convertit le JSON → hyperframes/lib/project-data.js (window.PROJECT_DATA)
//   3. copie les médias (photos, logo, sons) depuis public/ → hyperframes/
//   4. copie GSAP en local (aucun CDN requis au rendu)
//   5. écrit les pistes audio dans index.html uniquement si des fichiers sont fournis
//
// Usage : node scripts/build-hyperframes.mjs [chemin/vers/projet.json]
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hf = join(root, 'hyperframes');
const dataPath = resolve(process.argv[2] ?? join(root, 'data/project-week-24.json'));
const raw = JSON.parse(readFileSync(dataPath, 'utf8'));

mkdirSync(join(hf, 'lib'), { recursive: true });
mkdirSync(join(hf, 'vendor'), { recursive: true });

// 1. moteur
await build({
  entryPoints: [join(root, 'src/engine/index.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'SiteEngine',
  target: 'es2019',
  outfile: join(hf, 'lib/site-engine.js'),
  banner: { js: '/* Généré par scripts/build-hyperframes.mjs depuis src/engine — ne pas modifier à la main. */' },
  logLevel: 'warning',
});

// 3. médias : on ne garde que les fichiers présents (sinon état neutre)
const isUrl = (s) => /^(https?:|data:)/.test(s);
const copyAsset = (src) => {
  if (!src || typeof src !== 'string') return null;
  if (isUrl(src)) return src;
  const rel = src.replace(/^\.?\//, '');
  const from = [join(root, 'public', rel), join(dirname(dataPath), rel), join(root, rel)].find((p) => existsSync(p));
  if (!from) {
    console.warn(`⚠ média introuvable, ignoré : ${src}`);
    return null;
  }
  const to = join(hf, rel);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  return rel;
};
const data = structuredClone(raw);
if (Array.isArray(data.photos)) data.photos = data.photos.map((p) => ({ ...p, src: copyAsset(p?.src) })).filter((p) => p.src);
if (data.brand?.logo) data.brand.logo = copyAsset(data.brand.logo);
const audio = data.audio ?? {};
for (const k of ['music', 'whoosh', 'click', 'alert', 'voiceover']) if (audio[k]) audio[k] = copyAsset(audio[k]);
data.audio = audio;

// 2. données (JSON sérialisé : les caractères spéciaux sont échappés par JSON.stringify,
//    et « < » est neutralisé pour ne jamais fermer une balise <script>)
const json = JSON.stringify(data, null, 2).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));
writeFileSync(join(hf, 'lib/project-data.js'), `/* Généré depuis ${dataPath.replace(root + '/', '')} */\nwindow.PROJECT_DATA = ${json};\n`);

// 4. GSAP local
copyFileSync(join(root, 'node_modules/gsap/dist/gsap.min.js'), join(hf, 'vendor/gsap.min.js'));

// 5. pistes audio (uniquement si fournies)
const engineCode = readFileSync(join(hf, 'lib/site-engine.js'), 'utf8');
const Engine = new Function(engineCode + '; return SiteEngine;')();
const project = Engine.normalizeProject(data);
const cues = Engine.audioCues(project);
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let tracks = '';
let n = 0;
const track = (src, start, dur, vol) => {
  tracks += `\n      <audio id="sfx-${n}" class="clip" data-start="${start.toFixed(2)}" data-duration="${dur}" data-track-index="${10 + (n % 4)}" data-volume="${vol}" src="${attr(src)}"></audio>`;
  n++;
};
if (project.audio.music) track(project.audio.music, 0, 45, project.audio.musicVolume);
if (project.audio.voiceover) track(project.audio.voiceover, 0, 45, 1);
if (project.audio.whoosh) cues.whoosh.forEach((c) => track(project.audio.whoosh, c, 1.5, 0.5));
if (project.audio.click) cues.click.forEach((c) => track(project.audio.click, c, 1, 0.6));
if (project.audio.alert) cues.alert.forEach((c) => track(project.audio.alert, c, 1.5, 0.45));
const indexPath = join(hf, 'index.html');
if (existsSync(indexPath)) {
  const html = readFileSync(indexPath, 'utf8');
  const out = html.replace(/<!-- AUDIO:START -->[\s\S]*?<!-- AUDIO:END -->/, `<!-- AUDIO:START -->${tracks || '\n      <!-- Aucun fichier son fourni dans data.audio : aucune piste générée. -->'}\n      <!-- AUDIO:END -->`);
  writeFileSync(indexPath, out);
}
console.log(`✓ HyperFrames prêt (${dataPath.replace(root + '/', '')}) — ${n} piste(s) audio`);
