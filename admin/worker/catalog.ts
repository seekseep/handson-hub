// ハンズオンの一覧と公開範囲。学習者サイトの Worker と同じ worker/generated/catalog.json を使う
// （scripts/worker-catalog.mjs が各リポジトリの handson.json から書き出す。admin の dev・build の前に走る）。
import data from '../../worker/generated/catalog.json';

export type Visibility = 'public' | 'members' | 'unlisted';
export interface Entry {
  slug: string;
  title: string;
  visibility: Visibility;
  status: 'draft' | 'published';
  pages: Record<string, string>;
}

export const catalog = data as Record<string, Entry>;
