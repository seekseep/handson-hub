// ハンズオンの一覧（カタログ）。GitHub をコンテンツの DB として使う。
//
//   - どのハンズオンがあるか = .gitmodules（handsons/<slug> のサブモジュール）
//   - 各ハンズオンの情報     = そのリポジトリの直下の handson.json（正本）
//   - 本文・章・講義         = そのリポジトリの sections/ と site/
//   - サムネイル             = そのリポジトリの handson.json の thumbnail（リポジトリ内のパス）。
//                              無ければこのリポジトリの thumbnails/<slug>.(jpg|png|webp)
//
// 項目は packages/shared/handson.schema.json。
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const DEFAULTS = { tags: [], visibility: 'members', status: 'draft', publishedAt: null, category: null, level: null, audience: null };

// カテゴリは ai / system / game / office の 4 つ（2026-12-05）。前の 7 つのうち 4 つは system（システム開発）にまとめた。
// 各リポジトリの handson.json が新しい値になるまで、古い値はここで読み替える
export const LEGACY_CATEGORIES = { web: 'system', backend: 'system', security: 'system', infra: 'system' };

// level・audience が handson.json に無いときのつなぎ（handson-defaults.json）。handson.json が優先
// （ビルドでは import.meta.url が束ねた先を指すので、場所はリポジトリのルートから引く）
function fallbacks(root) {
  return readJson(join(root, 'packages/shared/handson-defaults.json')) ?? {};
}

function readJson(file) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}

/** .gitmodules に並んでいる順の slug */
export function submoduleSlugs(root = ROOT) {
  const file = join(root, '.gitmodules');
  if (!existsSync(file)) return [];
  return [...readFileSync(file, 'utf8').matchAll(/path\s*=\s*handsons\/([^\s]+)/g)].map((m) => m[1]);
}

const THUMB_EXTS = ['.jpg', '.png', '.webp'];

/**
 * サムネイルの元ファイル（絶対パス）。handson.json の thumbnail（リポジトリ内のパス）を優先し、
 * 無ければ thumbnails/<slug>.(jpg|png|webp)。どちらも無ければ null。
 */
function thumbnailFile(root, slug, dir, own) {
  if (own?.thumbnail) {
    const file = resolve(dir, own.thumbnail);
    if (file.startsWith(dir + '/') && existsSync(file) && THUMB_EXTS.includes(extname(file).toLowerCase())) return file;
  }
  for (const ext of THUMB_EXTS) {
    const file = join(root, 'thumbnails', slug + ext);
    if (existsSync(file)) return file;
  }
  return null;
}

/** 全ハンズオンの情報。handson.json が無いものは members・draft 扱い（サイトに出さない） */
export function loadCatalog(root = ROOT) {
  const FALLBACK = fallbacks(root);
  return submoduleSlugs(root).map((slug) => {
    const dir = join(root, 'handsons', slug);
    const own = readJson(join(dir, 'handson.json'));
    const meta = { ...DEFAULTS, ...(FALLBACK[slug] ?? {}), ...(own ?? {}) };
    delete meta.$schema;
    meta.category = LEGACY_CATEGORIES[meta.category] ?? meta.category;
    const thumbFile = thumbnailFile(root, slug, dir, own);
    return {
      slug,
      ...meta,
      title: meta.title ?? slug,
      repo: `https://github.com/seekseep/${slug}`,
      hasMeta: Boolean(own),
      fetched: existsSync(join(dir, 'README.md')) || existsSync(join(dir, 'site')),
      hasSite: existsSync(join(dir, 'site/astro.config.mjs')),
      // サイトでの URL（hub が /thumbnails/<slug>.<拡張子> に出す）と元ファイル
      thumbnail: thumbFile ? `/thumbnails/${slug}${extname(thumbFile).toLowerCase()}` : null,
      thumbnailFile: thumbFile,
    };
  });
}

export const isPublic = (h) => h.visibility === 'public' && h.status === 'published';
