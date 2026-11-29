// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { HUB_SITE } from '@handson-hub/shared/config';

// トップページ（一覧）とサイト共通のページ。各ハンズオンは handsons/<slug>/site が /<slug>/ に出す。
export default defineConfig({
  site: HUB_SITE,
  trailingSlash: 'always',
  integrations: [sitemap()],
});
