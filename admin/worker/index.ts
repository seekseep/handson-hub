// 管理アプリ（admin.handsondo.dev）の Worker。画面は React（src/）、ここは /api/* だけを受け持つ。
// D1 は学習者サイトと同じ handsondo。ログインは学習者サイトの /login/ で行い、ここは cookie を読むだけ。
//   - GET    /api/me                               ログイン中の管理者（ログインしていなければ 401 とログインの URL）
//   - GET    /api/summary                          ダッシュボードの数字
//   - GET    /api/handsons                         ハンズオンの一覧（公開範囲・権限の人数・有効な URL の数・学習者数）
//   - GET    /api/handsons/:slug                   1 本の閲覧権限と限定公開 URL
//   - POST   /api/handsons/:slug/grants            閲覧権限を付ける { emails: "a@x, b@y" }
//   - DELETE /api/handsons/:slug/grants/:email     閲覧権限を外す
//   - POST   /api/handsons/:slug/links             限定公開 URL を発行する { label, days }（days が 0 なら無期限）
//   - POST   /api/links/:token/revoke              限定公開 URL を取り消す
//   - GET    /api/users?q=&page=                   登録しているユーザー
import { createAuth, currentUser, isAdmin, type User } from '@handsondo/auth';
import { catalog, type Entry } from './catalog';
import type { Env } from './env';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY = 24 * 60 * 60 * 1000;
const PAGE_SIZE = 50;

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

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const notFound = () => json({ error: 'not found' }, 404);

/** SQLite の datetime('now')（UTC・区切りが空白）と ISO 形式のどちらも Date にする */
const parseTime = (s: string) => Date.parse(s.includes('T') ? s : `${s.replace(' ', 'T')}Z`);
export const isActive = (l: ShareLink, now = Date.now()) => !l.revoked_at && (!l.expires_at || parseTime(l.expires_at) > now);

