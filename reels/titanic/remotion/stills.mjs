// render one still per scene of a composition: node stills.mjs TitanicAnim out/v3 1.6
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const [id = 'TitanicAnim', dir = 'out/v3', off = '1.6'] = process.argv.slice(2);
const timing = JSON.parse(fs.readFileSync('src/timing.json', 'utf8'));
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id, browserExecutable});
for (let i = 0; i < timing.length; i++) {
  const start = i === 0 ? 0 : timing[i].start - 0.3;
  const next = i + 1 < timing.length ? timing[i + 1].start - 0.3 : start + 2;
  const t = Math.min(start + parseFloat(off), next - 0.1);
  const frame = Math.round(t * 30);
  await renderStill({serveUrl, composition, frame, output: `${dir}/s_${String(i + 1).padStart(2, '0')}.png`, browserExecutable});
  console.log(i + 1, frame);
}
