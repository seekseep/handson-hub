#!/usr/bin/env node
/**
 * Worker に同梱するハンズオンの公開範囲（worker/generated/catalog.json）を書き出す。
 * 各リポジトリの handson.json が正本。dist/ には出さない（限定のハンズオンの名前を外に出さないため）。
 * scripts/build.mjs の最後に呼ぶ。Worker だけ手元で動かすときは node scripts/worker-catalog.mjs。
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog } from '../packages/shared/catalog.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function writeWorkerCatalog() {
  const out = {};
  for (const h of loadCatalog(ROOT)) {
    // handson.json が無いもの（取ってきていない・未設定）は載せない。Worker は dist/ をそのまま返すが、
    // そもそもビルドしていないので dist/ に無い
    if (!h.hasMeta) continue;
    out[h.slug] = { slug: h.slug, title: h.title, visibility: h.visibility, status: h.status };
  }
  const file = join(ROOT, 'worker/generated/catalog.json');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
  return Object.keys(out).length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`[worker-catalog] ${writeWorkerCatalog()} 本を worker/generated/catalog.json に書いた`);
}
