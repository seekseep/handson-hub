// 限定公開 URL（/s/<token>）。開くと、そのハンズオンの cookie を置いて /<slug>/ へ移る。
import type { Env } from './env';

export const DEFAULT_DAYS = 30; // 期限の既定（発行するときに変えられる）
const DAY = 24 * 60 * 60 * 1000;

export interface ShareLink {
  token: string;
  slug: string;
  label: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  open_count: number;
  created_by: string;
  created_at: string;
}

export const cookieName = (slug: string) => `hh_share_${slug}`;

export function newToken(): string {
  const b = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function isActive(link: ShareLink | null, now = Date.now()): link is ShareLink {
  if (!link || link.revoked_at) return false;
  return !link.expires_at || Date.parse(link.expires_at) > now;
}

export async function findLink(env: Env, token: string): Promise<ShareLink | null> {
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(token)) return null;
  return env.DB.prepare('SELECT * FROM share_links WHERE token = ?').bind(token).first<ShareLink>();
}

/** リクエストの cookie に、そのハンズオンの有効な限定公開 URL があるか */
export async function hasShareCookie(env: Env, req: Request, slug: string): Promise<boolean> {
  const token = readCookie(req, cookieName(slug));
  if (!token) return false;
  const link = await findLink(env, token);
  return isActive(link) && link.slug === slug;
}

export async function openLink(env: Env, req: Request, token: string): Promise<Response | null> {
  const link = await findLink(env, token);
  if (!isActive(link)) return null;
  await env.DB.prepare('UPDATE share_links SET open_count = open_count + 1 WHERE token = ?').bind(token).run();
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  const maxAge = link.expires_at
    ? Math.max(60, Math.floor((Date.parse(link.expires_at) - Date.now()) / 1000))
    : 365 * 24 * 60 * 60;
  return new Response(null, {
    status: 302,
    headers: {
      Location: `/${link.slug}/`,
      'Set-Cookie': `${cookieName(link.slug)}=${token}; Path=/${link.slug}/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

export async function createLink(env: Env, slug: string, label: string, days: number | null, by: string) {
  const token = newToken();
  const expires = days ? new Date(Date.now() + days * DAY).toISOString() : null;
  await env.DB.prepare('INSERT INTO share_links (token, slug, label, expires_at, created_by) VALUES (?, ?, ?, ?, ?)')
    .bind(token, slug, label || null, expires, by)
    .run();
  return token;
}

export function readCookie(req: Request, name: string): string | null {
  const header = req.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}
