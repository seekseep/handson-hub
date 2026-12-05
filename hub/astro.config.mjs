// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { HUB_SITE } from '@handsondo/shared/config';

// トップページ（一覧）とサイト共通のページ。各ハンズオンは handsons/<slug>/site が /<slug>/ に出す。
export default defineConfig({
  site: HUB_SITE,
  trailingSlash: 'always',
  integrations: [sitemap()],
  // カテゴリを 4 つにまとめたので、前のカテゴリのページはシステム開発へ（2026-12-05）
  redirects: Object.fromEntries(['web', 'backend', 'security', 'infra'].map((k) => [`/category/${k}/`, '/category/system/'])),
});
