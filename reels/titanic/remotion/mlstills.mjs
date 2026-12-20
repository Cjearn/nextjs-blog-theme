import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const frames = process.argv.slice(2).map(Number);
fs.mkdirSync('out/ml', {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'MonaLisa', browserExecutable});
for (const f of frames) { await renderStill({serveUrl, composition, frame: f, output: `out/ml/f_${String(f).padStart(4, '0')}.png`, browserExecutable}); }
