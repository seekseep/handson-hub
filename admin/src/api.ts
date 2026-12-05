// 管理アプリの Worker（worker/index.ts）の API を呼ぶ
import { useCallback, useEffect, useState } from 'react';

export type Visibility = 'public' | 'members' | 'unlisted';
export const VIS_LABEL: Record<Visibility, string> = { public: '公開', members: '限定メンバー', unlisted: '限定公開 URL' };

export interface Me { name: string; email: string; image: string | null; hubSite: string }
export interface Summary {
  users: number;
  newUsers: number;
  learners: number;
  activeLearners: number;
  notes: number;
  grants: number;
  activeLinks: number;
  handsons: { total: number; public: number; limited: number; draft: number };
}
export interface HandsonRow {
  slug: string;
  title: string;
  visibility: Visibility;
  status: 'draft' | 'published';
  pageCount: number;
  grantCount: number;
  activeLinkCount: number;
  learnerCount: number;
}
export interface Grant { email: string; grantedBy: string; createdAt: string; registered: boolean; name: string | null }
export interface Link {
  token: string;
  url: string;
  label: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  openCount: number;
  createdBy: string;
  createdAt: string;
  active: boolean;
}
export interface Learner { email: string; name: string; startedAt: string; lastAt: string; completedAt: string | null; viewed: number }
export interface HandsonDetail extends Omit<HandsonRow, 'grantCount' | 'activeLinkCount' | 'learnerCount'> {
  /** 学習者サイトでの教材の URL（下書き・限定も、管理者としてログインしていれば開ける） */
  siteUrl: string;
  grants: Grant[];
  links: Link[];
  learners: Learner[];
}
export interface UserRow { email: string; name: string; image: string | null; createdAt: string; learning: number; lastAt: string | null; grants: number }
export interface UserPage { page: number; pageSize: number; total: number; users: UserRow[] }

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: { error?: string },
  ) {
    super(body.error ?? `HTTP ${status}`);
  }
}

export async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: init?.method ?? 'GET',
    headers: init?.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    credentials: 'same-origin',
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body);
  return body as T;
}

/** GET して結果を持つ。reload() で読み直す */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [n, setN] = useState(0);
  const reload = useCallback(() => setN((x) => x + 1), []);
  useEffect(() => {
    if (!path) return;
    let alive = true;
    setLoading(true);
    api<T>(path)
      .then((d) => alive && (setData(d), setError(null)))
      .catch((e) => alive && setError(e))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [path, n]);
  return { data, error, loading, reload };
}

/** 2026-12-03T01:02:03Z・2026-12-03 01:02:03 → 2026/12/03（日本時間） */
export function day(s: string | null | undefined): string {
  if (!s) return '';
  const t = Date.parse(s.includes('T') ? s : `${s.replace(' ', 'T')}Z`);
  if (Number.isNaN(t)) return s.slice(0, 10);
  return new Date(t).toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' });
}
