#!/usr/bin/env node
/**
 * Worker に同梱するハンズオンの公開範囲（worker/generated/catalog.json）を書き出す。
 * 各リポジトリの handson.json が正本。dist/ には出さない（限定のハンズオンの名前を外に出さないため）。
 * scripts/build.mjs の最後に呼ぶ。Worker だけ手元で動かすときは node scripts/worker-catalog.mjs。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog, isPublic } from '../packages/shared/catalog.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * ビルドした dist/<slug>/ のページの一覧（パス → タイトル）。進み具合（見たページ数 / 全ページ数）と
 * マイページのメモの見出しに使う。dist/ が無ければ空（進み具合は出ない）。
 */
function listPages(slug) {
  const base = join(ROOT, 'dist', slug);
  const pages = {};
  if (!existsSync(base)) return pages;
  const walk = (dir, rel) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) {
        // 講義のスライドやダウンロードなど、本文ではない置き場は数えない
        if (['_astro', 'pagefind', 'downloads', 'preview'].includes(name)) continue;
        walk(p, `${rel}${name}/`);
      } else if (name === 'index.html') {
        const html = readFileSync(p, 'utf8');
        if (/<meta[^>]+http-equiv="refresh"/i.test(html)) continue; // リダイレクトだけのページ
        const title = (html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '').split(' | ')[0].trim();
        pages[`/${slug}/${rel}`] = decode(title) || rel;
      }
    }
  };
  walk(base, '');
  return pages;
}

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function writeWorkerCatalog() {
  const out = {};
  for (const h of loadCatalog(ROOT)) {
    // handson.json が無いもの（取ってきていない・未設定）は載せない。Worker は dist/ をそのまま返すが、
    // そもそもビルドしていないので dist/ に無い
    if (!h.hasMeta) continue;
    out[h.slug] = {
      slug: h.slug,
      title: h.title,
      visibility: h.visibility,
      status: h.status,
      pages: listPages(h.slug),
      // マイページのカードに出す。hub が /thumbnails/ に出すのは公開のハンズオンの画像だけ
      thumbnail: isPublic(h) && h.hasSite ? h.thumbnail : null,
    };
  }
  const file = join(ROOT, 'worker/generated/catalog.json');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
  return Object.keys(out).length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`[worker-catalog] ${writeWorkerCatalog()} 本を worker/generated/catalog.json に書いた`);
}
