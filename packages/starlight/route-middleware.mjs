// 各ページの SNS 向けの題名（og:title・twitter:title）を「ページの題名 | ハンズオンの題名」にする。
// Starlight の既定はページの題名だけなので、章のページを共有すると何のハンズオンか分からない。
// ハンズオンのトップ（ページの題名 = ハンズオンの題名）はそのまま。
// 非公開のハンズオンは <title> の頭に【非公開】を付ける（共有用の og:title には付けない）。
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import config from 'virtual:handsondo/config';

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const pageTitle = route.entry.data.title;
  const siteTitle = route.siteTitle;
  const title = !siteTitle || pageTitle === siteTitle ? pageTitle : `${pageTitle} | ${siteTitle}`;
  const set = (key, name) => {
    const tag = route.head.find((t) => t.tag === 'meta' && t.attrs?.[key] === name);
    if (tag) tag.attrs.content = title;
    else route.head.push({ tag: 'meta', attrs: { [key]: name, content: title } });
  };
  set('property', 'og:title');
  set('name', 'twitter:title');
  // 非公開（下書き・限定）のハンズオンは、ブラウザのタブの題名の頭に【非公開】を付ける（本文の上の帯は Banner.astro）
  if (config.restricted) {
    const t = route.head.find((x) => x.tag === 'title');
    if (t && !String(t.content).startsWith('【非公開】')) t.content = `【非公開】${t.content}`;
  }
});
