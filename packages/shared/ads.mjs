// 広告を出すかどうかの判定。広告を出すのは各ハンズオンのページだけで、
// そのハンズオンの publishedAt（各リポジトリの handson.json）から AD_DELAY_MONTHS か月たってから。
// いちばん新しいハンズオン（公開日が最新のもの）には出さない。トップページ（hub）にも出さない。
import { ADSENSE_CLIENT, AD_DELAY_MONTHS } from './config.mjs';
import { loadCatalog, isPublic } from './catalog.mjs';
const handsons = loadCatalog();

/** 公開のハンズオンの中でいちばん新しい公開日（YYYY-MM-DD）。同じ日のものは全部「最新」。 */
export function latestPublishedAt(list = handsons) {
  const dates = list.filter((h) => isPublic(h) && h.publishedAt).map((h) => h.publishedAt).sort();
  return dates.at(-1) ?? null;
}

/** YYYY-MM-DD に months か月足した日の JST 0 時（ミリ秒）。月末は次の月の末日にそろえる（1/31 → 2/28） */
export function addMonthsJst(date, months) {
  const [y, m, d] = date.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  const t = Date.UTC(y, m - 1 + months, Math.min(d, last));
  return t - 9 * 60 * 60 * 1000;
}

/** 広告を出し始める時刻（ミリ秒、JST の 0 時）。広告を出さないハンズオンは null。 */
export function adStartTime(slug, list = handsons) {
  const h = list.find((h) => h.slug === slug);
  // 広告は公開のハンズオンだけ（限定メンバー・限定公開には出さない）
  if (!h || !isPublic(h) || !h.publishedAt) return null;
  // いちばん新しいハンズオンには出さない（次のハンズオンを公開してデプロイしたら出るようになる）
  if (h.publishedAt === latestPublishedAt(list)) return null;
  return addMonthsJst(h.publishedAt, AD_DELAY_MONTHS);
}

/**
 * head に入れる広告のタグ。
 * - ビルドの時点で解禁日を過ぎていれば、AdSense のスクリプトをそのまま入れる
 * - まだなら、ブラウザで今の時刻を見て解禁日を過ぎていたら読み込む小さなスクリプトを入れる
 *   （ビルドし直さなくても、1 か月たった時点から広告が出る）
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
