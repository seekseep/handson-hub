// ハンズオンの一覧（カタログ）。GitHub をコンテンツの DB として使う。
//
//   - どのハンズオンがあるか = .gitmodules（handsons/<slug> のサブモジュール）
//   - 各ハンズオンの情報     = そのリポジトリの直下の handson.json（正本）
//   - 本文・章・講義         = そのリポジトリの sections/ と site/
//
// handson.json がまだ無いリポジトリは catalog/fallback.json の値を使う（各リポジトリに置き終わったら消す）。
// 項目は packages/shared/handson.schema.json。
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const DEFAULTS = { tags: [], visibility: 'members', status: 'draft', publishedAt: null, category: null };

function readJson(file) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}

/** .gitmodules に並んでいる順の slug */
export function submoduleSlugs(root = ROOT) {
  const file = join(root, '.gitmodules');
  if (!existsSync(file)) return [];
  return [...readFileSync(file, 'utf8').matchAll(/path\s*=\s*handsons\/([^\s]+)/g)].map((m) => m[1]);
}

/** 全ハンズオンの情報。source は 'repo'（handson.json）か 'fallback' */
export function loadCatalog(root = ROOT) {
  const fallback = readJson(join(root, 'catalog/fallback.json')) ?? {};
  return submoduleSlugs(root).map((slug) => {
    const dir = join(root, 'handsons', slug);
    const own = readJson(join(dir, 'handson.json'));
    const meta = { ...DEFAULTS, ...(own ?? fallback[slug] ?? {}) };
    delete meta.$schema;
    return {
      slug,
      ...meta,
      title: meta.title ?? slug,
      repo: `https://github.com/seekseep/${slug}`,
      metaSource: own ? 'repo' : fallback[slug] ? 'fallback' : 'none',
      fetched: existsSync(join(dir, 'README.md')) || existsSync(join(dir, 'site')),
      hasSite: existsSync(join(dir, 'site/astro.config.mjs')),
    };
  });
}

export const isPublic = (h) => h.visibility === 'public' && h.status === 'published';
