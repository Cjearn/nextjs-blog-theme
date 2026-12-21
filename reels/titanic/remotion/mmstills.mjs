import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const secs = process.argv.slice(2).map(Number);
fs.mkdirSync('out/mm', {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'Marshmallow', browserExecutable});
for (const s of secs) { const f = Math.round(s * 30); await renderStill({serveUrl, composition, frame: f, output: `out/mm/s_${String(s).padStart(5, '0')}.png`, browserExecutable, scale: 0.5}); }
