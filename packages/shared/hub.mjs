// 各ハンズオンの astro.config.mjs から読む、まとめサイト共通の差し込み。
// scripts/import-handson.mjs が取り込み時に import と呼び出しを書き足す。
import { HUB_SITE, ADSENSE_CLIENT, GA_MEASUREMENT_ID } from './config.mjs';
import { adHeadTags } from './ads.mjs';

export { HUB_SITE };

/** Starlight の head に足すタグ（AdSense・GA4）。広告は公開から 1 か月たったハンズオンだけ、最新のものには出さない（ads.mjs）。 */
export function hubHead(slug) {
  const tags = [];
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

/** Starlight のコンポーネント差し替え（フッターに広告枠と一覧への導線、ヘッダーに一覧へのリンク、検索窓の代わりに進み具合）。 */
export const hubComponents = {
  Search: '@handsondo/shared/components/HubHeaderProgress.astro',
  Footer: '@handsondo/shared/components/HubFooter.astro',
  SocialIcons: '@handsondo/shared/components/HubSocialIcons.astro',
};
