// 一覧に出すハンズオンのサムネイルを /thumbnails/<slug>.<拡張子> に出す。
// 元ファイルは各リポジトリの handson.json の thumbnail か、このリポジトリの thumbnails/<slug>.jpg
// （どちらを使うかは @handson-hub/shared/catalog）。
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFileSync } from 'node:fs';
import { handsons } from '../../lib/handsons.mjs';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export const getStaticPaths = (() =>
  handsons
    .filter((h) => h.thumbnail)
    .map((h) => ({ params: { file: h.thumbnail.split('/').pop() }, props: { path: h.thumbnailFile } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params, props }) => {
  const ext = String(params.file).split('.').pop() ?? '';
  return new Response(readFileSync(props.path as string), { headers: { 'Content-Type': TYPES[ext] ?? 'application/octet-stream' } });
};
