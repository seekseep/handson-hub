#!/usr/bin/env node
/**
 * catalog/fallback.json の値を、各サブモジュール（handsons/<slug>/）の handson.json に書き出す。
 * 書き出したあと、各リポジトリでコミットして push すると、そのリポジトリが情報の正本になる。
 * 全部のリポジトリに置き終わったら catalog/fallback.json は消してよい。
 *
 *   node scripts/write-handson-json.mjs            # handson.json がまだ無いもの全部
 *   node scripts/write-handson-json.mjs <slug> ... # 指定したものだけ
 *
 * そのあと（例）:
 *   git -C handsons/<slug> switch main && git -C handsons/<slug> add handson.json \
 *     && git -C handsons/<slug> commit -m "まとめサイト用の handson.json を足す" && git -C handsons/<slug> push
 *   git add handsons && git commit -m "サブモジュールを更新"
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, submoduleSlugs } from '../packages/shared/catalog.mjs';

const fallback = JSON.parse(readFileSync(join(ROOT, 'catalog/fallback.json'), 'utf8'));
const only = process.argv.slice(2);
for (const slug of submoduleSlugs()) {
  if (only.length && !only.includes(slug)) continue;
  const file = join(ROOT, 'handsons', slug, 'handson.json');
  if (existsSync(file) && !only.length) continue;
  if (!fallback[slug]) { console.log(`[write] ${slug}: fallback に無いのでとばす`); continue; }
  writeFileSync(file, JSON.stringify(fallback[slug], null, 2) + '\n');
  console.log(`[write] handsons/${slug}/handson.json`);
}
