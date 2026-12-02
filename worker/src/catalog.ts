// ハンズオンの公開範囲。ビルドのとき scripts/build.mjs が各リポジトリの handson.json から
// generated/catalog.json を書き出し、デプロイで Worker に同梱する（dist/ には出さない）。
import data from '../generated/catalog.json';

export type Visibility = 'public' | 'members' | 'unlisted';
export interface Entry {
  slug: string;
  title: string;
  visibility: Visibility;
  status: 'draft' | 'published';
  /** ページのパス（/<slug>/.../）→ タイトル。ビルドした dist/ から */
  pages: Record<string, string>;
}

export const catalog = data as Record<string, Entry>;

/** /<slug>/... の slug。カタログに無ければ null（トップページなど） */
export function entryOf(pathname: string): Entry | null {
  const slug = pathname.split('/')[1];
  return (slug && catalog[slug]) || null;
}

export const isPublic = (e: Entry) => e.visibility === 'public' && e.status === 'published';
