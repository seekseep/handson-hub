// 各ハンズオンの astro.config.mjs から読む、まとめサイト共通の差し込み。
// scripts/import-handson.mjs が取り込み時に import と呼び出しを書き足す。
import { openSync, readSync, closeSync } from 'node:fs';
import { HUB_SITE, HUB_NAME, ADSENSE_CLIENT, GA_MEASUREMENT_ID } from './config.mjs';
import { adHeadTags } from './ads.mjs';
import { loadCatalog, isPublic } from './catalog.mjs';

export { HUB_SITE };

/** Starlight の head に足すタグ（OGP 画像・AdSense・GA4）。限定・下書きのハンズオンには GA を入れず noindex を付ける。広告は公開から 1 か月たったハンズオンだけ、最新のものには出さない（ads.mjs）。 */
export function hubHead(slug) {
  const tags = [];
  // SNS で共有したときの画像に、一覧と同じサムネイルを使う（hub が /thumbnails/ に出す）。無ければサイトの既定の画像
  const h = loadCatalog().find((x) => x.slug === slug);
  // 限定・下書きのハンズオン。見られる人は Worker が絞るが、ページの HTML でも検索・解析に載せない
  const restricted = !h || !isPublic(h);
  // hub が /thumbnails/ に出すのは公開のハンズオンの画像だけなので、限定のものは既定の画像にする
  const image = !restricted && h?.thumbnail
    ? { url: new URL(h.thumbnail, HUB_SITE).href, ...imageInfo(h.thumbnailFile) }
    : { url: new URL('/og-default.png', HUB_SITE).href, type: 'image/png', width: 1200, height: 630 };
  const alt = h?.title ?? HUB_NAME;
  const meta = (key, name, content) => content != null && tags.push({ tag: 'meta', attrs: { [key]: name, content: String(content) } });
  meta('property', 'og:image', image.url);
  meta('property', 'og:image:type', image.type);
  meta('property', 'og:image:width', image.width);
  meta('property', 'og:image:height', image.height);
  meta('property', 'og:image:alt', alt);
  meta('name', 'twitter:image', image.url);
  meta('name', 'twitter:image:alt', alt);
  // Starlight の既定はハンズオンの題名・ja。ハンズ音頭の中のページとして見せる
  meta('property', 'og:site_name', HUB_NAME);
  meta('property', 'og:locale', 'ja_JP');
  // Worker も X-Robots-Tag: noindex を付けるが、HTML だけ取られたときのために重ねて付ける
  if (restricted) meta('name', 'robots', 'noindex, nofollow');
  if (ADSENSE_CLIENT) {
    // サイトの所有確認用。広告そのものは出さない
    tags.push({ tag: 'meta', attrs: { name: 'google-adsense-account', content: ADSENSE_CLIENT } });
  }
  tags.push(...adHeadTags(slug));
  // 学習機能（見たページの記録・続きから・メモ）。ログインしている人にだけ表示を足す（hub/public/_hub/learn.js）
  tags.push({ tag: 'script', attrs: { src: '/_hub/learn.js', defer: true } });
  // GA は公開のハンズオンだけ（限定・下書きの題名やパスを外のサービスに送らない）
  if (GA_MEASUREMENT_ID && !restricted) {
    tags.push({ tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}` } });
    tags.push({
      tag: 'script',
      content: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`,
    });
  }
  return tags;
}

/**
 * ハンズ音頭だけで足す Starlight のコンポーネント差し替え（フッターに広告枠と一覧への導線、検索の枠に進み具合）。
 * ヘッダー（扇・一覧・マイページ）は GitHub Pages 版と共通の @handsondo/starlight が持つ。
 */
export const hubComponents = {
  Footer: '@handsondo/shared/components/HubFooter.astro',
  Search: '@handsondo/shared/components/HubProgress.astro',
};

/** 画像の形式と大きさ（JPEG・PNG・WebP のヘッダーを読む）。読めなければ分かる所だけ */
function imageInfo(file) {
  const ext = file?.split('.').pop()?.toLowerCase();
  const type = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[ext];
  try {
    const fd = openSync(file, 'r');
    const buf = Buffer.alloc(256 * 1024);
    const n = readSync(fd, buf, 0, buf.length, 0);
    closeSync(fd);
    const b = buf.subarray(0, n);
    if (b.readUInt32BE(0) === 0x89504e47) return { type, width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    if (b.toString('ascii', 8, 12) === 'WEBP') {
      const kind = b.toString('ascii', 12, 16);
      if (kind === 'VP8X') return { type, width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
      if (kind === 'VP8 ') return { type, width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
      if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { type, width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 }; }
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      // JPEG: SOF0〜SOF15（DHT・JPG・DAC を除く）に高さ・幅がある
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { type, width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch {}
  return { type };
}
