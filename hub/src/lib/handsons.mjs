// 一覧に出すハンズオンの情報。各リポジトリの handson.json（@handsondo/shared/catalog）に、
// 各ハンズオンの astro.config.mjs のサイドバーから章の一覧を足して返す。
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadCatalog, isPublic } from '@handsondo/shared/catalog';

// ビルドは hub/ で走るので、リポジトリのルートはその 1 つ上
const ROOT = join(process.cwd(), '..');

export const CATEGORIES = {
  ai: { label: 'AI 活用', color: '#7c3aed' },
  web: { label: 'Web アプリ', color: '#2563eb' },
  backend: { label: 'バックエンド・設計', color: '#0891b2' },
  security: { label: 'セキュリティ・認証', color: '#dc2626' },
  infra: { label: 'インフラ・公開', color: '#ea580c' },
  game: { label: 'ゲーム開発', color: '#16a34a' },
  office: { label: '業務効率化', color: '#0d9488' },
};

function countLectures(dir) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) n += countLectures(p);
    else if (name === 'LECTURE.md') n += 1;
  }
  return n;
}

function chapters(slug) {
  const file = join(ROOT, 'handsons', slug, 'site/astro.config.mjs');
  if (!existsSync(file)) return [];
  const src = readFileSync(file, 'utf8');
  const out = [];
  const re = /label:\s*'([^']+)',\s*items:\s*\[\s*\{\s*autogenerate:\s*\{\s*directory:\s*'([^']+)'/g;
  for (const m of src.matchAll(re)) {
    out.push({ label: m[1].replace(/^\d+\.\s*/, ''), href: `/${slug}/${m[2]}/` });
  }
  return out;
}

// 一覧に出すのは公開のハンズオンで、サイトがある（サブモジュールに site/ がある）ものだけ
export const handsons = loadCatalog(ROOT)
  .filter((h) => isPublic(h) && h.hasSite)
  .map((h) => ({
  ...h,
  href: `/${h.slug}/`,
  categoryInfo: CATEGORIES[h.category] ?? { label: 'その他', color: '#6b7280' },
  // 公開から 30 日以内は「新着」
  isNew: Boolean(h.publishedAt) && Date.now() - Date.parse(h.publishedAt) < 30 * 24 * 60 * 60 * 1000,
  chapters: chapters(h.slug),
  lectures: countLectures(join(ROOT, 'handsons', h.slug, 'sections')),
}));
