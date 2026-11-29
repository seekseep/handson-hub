#!/usr/bin/env node
/**
 * まとめサイト全体をビルドして dist/ にまとめる。
 *
 *   dist/                 ← hub（トップページ・一覧・プライバシーポリシーなど）
 *   dist/<slug>/          ← handsons/<slug>/site のビルド結果（base が /<slug> なのでそのまま置ける）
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

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const handsons = JSON.parse(readFileSync(join(ROOT, 'hub/src/data/handsons.json'), 'utf8'));

const only = process.argv.slice(2);
const targets = handsons.filter((h) => !only.length || only.includes(h.slug));

function run(cwd, args) {
  execFileSync('pnpm', args, { cwd, stdio: 'inherit', env: process.env });
}

if (!only.length) rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// 1. 各ハンズオン（prebuild で sync-lectures / build-downloads / build-previews が走る）
for (const h of targets) {
  const site = join(ROOT, 'handsons', h.slug, 'site');
  console.log(`\n=== ${h.slug}`);
  run(site, ['run', 'build']);
  const out = join(DIST, h.slug);
  rmSync(out, { recursive: true, force: true });
  cpSync(join(site, 'dist'), out, { recursive: true });
}

// 2. hub（トップページ）。dist/ 直下に重ねる
console.log('\n=== hub');
run(join(ROOT, 'hub'), ['run', 'build']);
cpSync(join(ROOT, 'hub/dist'), DIST, { recursive: true });

// 3. sitemap-index.xml を作り直す（hub の sitemap + 各ハンズオンの sitemap-index）
const sitemaps = [];
if (existsSync(join(DIST, 'sitemap-0.xml'))) sitemaps.push(`${HUB_SITE}/sitemap-0.xml`);
for (const h of handsons) {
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

const count = readdirSync(DIST).filter((d) => handsons.some((h) => h.slug === d)).length;
console.log(`\n[build] dist/ に hub と ${count} 本のハンズオンをまとめた（sitemap ${sitemaps.length} 件）`);
