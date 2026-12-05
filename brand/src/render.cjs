// brand/assets の SVG から PNG を書き出す（Playwright の Chromium を使う）。node brand/src/render.cjs
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const A = path.join(__dirname, '..', 'assets');
const jobs = [['favicon.svg', 'favicon-32.png', 32, 32], ['favicon.svg', 'apple-touch-icon.png', 180, 180], ['favicon.svg', 'icon-512.png', 512, 512], ['og-default.svg', 'og-default.png', 1200, 630]];
// カテゴリのページの OGP 画像（build.py が作る og-category-<key>.svg）
for (const f of fs.readdirSync(A)) if (/^og-category-.+\.svg$/.test(f)) jobs.push([f, f.replace(/\.svg$/, '.png'), 1200, 630]);
(async () => {
  const b = await chromium.launch();
  for (const [src, out, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const svg = fs.readFileSync(path.join(A, src), 'utf8');
    await p.setContent(`<style>html,body{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${svg}`);
    await p.screenshot({ path: path.join(A, out), omitBackground: true });
    await p.close();
  }
  await b.close();
})();
