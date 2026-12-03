// 公開範囲の判定。限定のハンズオンは、見られる人にだけ静的なページを返す（HTML ごと外に出さない）。
import type { Entry } from './catalog';
import type { User } from './auth';
import type { Env } from './env';

export type Decision =
  | { kind: 'allow' }
  | { kind: 'login' } // ログインしていない → ログインへ
  | { kind: 'forbidden' } // ログインしているが権限がない
  | { kind: 'hidden' }; // 下書き。管理者以外には無いことにする（404）

export interface Facts {
  admin: boolean;
  user: User | null;
  /** そのハンズオンの有効な限定公開 URL の cookie を持っている */
  shared: boolean;
  /** user のメールに閲覧権限が付いている */
  granted: boolean;
}

export function decide(entry: Entry, f: Facts): Decision {
  if (f.admin) return { kind: 'allow' };
  if (entry.status !== 'published') return { kind: 'hidden' };
  if (entry.visibility === 'public') return { kind: 'allow' };
  if (f.shared) return { kind: 'allow' };
  if (f.user && f.granted) return { kind: 'allow' };
  return f.user ? { kind: 'forbidden' } : { kind: 'login' };
}

export async function hasGrant(env: Env, user: User | null, slug: string): Promise<boolean> {
  // メールは Google で確かめられたものだけ信じる
  if (!user?.emailVerified) return false;
  const row = await env.DB.prepare('SELECT 1 FROM grants WHERE email = ? AND slug = ?')
    .bind(user.email.toLowerCase(), slug)
    .first();
  return Boolean(row);
}
