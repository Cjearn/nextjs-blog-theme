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
const svg = `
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
  <g clip-path="url(#clip)">
    <!-- upward arrow -->
    <path d="M410,400 L410,300" stroke="${GOLD}" stroke-width="11" stroke-linecap="round"/>
    <path d="M389,322 L410,295 L431,322" fill="none" stroke="${GOLD}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(424,300) scale(1.2)">
      <path d="M-40,220 L150,200 Q192,198 196,166 L206,72 Q214,30 196,14 Q174,-2 146,12 Q132,22 136,48 L146,94 Q150,104 148,112 C138,36 58,38 38,100 Q26,124 -40,134 Z"
        fill="${WHITE}" stroke="${BLUE}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M140,30 Q168,26 200,36 M142,52 Q172,48 204,58" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>
      <path d="M62,112 Q92,84 124,108" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>
      <path d="M60,160 Q110,150 150,170" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>
      <!-- incision + sparks -->
      <path d="M84,58 L104,64" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>
      <g stroke="${GOLD}" stroke-width="4" stroke-linecap="round"><path d="M96,44 L96,34"/><path d="M114,52 L122,44"/><path d="M78,48 L70,40"/></g>
    </g>
    <!-- brain surgeon -->
    <g transform="translate(497,285) scale(0.68)">
      <!-- brain head -->
      <path d="M-46,10 C-60,-20 -40,-48 -12,-44 C0,-60 30,-56 38,-38 C62,-34 64,-2 50,12 C56,34 30,48 10,40 C-6,52 -36,46 -40,28 C-56,26 -56,14 -46,10 Z" fill="#ffb3c4" stroke="${NAVY}" stroke-width="5"/>
      <path d="M-20,-22 Q-8,-14 -18,-4 M14,-30 Q26,-20 16,-10 M-30,14 Q-18,8 -10,18 M24,18 Q34,8 42,18" fill="none" stroke="#e57f98" stroke-width="4" stroke-linecap="round"/>
      <!-- surgeon cap -->
      <path d="M-44,-26 Q-40,-66 2,-66 Q44,-66 46,-26 Z" fill="${BLUE}" stroke="${NAVY}" stroke-width="5" stroke-linejoin="round"/>
      <line x1="-44" y1="-26" x2="46" y2="-26" stroke="${NAVY}" stroke-width="5"/>
      <!-- eyes -->
      <circle cx="-12" cy="-6" r="7" fill="white" stroke="${NAVY}" stroke-width="3"/><circle cx="-10" cy="-5" r="3" fill="${NAVY}"/>
      <circle cx="16" cy="-6" r="7" fill="white" stroke="${NAVY}" stroke-width="3"/><circle cx="18" cy="-5" r="3" fill="${NAVY}"/>
      <path d="M-22,-16 L-4,-12 M26,-16 L8,-12" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>
      <!-- mask -->
      <path d="M-20,6 Q2,2 26,6 L22,24 Q2,30 -16,24 Z" fill="white" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M-20,8 L-38,0 M26,8 L44,0" stroke="${NAVY}" stroke-width="3"/>
      <!-- arm with scalpel -->
      <path d="M30,30 Q44,52 46,82" fill="none" stroke="${NAVY}" stroke-width="12" stroke-linecap="round"/>
      <path d="M30,30 Q44,52 46,82" fill="none" stroke="white" stroke-width="6" stroke-linecap="round"/>
      <path d="M42,80 L52,108" stroke="#c9d6e8" stroke-width="7" stroke-linecap="round"/>
      <path d="M50,104 L56,118 L46,110 Z" fill="${GOLD}" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>
      <!-- stethoscope -->
      <path d="M-26,34 Q-30,58 -10,62 Q10,58 6,40" fill="none" stroke="${NAVY}" stroke-width="4"/>
      <circle cx="-10" cy="66" r="6" fill="${GOLD}" stroke="${NAVY}" stroke-width="3"/>
    </g>
  </g>
  <text x="540" y="790" text-anchor="middle" direction="rtl" font-family="Cairo" font-weight="900" font-size="112" fill="${GOLD}" style="filter: drop-shadow(0 6px 0 rgba(0,0,0,.45))">مشاريع عملاقة</text>
  <rect x="430" y="850" width="220" height="7" rx="3.5" fill="${WHITE}"/>
  <text x="540" y="915" text-anchor="middle" direction="rtl" font-family="Cairo" font-weight="700" font-size="44" fill="${WHITE}">رياضة ، تغذية ، صحة</text>
</svg>`;
const html = `<html><head><style>@font-face{font-family:Cairo;font-weight:900;src:url(data:font/woff2;base64,${f9})}@font-face{font-family:Cairo;font-weight:700;src:url(data:font/woff2;base64,${f7})}body{margin:0}</style></head><body>${svg}</body></html>`;
fs.writeFileSync('fit_logo.svg', svg);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'LOGO_fitness_flat.png' });
  await b.close();
})();
