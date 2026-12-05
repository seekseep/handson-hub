// thumbnails/src/<slug>.svg を ../<slug>.jpg（1200x675）に書き出す。Playwright の Chromium を使う。
//
//   node render.mjs            # 全部
//   node render.mjs <slug> ... # 指定したものだけ
//
// 日本語フォントは手元のもの（SVG の font-family: Hiragino Sans / Noto Sans JP …）。
// 手元に無いときは FONT_CSS に @font-face の CSS（例: @fontsource の Noto Sans JP）を渡す。
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const slugs = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(here).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));
const fontCss = process.env.FONT_CSS ? `<link rel="stylesheet" href="${pathToFileURL(resolve(process.env.FONT_CSS))}">` : '';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1200 / 640 });
for (const slug of slugs) {
  const svg = readFileSync(join(here, `${slug}.svg`), 'utf8');
  await page.setContent(`<!doctype html><html><head>${fontCss}<style>html,body{margin:0}svg{display:block;width:640px;height:360px}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(here, '..', `${slug}.jpg`), type: 'jpeg', quality: 88 });
  console.log(`${slug}.jpg`);
}
await browser.close();
