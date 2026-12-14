// Génère les « photos » de démonstration (illustrations rendues par le moteur 3D,
// marquées DÉMO) dans public/assets/. À remplacer par de vraies photos de chantier.
import { build } from 'esbuild';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const r = await build({ entryPoints: [join(root, 'src/engine/index.ts')], bundle: true, format: 'iife', globalName: 'E', write: false });
const E = new Function(r.outputFiles[0].text + '; return E;')();
const project = E.normalizeProject(JSON.parse(readFileSync(join(root, 'data/project-week-24.json'), 'utf8')));

const shots = [
  { file: 'site-progress-01.jpg', w: 1600, h: 1200, cam: { az: 22, el: 16, scale: 34, target: [-3, -4, 9], cx: 800, cy: 660 }, t: 20 },
  { file: 'site-progress-02.jpg', w: 1800, h: 1200, cam: { az: 58, el: 42, scale: 30, target: [-6, 2, 17], cx: 900, cy: 560 }, t: 20 },
];
mkdirSync(join(root, 'public/assets'), { recursive: true });
const browser = await chromium.launch();
for (const s of shots) {
  const layout = { ...E.getLayout('landscape'), W: s.w, H: s.h };
  const svg = E.renderSite(project, s.t, layout, { camera: s.cam, plain: true });
  const page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
  await page.setContent(`<html><body style="margin:0;width:${s.w}px;height:${s.h}px;overflow:hidden;position:relative;background:#7a8fa8">
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,#a9bfd6 0%,#d9d2c4 60%)"></div>
    <div style="position:absolute;inset:0;filter:saturate(0.85) contrast(1.06) brightness(1.18) sepia(0.12)">${svg.replace('fill="#16284A"', 'fill="#8C8A84"')}</div>
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 40% 30%, rgba(255,236,200,0.28), rgba(20,30,50,0.35));mix-blend-mode:soft-light"></div>
    <svg style="position:absolute;inset:0" width="${s.w}" height="${s.h}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.10 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
    <div style="position:absolute;right:28px;bottom:22px;font:700 28px Inter,Arial;color:rgba(255,255,255,0.85);letter-spacing:.2em;background:rgba(11,23,48,.55);padding:6px 14px;border-radius:6px">ILLUSTRATION DÉMO</div>
  </body></html>`);
  await page.screenshot({ path: join(root, 'public/assets', s.file), type: 'jpeg', quality: 86 });
  await page.close();
  console.log('✓', s.file);
}
await browser.close();
