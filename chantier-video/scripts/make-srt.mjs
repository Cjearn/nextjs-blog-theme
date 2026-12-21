// Génère un fichier SRT (sous-titres) à partir d'un JSON de projet.
// Usage : node scripts/make-srt.mjs data/project-week-24.json [sortie.srt]
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export async function loadEngine() {
  const r = await build({ entryPoints: [join(root, 'src/engine/index.ts')], bundle: true, format: 'iife', globalName: 'E', write: false, logLevel: 'error' });
  return new Function(r.outputFiles[0].text + '; return E;')();
}
export async function makeSrt(jsonPath, outPath, E) {
  const engine = E ?? (await loadEngine());
  const project = engine.normalizeProject(JSON.parse(readFileSync(jsonPath, 'utf8')));
  const srt = engine.toSRT(engine.buildSubtitles(project));
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, srt);
  return outPath;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const input = resolve(process.argv[2] ?? join(root, 'data/project-week-24.json'));
  const out = resolve(process.argv[3] ?? join(root, 'subtitles', basename(input).replace(/\.json$/, '.srt')));
  await makeSrt(input, out);
  console.log('✓ ' + out.replace(root + '/', ''));
}
