const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const v of ['emblem_v1_cercle', 'emblem_v2_bouclier']) {
    const img = 'data:image/jpeg;base64,' + require('fs').readFileSync(v + '.jpg').toString('base64');
    const font = 'data:font/woff2;base64,' + require('fs').readFileSync('../supps/remotion/public/fonts/cairo-arabic-900-normal.woff2').toString('base64');
    await p.setContent(`<html><head><style>
      @font-face{font-family:Cairo;font-weight:900;src:url(${font})}
      body{margin:0;width:1080px;height:1350px;background:#0d0f1a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
      img{width:900px;height:900px;object-fit:cover;border-radius:40px}
      .t{font-family:Cairo;font-weight:900;font-size:128px;line-height:1.15;color:#fff;letter-spacing:0;text-shadow:0 0 30px rgba(79,195,255,.6),0 8px 0 rgba(0,0,0,.6)}
      .t span{color:#f2c14e}
    </style></head><body><img src="${img}"><div class="t" dir="rtl" lang="ar">مشاريع <span>عملاقة</span></div></body></html>`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: v.replace('emblem', 'LOGO') + '_avec_nom.png' });
  }
  await b.close();
})();
