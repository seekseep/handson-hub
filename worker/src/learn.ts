// 学習の記録（見たページ・進み具合・続きから・メモ）とマイページ。ログインしている人だけ。
// ページ側は hub/public/_hub/learn.js が、ページを開くたびに POST /api/progress を 1 回呼ぶ。
import { catalog, type Entry } from './catalog';
import type { User } from './auth';
import type { Env } from './env';
import { esc, page } from './html';

const MAX_NOTE = 10_000;
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

/** /<slug>/... のパスを確かめて、ハンズオンとそろえたパス（末尾 /）を返す */
function pageOf(raw: unknown): { entry: Entry; path: string } | null {
  if (typeof raw !== 'string' || raw.length > 300 || !raw.startsWith('/')) return null;
  let path = raw.split(/[?#]/)[0].replace(/\/index\.html$/, '/');
  if (!path.endsWith('/')) path += '/';
  const entry = catalog[path.split('/')[1]];
  if (!entry) return null;
  // ページの一覧があれば、その中のページだけ記録する
  if (Object.keys(entry.pages ?? {}).length && !(path in entry.pages)) return null;
  return { entry, path };
}

async function progressOf(env: Env, user: User, entry: Entry) {
  const [views, enr] = await Promise.all([
    env.DB.prepare('SELECT path FROM page_views WHERE user_id = ? AND slug = ?').bind(user.id, entry.slug).all<{ path: string }>(),
    env.DB.prepare('SELECT last_path, completed_at FROM enrollments WHERE user_id = ? AND slug = ?')
      .bind(user.id, entry.slug)
      .first<{ last_path: string; completed_at: string | null }>(),
  ]);
  const total = Object.keys(entry.pages ?? {}).length;
  const viewed = views.results.map((r) => r.path).filter((p) => !total || p in entry.pages);
  return { viewed, total, lastPath: enr?.last_path ?? null, completedAt: enr?.completed_at ?? null };
}

/**
 * POST /api/progress {path, resume?}  ページを開いた → 見たと記録し、そのハンズオンの進み具合とこのページのメモを返す
 * PUT  /api/notes    {path, body}     メモを保存（空なら消す）
 */
export async function handleLearnApi(req: Request, env: Env, url: URL, user: User | null): Promise<Response> {
  if (!user) return json({ error: 'login' }, 401);
  if (req.method !== 'GET' && req.headers.get('Origin') !== url.origin) return json({ error: 'origin' }, 403);

  if (url.pathname === '/api/progress' && req.method === 'POST') {
    const body = (await req.json().catch(() => ({}))) as { path?: string };
    const p = pageOf(body.path);
    if (!p) return json({ error: 'path' }, 400);
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO page_views (user_id, path, slug, first_at, last_at) VALUES (?1, ?2, ?3, ?4, ?4)
         ON CONFLICT (user_id, path) DO UPDATE SET last_at = ?4`,
      ).bind(user.id, p.path, p.entry.slug, now),
      env.DB.prepare(
        // ハンズオンのトップを開いただけでは「続きから」の行き先を変えない
        `INSERT INTO enrollments (user_id, slug, started_at, last_path, last_at) VALUES (?1, ?2, ?3, ?4, ?3)
         ON CONFLICT (user_id, slug) DO UPDATE SET last_path = CASE WHEN ?5 THEN last_path ELSE ?4 END, last_at = ?3`,
      ).bind(user.id, p.entry.slug, now, p.path, p.path === `/${p.entry.slug}/` ? 1 : 0),
    ]);
    const progress = await progressOf(env, user, p.entry);
    // 全ページを見たら完了にする（自分で「完了」にするボタンは作らない）
    if (progress.total && progress.viewed.length >= progress.total && !progress.completedAt) {
      await env.DB.prepare('UPDATE enrollments SET completed_at = ? WHERE user_id = ? AND slug = ?').bind(now, user.id, p.entry.slug).run();
      progress.completedAt = now;
    }
    const note = await env.DB.prepare('SELECT body, updated_at FROM notes WHERE user_id = ? AND path = ?')
      .bind(user.id, p.path)
      .first<{ body: string; updated_at: string }>();
    return json({ user: { name: user.name }, ...progress, note: note ?? null });
  }

  if (url.pathname === '/api/notes' && req.method === 'PUT') {
    const body = (await req.json().catch(() => ({}))) as { path?: string; body?: string };
    const p = pageOf(body.path);
    if (!p || typeof body.body !== 'string') return json({ error: 'bad request' }, 400);
    const text = body.body.slice(0, MAX_NOTE);
    const now = new Date().toISOString();
    if (text.trim()) {
      await env.DB.prepare(
        `INSERT INTO notes (user_id, path, slug, body, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)
         ON CONFLICT (user_id, path) DO UPDATE SET body = ?4, updated_at = ?5`,
      )
        .bind(user.id, p.path, p.entry.slug, text, now)
        .run();
    } else {
      await env.DB.prepare('DELETE FROM notes WHERE user_id = ? AND path = ?').bind(user.id, p.path).run();
    }
    return json({ ok: true, updated_at: now });
  }

  return json({ error: 'not found' }, 404);
}

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

/** /me/ マイページ: 学習中のハンズオン（最近見た順・進み具合・続きから）と、書いたメモの一覧 */
export async function myPage(env: Env, user: User, admin: boolean): Promise<Response> {
  const [enr, notes] = await Promise.all([
    env.DB.prepare('SELECT slug, started_at, last_path, last_at, completed_at FROM enrollments WHERE user_id = ? ORDER BY last_at DESC')
      .bind(user.id)
      .all<{ slug: string; started_at: string; last_path: string; last_at: string; completed_at: string | null }>(),
    env.DB.prepare('SELECT path, slug, body, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC')
      .bind(user.id)
      .all<{ path: string; slug: string; body: string; updated_at: string }>(),
  ]);
  const counts = await env.DB.prepare('SELECT slug, path FROM page_views WHERE user_id = ?').bind(user.id).all<{ slug: string; path: string }>();

  const cards = enr.results
    .filter((e) => catalog[e.slug])
    .map((e) => {
      const entry = catalog[e.slug];
      const total = Object.keys(entry.pages ?? {}).length;
      const seen = counts.results.filter((c) => c.slug === e.slug && (!total || c.path in entry.pages)).length;
      const pct = total ? Math.round((seen / total) * 100) : null;
      const lastTitle = entry.pages?.[e.last_path] ?? e.last_path;
      return `<div class="card">
        <div class="row" style="justify-content:space-between"><h2><a href="/${esc(e.slug)}/">${esc(entry.title)}</a></h2>
        ${e.completed_at ? `<span class="tag">完了 ${day(e.completed_at)}</span>` : ''}</div>
        ${pct !== null ? `<div class="bar"><span style="width:${pct}%"></span></div><p class="muted">${seen} / ${total} ページ（${pct}%）</p>` : ''}
        <p class="muted">始めた日 ${day(e.started_at)} · 最後に見た日 ${day(e.last_at)}</p>
        <a class="btn primary" href="${esc(e.last_path)}">続きから: ${esc(lastTitle)}</a>
      </div>`;
    })
    .join('');

  const noteList = notes.results
    .map((n) => {
      const entry = catalog[n.slug];
      const title = entry?.pages?.[n.path] ?? n.path;
      return `<div class="card"><p class="muted">${esc(entry?.title ?? n.slug)} · ${day(n.updated_at)}</p>
        <h3 style="margin:.2rem 0"><a href="${esc(n.path)}#hub-note">${esc(title)}</a></h3>
        <p style="white-space:pre-wrap;margin:0">${esc(n.body.length > 300 ? n.body.slice(0, 300) + '…' : n.body)}</p></div>`;
    })
    .join('');

  return page(
    'マイページ',
    `<style>.bar{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:.5rem 0 0}.bar span{display:block;height:100%;background:var(--accent)}h3{font-size:1rem}</style>
    <div class="row" style="justify-content:space-between"><h1>マイページ</h1>
    <div class="row"><span class="muted">${esc(user.name)}（${esc(user.email)}）</span>${admin ? `<a class="btn small" href="${esc(env.ADMIN_SITE)}">管理画面</a>` : ''}
    <form method="post" action="/logout"><input type="hidden" name="next" value="/"><button class="btn small">ログアウト</button></form></div></div>
    <h2 style="margin:1.5rem 0 .75rem">学習中のハンズオン</h2>
    ${cards || '<p class="muted">まだありません。ハンズオンのページを開くと、ここに出ます。</p>'}
    <h2 style="margin:2rem 0 .75rem">メモ（${notes.results.length}）</h2>
    ${noteList || '<p class="muted">まだありません。各ページの下のメモ欄に書くと、ここに出ます。</p>'}`,
  );
}
