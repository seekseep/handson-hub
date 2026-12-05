// 各ハンズオン（Starlight）のグローバルヘッダー。GitHub Pages 版とハンズ音頭版で同じものを使う。
//
//   // site/astro.config.mjs
//   import handsondo from '@handsondo/starlight';
//   starlight({ plugins: [handsondo()], ... })
//
// どちらの版になるかはビルドのときの環境変数で決まる。
//   - 何もなし（GitHub Pages など）      → 'pages'。ログインの要る機能は出さず、ハンズ音頭へ案内する
//   - HANDSONDO_BUILD=1（ハンズ音頭のビルド）→ 'hub'。マイページ・進み具合など（中身は @handsondo/shared が足す）
//
// ヘッダーの差し替えは SiteTitle（サイドナビゲーションの開閉ボタン + 扇 + 題名）と SocialIcons（マイページ／ハンズ音頭への案内 + GitHub）。
// サイドナビゲーションの一番下に「ハンズオン一覧」のボタン（Sidebar.astro）。
// 非公開（下書き・限定）のハンズオンは、ヘッダーの題名の横に「下書き」「限定公開」などの印（SiteTitle.astro）と、本文の上に説明の帯（Banner.astro）。
// レイアウト（本文の幅・サイドナビゲーションの開閉・テーマや OS の切り替えをアイコンだけに）は styles.css。
// 共有したときの題名（og:title）は「ページの題名 | ハンズオンの題名」（route-middleware.mjs）。
// 検索の枠（Search）は Pages では Starlight の検索のまま。ハンズ音頭では @handsondo/shared が進み具合に替える。
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DEFAULT_HUB_SITE = 'https://handsondo.dev';
const VIRTUAL_ID = 'virtual:handsondo/config';
/** サイドナビゲーションの開閉の状態を覚えておく localStorage のキー（SiteTitle.astro と同じ） */
const SIDEBAR_KEY = 'handsondo-sidebar';
const SIDEBAR_INIT = `try{if(localStorage.getItem('${SIDEBAR_KEY}')==='closed')document.documentElement.dataset.hubSidebar='closed'}catch(e){}`;

/**
 * @param {{ hubSite?: string }} [options]
 * @returns {import('@astrojs/starlight/types').StarlightPlugin}
 */
export default function handsondo(options = {}) {
  return {
    name: '@handsondo/starlight',
    hooks: {
      'config:setup'({ config, updateConfig, addIntegration, addRouteMiddleware, astroConfig }) {
        // SNS 向けの題名を「ページの題名 | ハンズオンの題名」に（route-middleware.mjs）
        addRouteMiddleware({ entrypoint: '@handsondo/starlight/route-middleware.mjs' });
        const mode = process.env.HANDSONDO_BUILD === '1' ? 'hub' : 'pages';
        const hubSite = (options.hubSite || process.env.HUB_SITE || DEFAULT_HUB_SITE).replace(/\/$/, '');
        const base = (astroConfig.base || '/').replace(/\/$/, '');
        const handson = readHandson(astroConfig.root);
        // ハンズ音頭に同じページがあるか（公開・公開済みのものだけ。限定公開や下書きは、だれでも開けるわけではない）
        const onHub = handson?.visibility === 'public' && handson?.status === 'published';
        // 非公開（下書き・限定）のハンズオンは、各ページの上に「非公開」の帯を出す（Banner.astro）。handson.json が無ければ出さない
        const restricted = handson && !onHub ? restrictedInfo(handson) : null;

        updateConfig({
          components: {
            ...config.components,
            SiteTitle: '@handsondo/starlight/components/SiteTitle.astro',
            SocialIcons: '@handsondo/starlight/components/SocialIcons.astro',
            Sidebar: '@handsondo/starlight/components/Sidebar.astro',
            Banner: '@handsondo/starlight/components/Banner.astro',
          },
          // 本文の幅・サイドナビゲーションの開閉・ヘッダーの切り替えをアイコンだけに（styles.css）
          customCss: [...(config.customCss ?? []), '@handsondo/starlight/styles.css'],
          head: [
            ...(config.head ?? []),
            // サイドナビゲーションを閉じていたら、描画の前に閉じておく（開いた状態が一瞬見えないように）
            { tag: 'script', content: SIDEBAR_INIT },
          ],
        });

        addIntegration({
          name: '@handsondo/starlight/config',
          hooks: {
            'astro:config:setup'({ updateConfig: updateAstroConfig }) {
              const settings = { mode, hubSite, base, onHub, restricted };
              /** @type {Record<string, unknown>} */
              const astro = {
                vite: {
                  plugins: [
                    {
                      name: 'handsondo-config',
                      resolveId: (id) => (id === VIRTUAL_ID ? '\0' + VIRTUAL_ID : undefined),
                      load: (id) => (id === '\0' + VIRTUAL_ID ? `export default ${JSON.stringify(settings)};` : undefined),
                    },
                  ],
                },
              };
              // Pages 版の canonical・og:url・sitemap をハンズ音頭の URL にする（同じ中身が 2 か所にあるので、検索エンジンにはハンズ音頭を正として見せる）。
              // パスは Pages もハンズ音頭も /<リポジトリ名>/... で同じなので、site を替えるだけでよい
              if (mode === 'pages' && onHub) astro.site = hubSite;
              updateAstroConfig(astro);
            },
          },
        });
      },
    },
  };
}

/**
 * 非公開のハンズオンの表示用の文言。ヘッダーの印（SiteTitle.astro）と本文の上の帯（Banner.astro）で使う。
 * 見られる人を絞るのは Worker。ここは見ている人に分かってもらうための表示。
 */
function restrictedInfo(h) {
  const status = h.status ?? 'draft';
  const visibility = h.visibility ?? 'members';
  if (status !== 'published') return { status, visibility, label: '下書き', note: '管理者だけが見られます。' };
  if (visibility === 'unlisted') return { status, visibility, label: '限定公開', note: '限定公開 URL を知っている人と、閲覧権限のある人だけが見られます。' };
  return { status, visibility, label: '限定メンバー', note: '閲覧権限のある人だけが見られます。' };
}

/** リポジトリ直下の handson.json（site/ の 1 つ上）。無ければ null。 */
function readHandson(root) {
  const file = fileURLToPath(new URL('../handson.json', root));
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}