function newToken(): string {
  const b = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);

    const user = await currentUser(createAuth(env), req);
    if (!user) {
      return json({ error: 'login', loginUrl: `${env.HUB_SITE}/login/?next=${encodeURIComponent(`${env.ADMIN_SITE}/`)}` }, 401);
    }
    if (!isAdmin(env, user)) return json({ error: 'forbidden', email: user.email }, 403);

    // 別のサイトから API を呼ばせない（画面は同じオリジンから JSON で呼ぶ）
    if (req.method !== 'GET' && req.headers.get('Origin') !== url.origin) return json({ error: 'forbidden' }, 403);

    try {
      return (await route(req, env, url, user)) ?? notFound();
    } catch (e) {
      console.error(e);
      return json({ error: 'server error' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;

async function route(req: Request, env: Env, url: URL, admin: User): Promise<Response | null> {
  const parts = url.pathname.replace(/\/$/, '').split('/').slice(2).map(decodeURIComponent); // /api/<...>
  const m = req.method;

  if (m === 'GET' && parts[0] === 'me' && parts.length === 1) {
    return json({ name: admin.name, email: admin.email, image: admin.image ?? null, hubSite: env.HUB_SITE });
  }
  if (m === 'GET' && parts[0] === 'summary' && parts.length === 1) return summary(env);
  if (m === 'GET' && parts[0] === 'users' && parts.length === 1) return users(env, url);

  if (parts[0] === 'handsons') {
    if (m === 'GET' && parts.length === 1) return handsons(env);
    const entry = catalog[parts[1] ?? ''];
    if (!entry) return null;
    if (m === 'GET' && parts.length === 2) return handson(env, entry);
    if (m === 'POST' && parts[2] === 'grants' && parts.length === 3) {
      const body = await req.json<{ emails?: string }>().catch(() => ({}) as { emails?: string });
      const emails = [
        ...new Set(
          String(body.emails ?? '')
            .split(/[\s,;、]+/)
            .map((e) => e.trim().toLowerCase())
            .filter((e) => EMAIL.test(e)),
        ),
      ];
      if (!emails.length) return json({ error: 'メールアドレスが見つかりません' }, 400);
      await env.DB.batch(
        emails.map((e) => env.DB.prepare('INSERT OR IGNORE INTO grants (email, slug, granted_by) VALUES (?, ?, ?)').bind(e, entry.slug, admin.email)),
      );
      return json({ added: emails });
    }
    if (m === 'DELETE' && parts[2] === 'grants' && parts.length === 4) {
      await env.DB.prepare('DELETE FROM grants WHERE email = ? AND slug = ?').bind(parts[3].toLowerCase(), entry.slug).run();
      return json({ ok: true });
    }
    if (m === 'POST' && parts[2] === 'links' && parts.length === 3) {
      const body = await req.json<{ label?: string; days?: number }>().catch(() => ({}) as { label?: string; days?: number });
      const days = Number(body.days ?? 30);
      const token = newToken();
      const expires = days > 0 ? new Date(Date.now() + days * DAY).toISOString() : null;
      await env.DB.prepare('INSERT INTO share_links (token, slug, label, expires_at, created_by) VALUES (?, ?, ?, ?, ?)')
        .bind(token, entry.slug, String(body.label ?? '').slice(0, 100) || null, expires, admin.email)
        .run();
      return json({ token, url: `${env.HUB_SITE}/s/${token}` });
    }
    return null;
  }

  if (m === 'POST' && parts[0] === 'links' && parts[2] === 'revoke' && parts.length === 3) {
    await env.DB.prepare("UPDATE share_links SET revoked_at = datetime('now') WHERE token = ? AND revoked_at IS NULL").bind(parts[1]).run();
    return json({ ok: true });
  }
  return null;
}

async function summary(env: Env) {
  const one = (sql: string) => env.DB.prepare(sql).first<{ n: number }>().then((r) => r?.n ?? 0);
  const [users, newUsers, learners, activeLearners, notes, grants] = await Promise.all([
    one('SELECT COUNT(*) AS n FROM "user"'),
    // Better Auth は日時を ISO 形式で入れる
    one(`SELECT COUNT(*) AS n FROM "user" WHERE createdAt >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days')`),
    one('SELECT COUNT(DISTINCT user_id) AS n FROM enrollments'),
    one(`SELECT COUNT(DISTINCT user_id) AS n FROM enrollments WHERE last_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days')`),
    one('SELECT COUNT(*) AS n FROM notes'),
    one('SELECT COUNT(*) AS n FROM grants'),
  ]);
  const links = await env.DB.prepare('SELECT * FROM share_links').all<ShareLink>();
  const entries = Object.values(catalog);
  return json({
    users,
    newUsers,
    learners,
    activeLearners,
    notes,
    grants,
    activeLinks: links.results.filter((l) => isActive(l)).length,
    handsons: {
      total: entries.length,
      public: entries.filter((e) => e.visibility === 'public').length,
      limited: entries.filter((e) => e.visibility !== 'public').length,
      draft: entries.filter((e) => e.status === 'draft').length,
    },
  });
}

const entryInfo = (e: Entry) => ({ slug: e.slug, title: e.title, visibility: e.visibility, status: e.status, pageCount: Object.keys(e.pages).length });

async function handsons(env: Env) {
  const [grants, links, learners] = await Promise.all([
    env.DB.prepare('SELECT slug, COUNT(*) AS n FROM grants GROUP BY slug').all<{ slug: string; n: number }>(),
    env.DB.prepare('SELECT * FROM share_links').all<ShareLink>(),
    env.DB.prepare('SELECT slug, COUNT(*) AS n FROM enrollments GROUP BY slug').all<{ slug: string; n: number }>(),
  ]);
  const count = (rows: { slug: string; n: number }[], slug: string) => rows.find((r) => r.slug === slug)?.n ?? 0;
  return json(
    Object.values(catalog).map((e) => ({
      ...entryInfo(e),
      grantCount: count(grants.results, e.slug),
      activeLinkCount: links.results.filter((l) => l.slug === e.slug && isActive(l)).length,
      learnerCount: count(learners.results, e.slug),
    })),
  );
}

async function handson(env: Env, e: Entry) {
  const [grants, links, learners] = await Promise.all([
    env.DB.prepare(
      'SELECT g.email, g.granted_by, g.created_at, u.name AS user_name FROM grants g LEFT JOIN "user" u ON lower(u.email) = g.email WHERE g.slug = ? ORDER BY g.created_at DESC',
    )
      .bind(e.slug)
      .all<{ email: string; granted_by: string; created_at: string; user_name: string | null }>(),
    env.DB.prepare('SELECT * FROM share_links WHERE slug = ? ORDER BY created_at DESC').bind(e.slug).all<ShareLink>(),
    env.DB.prepare(
      'SELECT u.email, u.name, en.started_at, en.last_at, en.completed_at, (SELECT COUNT(*) FROM page_views pv WHERE pv.user_id = en.user_id AND pv.slug = en.slug) AS viewed FROM enrollments en JOIN "user" u ON u.id = en.user_id WHERE en.slug = ? ORDER BY en.last_at DESC LIMIT 100',
    )
      .bind(e.slug)
      .all<{ email: string; name: string; started_at: string; last_at: string; completed_at: string | null; viewed: number }>(),
  ]);
  return json({
    ...entryInfo(e),
    grants: grants.results.map((g) => ({ email: g.email, grantedBy: g.granted_by, createdAt: g.created_at, registered: g.user_name !== null, name: g.user_name })),
    links: links.results.map((l) => ({
      token: l.token,
      url: `${env.HUB_SITE}/s/${l.token}`,
      label: l.label,
      expiresAt: l.expires_at,
      revokedAt: l.revoked_at,
      openCount: l.open_count,
      createdBy: l.created_by,
      createdAt: l.created_at,
      active: isActive(l),
    })),
    learners: learners.results.map((l) => ({
      email: l.email,
      name: l.name,
      startedAt: l.started_at,
      lastAt: l.last_at,
      completedAt: l.completed_at,
      viewed: l.viewed,
    })),
  });
}

async function users(env: Env, url: URL) {
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const where = q ? "WHERE lower(u.email) LIKE ?1 ESCAPE '\\' OR lower(u.name) LIKE ?1 ESCAPE '\\'" : '';
  const like = `%${q.replace(/[%_]/g, (c) => `\\${c}`)}%`;
  const bindIf = (s: D1PreparedStatement) => (q ? s.bind(like) : s);
  const [rows, total] = await Promise.all([
    bindIf(
      env.DB.prepare(
        `SELECT u.id, u.email, u.name, u.image, u.createdAt,
          (SELECT COUNT(*) FROM enrollments en WHERE en.user_id = u.id) AS learning,
          (SELECT MAX(last_at) FROM enrollments en WHERE en.user_id = u.id) AS last_at,
          (SELECT COUNT(*) FROM grants g WHERE g.email = lower(u.email)) AS grants
        FROM "user" u ${where} ORDER BY u.createdAt DESC LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
      ),
    ).all<{ id: string; email: string; name: string; image: string | null; createdAt: string; learning: number; last_at: string | null; grants: number }>(),
    bindIf(env.DB.prepare(`SELECT COUNT(*) AS n FROM "user" u ${where}`)).first<{ n: number }>(),
  ]);
  return json({
    page,
    pageSize: PAGE_SIZE,
    total: total?.n ?? 0,
    users: rows.results.map((u) => ({
      email: u.email,
      name: u.name,
      image: u.image,
      createdAt: String(u.createdAt),
      learning: u.learning,
      lastAt: u.last_at,
      grants: u.grants,
    })),
  });
}
