#!/usr/bin/env node
/**
 * まとめサイト全体をビルドして dist/ にまとめる。
 *
 *   dist/                 ← hub（トップページ・一覧・プライバシーポリシーなど）
 *   dist/<slug>/          ← handsons/<slug>（サブモジュール）を .build/<slug> に写して設定を当て、ビルドした結果
 *                           （base が /<slug> なのでそのまま置ける。写し方は scripts/prepare.mjs）
 *   dist/sitemap-index.xml← 各ハンズオンと hub の sitemap をまとめたもの
 *
 *   node scripts/build.mjs            # 全部
 *   node scripts/build.mjs <slug> ... # 指定したハンズオンだけ（hub は毎回作る）
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HUB_SITE } from '../packages/shared/config.mjs';
import { targets } from './prepare.mjs';
import { loadCatalog, isPublic } from '../packages/shared/catalog.mjs';
import { writeWorkerCatalog } from './worker-catalog.mjs';

// 1Password から鍵を読めないと、dotenvx は暗号化されたままの値（encrypted:...）を環境変数に入れて先へ進む。
// 広告の ID などが暗号文のまま本番に出ないよう、ここで止める
const sealed = Object.keys(process.env).filter((n) => process.env[n]?.startsWith('encrypted:'));
if (sealed.length) {
  console.error(`[build] 復号できていない環境変数: ${sealed.join(', ')}。1Password CLI にサインインしているか（op whoami）確かめてから、もう一度実行する`);
  process.exit(1);
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const handsons = loadCatalog(ROOT);

const only = process.argv.slice(2);
const { ok: buildTargets, skipped } = targets(only);
for (const [slug, why] of skipped) console.log(`[build] ${slug}: とばす（${why}）`);

function run(cwd, args) {
  // HANDSONDO_BUILD=1 で共通ヘッダー（@handsondo/starlight）がハンズ音頭版になる（無ければ GitHub Pages 版）
  execFileSync('pnpm', args, { cwd, stdio: 'inherit', env: { ...process.env, HANDSONDO_BUILD: '1' } });
}

if (!only.length) rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// 1. サブモジュールを .build/ に写して設定を当て、依存を入れる
execFileSync('node', ['scripts/prepare.mjs', ...buildTargets.map((h) => h.slug)], { cwd: ROOT, stdio: 'inherit' });
run(ROOT, ['install']);

// 2. 各ハンズオン（prebuild で sync-lectures / build-downloads / build-previews が走る）
for (const h of buildTargets) {
  const site = join(ROOT, '.build', h.slug, 'site');
  console.log(`\n=== ${h.slug}`);
  run(site, ['run', 'build']);
  const out = join(DIST, h.slug);
  rmSync(out, { recursive: true, force: true });
  cpSync(join(site, 'dist'), out, { recursive: true });
}

// 3. hub（トップページ）。dist/ 直下に重ねる
console.log('\n=== hub');
run(join(ROOT, 'hub'), ['run', 'build']);
cpSync(join(ROOT, 'hub/dist'), DIST, { recursive: true });

// 4. sitemap-index.xml を作り直す（hub の sitemap + 各ハンズオンの sitemap-index）
const sitemaps = [];
if (existsSync(join(DIST, 'sitemap-0.xml'))) sitemaps.push(`${HUB_SITE}/sitemap-0.xml`);
// 公開のハンズオンだけ（限定公開のものは検索エンジンに載せない）
for (const h of handsons.filter(isPublic)) {
  if (existsSync(join(DIST, h.slug, 'sitemap-index.xml'))) {
    const xml = readFileSync(join(DIST, h.slug, 'sitemap-index.xml'), 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemaps.push(m[1]);
  }
}
writeFileSync(
  join(DIST, 'sitemap-index.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemaps
    .map((u) => `  <sitemap><loc>${u}</loc></sitemap>`)
    .join('\n')}\n</sitemapindex>\n`,
);

// 5. Worker に同梱する公開範囲（限定のハンズオンは Worker が見られる人にだけ返す）
writeWorkerCatalog();

const count = readdirSync(DIST).filter((d) => handsons.some((h) => h.slug === d)).length;
console.log(`\n[build] dist/ に hub と ${count} 本のハンズオンをまとめた（sitemap ${sitemaps.length} 件）`);
