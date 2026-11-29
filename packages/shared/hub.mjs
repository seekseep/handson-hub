// 各ハンズオンの astro.config.mjs から読む、まとめサイト共通の差し込み。
// scripts/import-handson.mjs が取り込み時に import と呼び出しを書き足す。
import { HUB_SITE, ADSENSE_CLIENT, GA_MEASUREMENT_ID } from './config.mjs';

export { HUB_SITE };

/** Starlight の head に足すタグ（AdSense・GA4）。 */
export function hubHead(_slug) {
  const tags = [];
  if (ADSENSE_CLIENT) {
    tags.push({ tag: 'meta', attrs: { name: 'google-adsense-account', content: ADSENSE_CLIENT } });
    tags.push({
      tag: 'script',
      attrs: {
        async: true,
        src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`,
        crossorigin: 'anonymous',
      },
    });
  }
  if (GA_MEASUREMENT_ID) {
    tags.push({ tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}` } });
    tags.push({
      tag: 'script',
      content: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`,
    });
  }
  return tags;
}

/** Starlight のコンポーネント差し替え（フッターに広告枠と一覧への導線、ヘッダーに一覧へのリンク）。 */
export const hubComponents = {
  Footer: '@handson-hub/shared/components/HubFooter.astro',
  SocialIcons: '@handson-hub/shared/components/HubSocialIcons.astro',
};
