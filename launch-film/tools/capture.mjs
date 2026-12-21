// Capture real screens of the Next.js Blog Theme for each colour theme.
// Usage: node capture.mjs <outDir>
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');

const APP = '/tmp/claude-0/s/951861979717/scratchpad/app';
const OUT = process.argv[2];
const runs = [
  { theme: 'default', font: 'sans-serif', extra: true },
  { theme: 'bejamas', font: 'sans-serif' },
  { theme: 'netlify', font: 'sans-serif' },
  { theme: 'reddie', font: 'serif' },
  { theme: 'greenie', font: 'monospace' },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitUp(url) {
  for (let i = 0; i < 120; i++) {
    try { const r = await fetch(url); if (r.ok) return; } catch {}
    await wait(1000);
  }
  throw new Error('server never came up');
}

const browser = await chromium.launch();
let port = 3100;
for (const run of runs) {
  port++;
  (await import('node:fs')).rmSync(APP + '/.next', { recursive: true, force: true });
  const srv = spawn('npx', ['next', 'dev', '-p', String(port)], {
    cwd: APP,
    env: { ...process.env, BLOG_THEME: run.theme, BLOG_FONT_HEADINGS: run.font, NEXT_TELEMETRY_DISABLED: '1' },
    stdio: 'ignore',
    detached: true,
  });
  const base = `http://localhost:${port}`;
  await waitUp(base);
  // warm both routes so dev compilation is done
  await fetch(base + '/posts/my-first-post').catch(() => {});

  for (const mode of run.extra ? ['dark', 'light'] : ['dark']) {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2, colorScheme: mode });
    await ctx.addInitScript((m) => localStorage.setItem('theme', m), mode);
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await wait(1500);
    await page.screenshot({ path: `${OUT}/home-${run.theme}-${mode}.png` });
    if (run.extra || run.theme === 'reddie') {
      await page.goto(base + '/posts/my-first-post', { waitUntil: 'networkidle' });
      await wait(1500);
      await page.screenshot({ path: `${OUT}/post-${run.theme}-${mode}.png`, fullPage: true });
    }
    if (run.extra && mode === 'dark') {
      // the same post with every stylesheet removed: the raw HTML the MDX becomes
      await page.evaluate(() => document.querySelectorAll('style, link[rel=stylesheet]').forEach((n) => n.remove()));
      await wait(500);
      await page.screenshot({ path: `${OUT}/post-raw.png` });
    }
    await ctx.close();
  }
  process.kill(-srv.pid, 'SIGTERM');
  await wait(1500);
  console.log('captured', run.theme);
}
await browser.close();
