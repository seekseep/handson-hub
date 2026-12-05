#!/usr/bin/env node
/**
 * ビルドの準備。handsons/<slug>/（各ハンズオンのリポジトリのサブモジュール）を .build/<slug>/ に写し、
 * まとめサイト用の設定を当てる。サブモジュールの中身は書き換えない（元のリポジトリはそのまま）。
 *
 *   node scripts/prepare.mjs            # ビルド対象の全部
 *   node scripts/prepare.mjs <slug> ... # 指定したものだけ
 *
 * やること（.build/<slug>/ の側で）:
 *   - site/astro.config.mjs: site をまとめサイトのドメインに、head に共通タグ、Footer を差し替え、
 *     共通ヘッダーのプラグイン（@handsondo/starlight）がまだ入っていなければ足す
 *   - site/package.json: name を handson-<slug> に、@handsondo/shared・@handsondo/starlight をワークスペースのものにする
 * ヘッダーがハンズ音頭版になるのは、build.mjs が HANDSONDO_BUILD=1 でビルドするから（packages/starlight/index.mjs）。
 *   - site/pnpm-lock.yaml・pnpm-workspace.yaml を消す（ルートの pnpm workspace で入れる）
 *
 * ビルド対象 = サブモジュール（.gitmodules）にあり、site/astro.config.mjs があり、公開範囲が出せるもの。
 * 情報は各リポジトリの handson.json（packages/shared/catalog.mjs）。
 * members・unlisted も対象にする。見られる人の判定は Worker（worker/）がページを返す前に行う。
 * draft も対象にする（管理者だけが見られる。ほかの人には Worker が 404 を返す）。急ぐときは EXCLUDE_DRAFT=1 で外せる。
 */
import { cpSync, existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { basename, join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog } from '../packages/shared/catalog.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = join(ROOT, '.build');
const handsons = loadCatalog(ROOT);
const includeDraft = process.env.EXCLUDE_DRAFT !== '1';

// 写さないもの
const SKIP_NAMES = new Set(['.git', '.github', '.gitmodules', 'node_modules', '.astro', 'dist', '.DS_Store', '.wrangler']);
const SKIP_PATHS = ['site/src/content/docs', 'site/public/downloads', 'site/public/preview'];

function shouldCopy(src, repoRoot) {
  const rel = relative(repoRoot, src);
  if (rel === '') return true;
  if (SKIP_NAMES.has(basename(src))) return false;
  if (SKIP_PATHS.some((p) => rel === p || rel.startsWith(p + '/'))) return false;
  if (/^site\/public\/\d\d-[^/]+$/.test(rel)) return false; // sync-lectures の生成物
  return true;
}

export function patchConfig(src, slug) {
  const imp = "import { HUB_SITE, hubHead, hubComponents } from '@handsondo/shared';\n";
  src = src.replace(/(import starlight from '@astrojs\/starlight';\n)/, `$1${imp}`);
  src = src.replace(/site: '[^']*',/, 'site: HUB_SITE,');
  // head: [ の先頭にまとめサイト共通のタグ（AdSense・GA）を足す。head が無ければ作る
  if (/head: \[/.test(src)) {
    src = src.replace(/head: \[/, `head: [\n        ...hubHead(${JSON.stringify(slug)}),`);
  } else {
    src = src.replace(/(starlight\(\{\n)/, `$1      head: [...hubHead(${JSON.stringify(slug)})],\n`);
  }
  // Footer・SocialIcons をまとめサイト用に差し替える。components が既にあればそこへ足す
  if (/components: \{/.test(src)) {
    src = src.replace(/components: \{/, 'components: {\n        ...hubComponents,');
  } else {
    src = src.replace(/(starlight\(\{\n)/, '$1      components: { ...hubComponents },\n');
  }
  // 共通ヘッダー。教材の側でまだ入れていなければ足す（入れてあればそのまま使う）
  if (!src.includes('@handsondo/starlight')) {
    src = src.replace(/(import starlight from '@astrojs\/starlight';\n)/, "$1import handsondo from '@handsondo/starlight';\n");
    // Starlight 直下の plugins（6 字下げ）。expressiveCode の plugins と取り違えないよう字下げで見分ける
    if (/^ {6}plugins: \[/m.test(src)) src = src.replace(/^( {6}plugins: \[)/m, '$1handsondo(), ');
    else src = src.replace(/(starlight\(\{\n)/, '$1      plugins: [handsondo()],\n');
  }
  const missing = [imp.trim(), 'site: HUB_SITE', '...hubHead(', '...hubComponents', 'handsondo()'].filter((c) => !src.includes(c));
  if (missing.length) throw new Error(`${slug}: astro.config.mjs の書き換えられなかった箇所 ${missing.join(', ')}`);
  return src;
}

/** ビルド対象のハンズオン（サイトがあり、公開範囲がいま出せるもの）。理由つきで外したものも返す。 */
export function targets(only = []) {
  const ok = [];
  const skipped = [];
  for (const h of handsons) {
    if (only.length && !only.includes(h.slug)) continue;
    if (!h.fetched) skipped.push([h.slug, 'サブモジュールを取ってきていない（git submodule update --init）']);
    else if (!h.hasSite) skipped.push([h.slug, 'site/ がまだ無い']);
    else if (h.status !== 'published' && !includeDraft) skipped.push([h.slug, '下書き（EXCLUDE_DRAFT=1 で外している）']);
    else ok.push(h);
  }
  return { ok, skipped };
}

function prepare(slug) {
  const from = join(ROOT, 'handsons', slug);
  const to = join(BUILD, slug);
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, filter: (src) => shouldCopy(src, from) });

  const cfg = join(to, 'site/astro.config.mjs');
  writeFileSync(cfg, patchConfig(readFileSync(cfg, 'utf8'), slug));

  const pkgFile = join(to, 'site/package.json');
  const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
  pkg.name = `handson-${slug}`;
  pkg.dependencies = { ...pkg.dependencies, '@handsondo/shared': 'workspace:*', '@handsondo/starlight': 'workspace:*' };
  delete pkg.packageManager;
  writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
  rmSync(join(to, 'site/pnpm-lock.yaml'), { force: true });
  rmSync(join(to, 'site/pnpm-workspace.yaml'), { force: true });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { ok, skipped } = targets(process.argv.slice(2));
  for (const h of ok) {
    prepare(h.slug);
    console.log(`[prepare] ${h.slug} -> .build/${h.slug}`);
  }
  for (const [slug, why] of skipped) console.log(`[prepare] ${slug}: とばす（${why}）`);
}
