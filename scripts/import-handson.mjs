#!/usr/bin/env node
/**
 * 元のハンズオンのリポジトリ（handson-builder 形式）を handsons/<name>/ にコピーして取り込む。
 * 取り込みは 1 回きり。元のリポジトリへの追従はしない（以後はこのリポジトリで直す）。
 *
 *   node scripts/import-handson.mjs <元リポジトリのローカルパス> [<もう 1 つ> ...]
 *
 * やること:
 *   1. .git / .github / node_modules / 生成物を除いてコピーする
 *   2. site/astro.config.mjs を、まとめサイト用に書き換える（site・head・Footer）
 *   3. site/package.json の name を handson-<name> にする（pnpm workspace で区別するため）
 *   4. src/data/handsons.json に、タイトル・説明・取り込み元のコミットを追記する
 */
import { cpSync, existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { basename, join, relative, resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'hub/src/data/handsons.json');

// コピーしないもの（リポジトリ直下からの相対パスの先頭、または名前）
const SKIP_NAMES = new Set(['.git', '.github', '.gitmodules', 'node_modules', '.astro', 'dist', '.DS_Store', '.wrangler']);
const SKIP_PATHS = ['site/src/content/docs', 'site/public/downloads', 'site/public/preview'];

function shouldCopy(src, repoRoot) {
  const rel = relative(repoRoot, src);
  if (rel === '') return true;
  if (SKIP_NAMES.has(basename(src))) return false;
  if (SKIP_PATHS.some((p) => rel === p || rel.startsWith(p + '/'))) return false;
  // sync-lectures が sections/**/images から作る public/<NN-name>/ も生成物
  if (/^site\/public\/\d\d-[^/]+$/.test(rel)) return false;
  return true;
}

function patchConfig(file, name) {
  let src = readFileSync(file, 'utf8');
  const before = src;
  const imp = "import { HUB_SITE, hubHead, hubComponents } from '@handson-hub/shared';\n";
  src = src.replace(/(import starlight from '@astrojs\/starlight';\n)/, `$1${imp}`);
  src = src.replace(/site: '[^']*',/, 'site: HUB_SITE,');
  // head: [ の先頭にまとめサイト共通のタグ（AdSense・OGP など）を足す
  src = src.replace(/head: \[/, `head: [\n        ...hubHead(${JSON.stringify(name)}),`);
  // Footer をまとめサイト用（広告枠 + 一覧への導線）に差し替える。components が既にあればそこへ足す
  if (/components: \{/.test(src)) {
    src = src.replace(/components: \{/, 'components: {\n        ...hubComponents,');
  } else {
    src = src.replace(/(starlight\(\{\n)/, '$1      components: { ...hubComponents },\n');
  }
  const checks = [imp.trim(), 'site: HUB_SITE', '...hubHead(', '...hubComponents'];
  const missing = checks.filter((c) => !src.includes(c));
  if (missing.length) throw new Error(`${file}: 書き換えられなかった箇所 ${missing.join(', ')}`);
  if (src !== before) writeFileSync(file, src);
  // タイトルと説明を拾う（一覧ページ用）
  const title = src.match(/starlight\(\{[\s\S]*?title:\s*'([^']+)'/)?.[1];
  const description = src.match(/description:\s*'([^']+)'/)?.[1];
  return { title, description };
}

const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : [];

for (const arg of process.argv.slice(2)) {
  const repoRoot = resolve(arg);
  const name = basename(repoRoot);
  const dest = join(ROOT, 'handsons', name);
  if (!existsSync(join(repoRoot, 'site/astro.config.mjs'))) {
    console.warn(`[import] ${name}: site/astro.config.mjs が無いのでとばす（handson-builder 形式ではない）`);
    continue;
  }
  let commit = null;
  try {
    commit = execFileSync('git', ['-C', repoRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {}
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  cpSync(repoRoot, dest, { recursive: true, filter: (src) => shouldCopy(src, repoRoot) });

  const { title, description } = patchConfig(join(dest, 'site/astro.config.mjs'), name);
  const pkgFile = join(dest, 'site/package.json');
  const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
  pkg.name = `handson-${name}`;
  pkg.dependencies = { ...pkg.dependencies, '@handson-hub/shared': 'workspace:*' };
  delete pkg.packageManager; // ルートの packageManager に揃える
  writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
  // ルートの pnpm workspace に入るので、個別の lockfile と workspace 設定は要らない
  rmSync(join(dest, 'site/pnpm-lock.yaml'), { force: true });
  rmSync(join(dest, 'site/pnpm-workspace.yaml'), { force: true });

  const prev = data.find((d) => d.slug === name) ?? {};
  const entry = {
    // 手で足した項目（category・tags・order など）は残す
    ...prev,
    slug: name,
    title: prev.title ?? title,
    description: prev.description ?? description,
    // 公開日。ここから AD_DELAY_DAYS（7 日）たつと広告が出る。取り込んだ日を仮に入れるので、必要なら手で直す
    publishedAt: prev.publishedAt ?? new Date().toISOString().slice(0, 10),
    source: `https://github.com/seekseep/${name}`,
    importedCommit: commit,
    importedAt: new Date().toISOString().slice(0, 10),
  };
  const i = data.findIndex((d) => d.slug === name);
  if (i >= 0) data[i] = entry;
  else data.push(entry);
  console.log(`[import] ${name} -> handsons/${name} (${commit?.slice(0, 7) ?? 'no git'})`);
}

mkdirSync(dirname(DATA), { recursive: true });
writeFileSync(DATA, JSON.stringify(data, null, 2) + '\n');
