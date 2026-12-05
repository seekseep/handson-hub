// 一覧に出すハンズオンの情報。各リポジトリの handson.json（@handsondo/shared/catalog）に、
// 各ハンズオンの astro.config.mjs のサイドバーから章の一覧を足して返す。
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadCatalog, isPublic } from '@handsondo/shared/catalog';

// ビルドは hub/ で走るので、リポジトリのルートはその 1 つ上
const ROOT = join(process.cwd(), '..');

export const CATEGORIES = {
  ai: { label: 'AI 活用', color: '#7c3aed' },
  dev: { label: 'システム開発', color: '#2563eb' },
  game: { label: 'ゲーム開発', color: '#16a34a' },
  office: { label: '業務効率化', color: '#0d9488' },
};

// 難易度（handson.json の level）。呼び名はここだけで決める。schema.org の educationalLevel にも使う
export const LEVELS = {
  1: { label: '入門', en: 'Beginner' },
  2: { label: '初級', en: 'Elementary' },
  3: { label: '中級', en: 'Intermediate' },
};

function lectureFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...lectureFiles(p));
    else if (name === 'LECTURE.md') out.push(p);
  }
  return out;
}

// 想定の所要時間（分）。handson.json の duration（分）があればそれを使い、無ければ LECTURE.md から見積もる。
// 見積もり = 文章を読む時間（500 字/分）＋ コードを打つ・読む時間（300 字/分）
//          ＋ コードブロックごとに 1 分（実行して確かめる）＋ レクチャーごとに 2 分（準備・切り替え）
function estimateMinutes(files) {
  let text = 0, code = 0, blocks = 0;
  for (const f of files) {
    const src = readFileSync(f, 'utf8').replace(/^---[\s\S]*?---/, '');
    const fences = src.match(/```[\s\S]*?```/g) ?? [];
    blocks += fences.length;
    code += fences.reduce((n, c) => n + c.length, 0);
    text += src.replace(/```[\s\S]*?```/g, '').length;
  }
  return Math.round(text / 500 + code / 300 + blocks + files.length * 2);
}

// 「約 40 分」「約 3.5 時間」。1 時間未満は 10 分刻み、それ以上は 30 分刻み。
export function formatDuration(min) {
  if (!min) return null;
  if (min < 55) return `約 ${Math.max(10, Math.round(min / 10) * 10)} 分`;
  const h = Math.round(min / 30) / 2;
  return `約 ${h} 時間`;
}

// 章のページそのものは無い（Starlight は節のページだけ作る）ので、章のリンクは章の最初の節に向ける。
// 節は sections/<章>/ の下のフォルダ（NN-名前）で、autogenerate と同じく名前順に並ぶ。
function firstLecture(slug, dir) {
  const base = join(ROOT, 'handsons', slug, 'sections', dir);
  if (!existsSync(base)) return null;
  const names = readdirSync(base).sort();
  const sub = names.find((n) => statSync(join(base, n)).isDirectory());
  if (sub) return sub;
  const md = names.find((n) => /\.mdx?$/.test(n) && n !== 'README.md');
  return md ? md.replace(/\.mdx?$/, '') : null;
}

function chapters(slug) {
  const file = join(ROOT, 'handsons', slug, 'site/astro.config.mjs');
  if (!existsSync(file)) return [];
  const src = readFileSync(file, 'utf8');
  const out = [];
  const re = /label:\s*'([^']+)',\s*items:\s*\[\s*\{\s*autogenerate:\s*\{\s*directory:\s*'([^']+)'/g;
  for (const m of src.matchAll(re)) {
    const first = firstLecture(slug, m[2]);
    // 最初の節が見つからない章は、ハンズオンのトップに向ける（404 にしない）
    out.push({ label: m[1].replace(/^\d+\.\s*/, ''), href: first ? `/${slug}/${m[2]}/${first}/` : `/${slug}/` });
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
  levelInfo: h.level ? LEVELS[h.level] : null,
  // 公開から 30 日以内は「新着」
  isNew: Boolean(h.publishedAt) && Date.now() - Date.parse(h.publishedAt) < 30 * 24 * 60 * 60 * 1000,
  chapters: chapters(h.slug),
  ...(() => {
    const files = lectureFiles(join(ROOT, 'handsons', h.slug, 'sections'));
    const minutes = h.duration ?? (files.length ? estimateMinutes(files) : null);
    return { lectures: files.length, minutes, durationLabel: formatDuration(minutes) };
  })(),
}));
