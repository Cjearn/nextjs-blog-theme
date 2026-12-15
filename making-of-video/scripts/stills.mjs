import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const opts = { chromiumOptions: { gl: 'angle' }, browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell' };
const composition = await selectComposition({ serveUrl, id: 'MakingOf', ...opts });
for (const t of times) {
  const frame = Math.round(t * 30);
  await renderStill({ composition, serveUrl, frame, output: `out/stills/f${String(frame).padStart(4,'0')}.jpg`, imageFormat: 'jpeg', scale: 0.5, ...opts });
  console.log('done', t);
}
