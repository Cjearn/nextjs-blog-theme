// Rendu en série : une vidéo (et un SRT) par fichier JSON.
//
//   node scripts/render-batch.mjs data                 # tous les .json du dossier (16:9, Remotion)
//   node scripts/render-batch.mjs data/a.json data/b.json --vertical
//   node scripts/render-batch.mjs data --both          # 16:9 + 9:16
//   node scripts/render-batch.mjs data --engine=hyperframes
//
// Les vidéos sont écrites dans out/<nom-du-json>[-vertical].mp4.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEngine, makeSrt } from './make-srt.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const engineName = [...flags].find((f) => f.startsWith('--engine='))?.split('=')[1] ?? 'remotion';
const inputs = args.filter((a) => !a.startsWith('--'));
if (!inputs.length) inputs.push('data');

const files = inputs.flatMap((p) => {
  const abs = resolve(p);
  if (!existsSync(abs)) { console.warn(`⚠ introuvable : ${p}`); return []; }
  return statSync(abs).isDirectory() ? readdirSync(abs).filter((f) => f.endsWith('.json')).sort().map((f) => join(abs, f)) : [abs];
});
if (!files.length) { console.error('Aucun fichier JSON à rendre.'); process.exit(1); }

const formats = flags.has('--both') ? ['ProjectProgress', 'ProjectProgressVertical'] : flags.has('--vertical') ? ['ProjectProgressVertical'] : ['ProjectProgress'];
const outDir = join(root, 'out');
const propsDir = join(outDir, 'props');
mkdirSync(propsDir, { recursive: true });
const E = await loadEngine();
const run = (cmd, a, cwd = root) => spawnSync(cmd, a, { stdio: 'inherit', cwd, shell: process.platform === 'win32' });

// Vérifie les médias : un fichier manquant est retiré (état neutre) au lieu de casser le rendu.
const isUrl = (s) => /^(https?:|data:)/.test(s);
const exists = (src, json) => isUrl(src) || [join(root, 'public', src), join(dirname(json), src)].some((p) => existsSync(p));
function sanitize(data, json) {
  const d = structuredClone(data);
  if (Array.isArray(d.photos)) d.photos = d.photos.filter((p) => p?.src && (exists(p.src, json) || (console.warn(`  ⚠ photo absente ignorée : ${p.src}`), false)));
  if (d.brand?.logo && !exists(d.brand.logo, json)) { console.warn(`  ⚠ logo absent ignoré : ${d.brand.logo}`); delete d.brand.logo; }
  for (const k of ['music', 'whoosh', 'click', 'alert', 'voiceover']) if (d.audio?.[k] && !exists(d.audio[k], json)) { console.warn(`  ⚠ son absent ignoré : ${d.audio[k]}`); delete d.audio[k]; }
  return d;
}

let bundleDir = null;
if (engineName === 'remotion') {
  bundleDir = join(outDir, '.bundle');
  console.log('• Préparation du bundle Remotion…');
  const r = run('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${bundleDir}`]);
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const results = [];
for (const json of files) {
  const name = basename(json, '.json');
  console.log(`\n▶ ${name}`);
  let data;
  try { data = JSON.parse(readFileSync(json, 'utf8')); } catch (e) { console.error(`  ✗ JSON invalide : ${e.message}`); results.push([name, 'JSON invalide']); continue; }
  const clean = sanitize(data, json);
  await makeSrt(json, join(outDir, `${name}.srt`), E);
  if (engineName === 'hyperframes') {
    const tmp = join(propsDir, `${name}.json`);
    writeFileSync(tmp, JSON.stringify(clean, null, 2));
    let r = run('node', ['scripts/build-hyperframes.mjs', tmp]);
    if (r.status === 0) r = run('npx', ['--yes', 'hyperframes@0.10.44', 'render', '-o', join(outDir, `${name}-hyperframes.mp4`)], join(root, 'hyperframes'));
    results.push([name, r.status === 0 ? `out/${name}-hyperframes.mp4` : 'échec']);
    continue;
  }
  const propsFile = join(propsDir, `${name}.json`);
  writeFileSync(propsFile, JSON.stringify({ data: clean }));
  for (const comp of formats) {
    const out = join(outDir, `${name}${comp.endsWith('Vertical') ? '-vertical' : ''}.mp4`);
    const r = run('npx', ['remotion', 'render', bundleDir, comp, out, `--props=${propsFile}`]);
    results.push([`${name} (${comp})`, r.status === 0 ? out.replace(root + '/', '') : 'échec']);
  }
}
console.log('\nRésumé :');
for (const [n, s] of results) console.log(`  ${s === 'échec' || s === 'JSON invalide' ? '✗' : '✓'} ${n} → ${s}`);
if (results.some(([, s]) => s === 'échec' || s === 'JSON invalide')) process.exitCode = 1;
