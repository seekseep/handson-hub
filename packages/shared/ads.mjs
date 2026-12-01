// 広告を出すかどうかの判定。広告を出すのは各ハンズオンのページだけで、
// そのハンズオンの publishedAt（各リポジトリの handson.json）から AD_DELAY_DAYS 日たってから。
import { ADSENSE_CLIENT, AD_DELAY_DAYS } from './config.mjs';

const DAY = 24 * 60 * 60 * 1000;
import { loadCatalog, isPublic } from './catalog.mjs';
const handsons = loadCatalog();

/** 広告を出し始める時刻（ミリ秒、JST の 0 時）。公開日が無ければ null（広告なし）。 */
export function adStartTime(slug) {
  const h = handsons.find((h) => h.slug === slug);
  // 広告は公開のハンズオンだけ（限定メンバー・限定公開には出さない）
  if (!h || !isPublic(h) || !h.publishedAt) return null;
  const published = h.publishedAt;
  return new Date(`${published}T00:00:00+09:00`).getTime() + AD_DELAY_DAYS * DAY;
}

/**
 * head に入れる広告のタグ。
 * - ビルドの時点で解禁日を過ぎていれば、AdSense のスクリプトをそのまま入れる
 * - まだなら、ブラウザで今の時刻を見て解禁日を過ぎていたら読み込む小さなスクリプトを入れる
 *   （ビルドし直さなくても、7 日たった時点から広告が出る）
 * どちらも window.__hubAds = true にして、記事下の広告枠（AdUnit）が埋まるようにする。
 */
export function adHeadTags(slug) {
  if (!ADSENSE_CLIENT) return [];
  const start = adStartTime(slug);
  if (start === null) return [];
  const src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  if (Date.now() >= start) {
    return [
      { tag: 'script', content: 'window.__hubAds=true;' },
      { tag: 'script', attrs: { async: true, src, crossorigin: 'anonymous' } },
    ];
  }
  return [
    {
      tag: 'script',
      content: `if(Date.now()>=${start}){window.__hubAds=true;var s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src=${JSON.stringify(src)};document.head.appendChild(s);}`,
    },
  ];
}
