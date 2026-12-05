// 各ハンズオンの astro.config.mjs から読む、まとめサイト共通の差し込み。
// scripts/import-handson.mjs が取り込み時に import と呼び出しを書き足す。
import { HUB_SITE, ADSENSE_CLIENT, GA_MEASUREMENT_ID } from './config.mjs';
import { adHeadTags } from './ads.mjs';
import { loadCatalog } from './catalog.mjs';

export { HUB_SITE };

/** Starlight の head に足すタグ（OGP 画像・AdSense・GA4）。広告は公開から 1 か月たったハンズオンだけ、最新のものには出さない（ads.mjs）。 */
export function hubHead(slug) {
  const tags = [];
  // SNS で共有したときの画像に、一覧と同じサムネイルを使う（hub が /thumbnails/ に出す）
  const thumbnail = loadCatalog().find((h) => h.slug === slug)?.thumbnail;
  if (thumbnail) {
    const url = new URL(thumbnail, HUB_SITE).href;
    tags.push({ tag: 'meta', attrs: { property: 'og:image', content: url } });
    tags.push({ tag: 'meta', attrs: { name: 'twitter:image', content: url } });
  }
  if (ADSENSE_CLIENT) {
    // サイトの所有確認用。広告そのものは出さない
    tags.push({ tag: 'meta', attrs: { name: 'google-adsense-account', content: ADSENSE_CLIENT } });
  }
  tags.push(...adHeadTags(slug));
  // 学習機能（見たページの記録・続きから・メモ）。ログインしている人にだけ表示を足す（hub/public/_hub/learn.js）
  tags.push({ tag: 'script', attrs: { src: '/_hub/learn.js', defer: true } });
  if (GA_MEASUREMENT_ID) {
    tags.push({ tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}` } });
    tags.push({
      tag: 'script',
      content: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`,
    });
  }
  return tags;
}

/** Starlight のコンポーネント差し替え（フッターに広告枠と一覧への導線、ヘッダーに一覧へのリンクと題名の前の扇のアイコン、検索の枠に進み具合）。 */
export const hubComponents = {
  SiteTitle: '@handsondo/shared/components/HubSiteTitle.astro',
  Footer: '@handsondo/shared/components/HubFooter.astro',
  SocialIcons: '@handsondo/shared/components/HubSocialIcons.astro',
  Search: '@handsondo/shared/components/HubProgress.astro',
};
