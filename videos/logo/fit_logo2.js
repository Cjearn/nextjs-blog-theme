const { chromium } = require('playwright');
const fs = require('fs');
const f9 = fs.readFileSync('../supps/remotion/public/fonts/cairo-arabic-900-normal.woff2').toString('base64');
const f7 = fs.readFileSync('../supps/remotion/public/fonts/cairo-arabic-700-normal.woff2').toString('base64');
// gear path
function gear(cx, cy, rOut, rIn, n) {
  let d = '';
  const step = (Math.PI * 2) / n;
  for (let i = 0; i < n; i++) {
    const a = i * step - Math.PI / 2;
    const pts = [
      [a - step * 0.5, rIn], [a - step * 0.30, rIn], [a - step * 0.20, rOut], [a + step * 0.20, rOut], [a + step * 0.30, rIn], [a + step * 0.5, rIn],
    ];
    pts.forEach(([ang, r], j) => {
      const x = (cx + r * Math.cos(ang)).toFixed(1), y = (cy + r * Math.sin(ang)).toFixed(1);
      d += (i === 0 && j === 0 ? 'M' : 'L') + x + ',' + y;
    });
  }
  return d + 'Z';
}
const GOLD = '#ffc93c', BLUE = '#8fd3ff', WHITE = '#eef4fb', NAVY = '#0b1630';
function build(ICON, SZ){ return `
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54 0H0V54" fill="none" stroke="rgba(120,160,220,0.10)" stroke-width="2"/></pattern>
    <radialGradient id="bg" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#13213f"/><stop offset="1" stop-color="#070d1c"/></radialGradient>
    <linearGradient id="disc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3a6b"/><stop offset="1" stop-color="#0f1d3a"/></linearGradient>
    <clipPath id="clip"><circle cx="540" cy="410" r="168"/></clipPath>
  </defs>
  <rect width="1080" height="1080" fill="url(#bg)"/>
  <rect width="1080" height="1080" fill="url(#grid)"/>
  <circle cx="540" cy="540" r="505" fill="none" stroke="${GOLD}" stroke-width="5"/>
  <path d="${gear(540, 410, 262, 212, 12)}" fill="${GOLD}"/>
  <circle cx="540" cy="410" r="186" fill="${NAVY}"/>
  <circle cx="540" cy="410" r="176" fill="none" stroke="${GOLD}" stroke-width="6"/>
  <circle cx="540" cy="410" r="168" fill="url(#disc)"/>
  <circle cx="540" cy="410" r="168" fill="#1b2f57"/>
  <g clip-path="url(#clip)"><image href="${ICON}" x="${540-SZ/2}" y="${410-SZ/2}" width="${SZ}" height="${SZ}"/></g>
  <text x="540" y="790" text-anchor="middle" direction="rtl" font-family="Cairo" font-weight="900" font-size="112" fill="${GOLD}" style="filter: drop-shadow(0 6px 0 rgba(0,0,0,.45))">مشاريع عملاقة</text>
  <rect x="430" y="850" width="220" height="7" rx="3.5" fill="${WHITE}"/>
  <text x="540" y="915" text-anchor="middle" direction="rtl" font-family="Cairo" font-weight="700" font-size="44" fill="${WHITE}">رياضة ، تغذية ، صحة</text>
</svg>`; }
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  for (const [v, sz] of [['A', 330], ['B', 320]]) {
    const icon = 'data:image/jpeg;base64,' + fs.readFileSync('icon_bras_' + v + '.jpg').toString('base64');
    const svg = build(icon, sz);
    const html = `<html><head><style>@font-face{font-family:Cairo;font-weight:900;src:url(data:font/woff2;base64,${f9})}@font-face{font-family:Cairo;font-weight:700;src:url(data:font/woff2;base64,${f7})}body{margin:0}</style></head><body>${svg}</body></html>`;
    await p.setContent(html, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: 'LOGO_fitness_' + v + '.png' });
  }
  await b.close();
})();
