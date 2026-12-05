// 学習の記録（見たページ・進み具合・続きから・メモ）とマイページ。ログインしている人だけ。
// ページ側は hub/public/_hub/learn.js が、ページを開くたびに POST /api/progress を 1 回呼ぶ。
import { catalog, isPublic, type Entry } from './catalog';
import type { User } from './auth';
import type { Env } from './env';
import { esc, mascot, page } from './html';
import { deleteSection } from './account';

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
    let justCompleted = false; // このページを開いて初めて全ページを見た（learn.js が 1 回だけお知らせを出す）
    // 全ページを見たら完了にする（自分で「完了」にするボタンは作らない）
    if (progress.total && progress.viewed.length >= progress.total && !progress.completedAt) {
      await env.DB.prepare('UPDATE enrollments SET completed_at = ? WHERE user_id = ? AND slug = ?').bind(now, user.id, p.entry.slug).run();
      progress.completedAt = now;
      justCompleted = true;
    }
    const note = await env.DB.prepare('SELECT body, updated_at FROM notes WHERE user_id = ? AND path = ?')
      .bind(user.id, p.path)
      .first<{ body: string; updated_at: string }>();
    return json({ user: { name: user.name }, ...progress, justCompleted, note: note ?? null });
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
export async function myPage(env: Env, user: User, admin = false): Promise<Response> {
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
      // 「続きから」の行き先。ページの一覧に無い（消えた・名前が変わった）ときは、まだ見ていない最初のページ、
      // それも無ければハンズオンのトップへ。ボタンにはパスを出さない
      const pages = entry.pages ?? {};
      const known = !total || e.last_path in pages;
      const seenSet = new Set(counts.results.filter((c) => c.slug === e.slug).map((c) => c.path));
      const nextUnseen = Object.keys(pages).find((p) => p !== `/${e.slug}/` && !seenSet.has(p));
      const resumePath = known ? e.last_path : nextUnseen ?? `/${e.slug}/`;
      const resumeTitle = pages[resumePath];
      const resumeLabel = resumePath === `/${e.slug}/` || !resumeTitle ? 'ハンズオンのトップから' : `続きから: ${resumeTitle}`;
      const thumb = entry.thumbnail
        ? `<a class="thumb" href="/${esc(e.slug)}/" tabindex="-1" aria-hidden="true"><img src="${esc(entry.thumbnail)}" alt="" width="1200" height="675" loading="lazy"></a>`
        : `<a class="thumb empty" href="/${esc(e.slug)}/" tabindex="-1" aria-hidden="true"></a>`;
      return `<div class="card course">
        ${thumb}
        <div class="body">
        <div class="row" style="justify-content:space-between;margin-top:0"><h2><a href="/${esc(e.slug)}/">${esc(entry.title)}</a></h2>
        ${e.completed_at ? `<span class="tag">完了 ${day(e.completed_at)}</span>` : ''}</div>
        ${pct !== null ? `<div class="bar"><span style="width:${pct}%"></span></div><p class="muted">${seen} / ${total} ページ（${pct}%）</p>` : ''}
        <p class="muted">始めた日 ${day(e.started_at)} · 最後に見た日 ${day(e.last_at)}</p>
        <a class="btn primary" href="${esc(resumePath)}">${esc(resumeLabel)}</a>
        </div>
      </div>`;
    })
    .join('');

  const noteList = notes.results
    .map((n) => {
      const entry = catalog[n.slug];
      const title = entry?.pages?.[n.path];
      // ページが無くなったメモは、見出しをリンクにせず「なくなったページ」と出す（メモ自体は残す）
      const head = title
        ? `<a href="${esc(n.path)}#hub-note">${esc(title)}</a>`
        : `<span class="muted">なくなったページのメモ</span>`;
      return `<div class="card"><p class="muted">${esc(entry?.title ?? n.slug)} · ${day(n.updated_at)}</p>
        <h3 style="margin:.2rem 0">${head}</h3>
        <p style="white-space:pre-wrap;margin:0">${esc(n.body.length > 300 ? n.body.slice(0, 300) + '…' : n.body)}</p></div>`;
    })
    .join('');

  return page(
    'マイページ',
    `<style>.bar{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:.5rem 0 0}.bar span{display:block;height:100%;background:var(--accent)}h3{font-size:1rem}.course{display:grid;grid-template-columns:200px minmax(0,1fr);gap:20px;align-items:start}.course h2{font-size:1.15rem;margin:0}.course .muted{margin:.35rem 0}.course .btn{margin-top:.5rem}.thumb{display:block;aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:var(--line)}.thumb img{width:100%;height:100%;object-fit:cover;display:block}@media (max-width:640px){.course{grid-template-columns:1fr}}</style>
    <div class="row" style="justify-content:space-between"><h1>マイページ</h1>
    <div class="row"><span class="muted">${esc(user.name)}（${esc(user.email)}）</span>
    <form method="post" action="/logout"><input type="hidden" name="next" value="/"><button class="btn small">ログアウト</button></form></div></div>
    <h2 style="margin:1.5rem 0 .75rem">学習中のハンズオン</h2>
    ${cards || mascot('walking', '<p>まだありません。ハンズオンのページを開くと、ここに出ます。</p><div class="row"><a class="btn primary" href="/">ハンズオンを探す</a></div>', { small: true })}
    <h2 style="margin:2rem 0 .75rem">メモ（${notes.results.length}）</h2>
    ${noteList || '<p class="muted">まだありません。各ページの下のメモ欄に書くと、ここに出ます。</p>'}
    ${admin ? restrictedSection() : ''}
    ${deleteSection()}`,
  );
}

const LABELS = { members: '限定メンバー', unlisted: '限定公開 URL', public: '公開' } as const;

/**
 * 管理者だけに出す、非公開（限定・下書き）のハンズオンの一覧。トップの一覧は静的で公開のものしか出さないので、
 * 管理者が非公開のものを開く入口はここ。ビルドしていない（site/ が無い・下書きを外した）ものはリンクにしない。
 */
function restrictedSection(): string {
  const list = Object.values(catalog).filter((e) => !isPublic(e));
  if (!list.length) return '';
  const rows = list
    .map((e) => {
      const built = Object.keys(e.pages ?? {}).length > 0;
      const tags = [e.status === 'draft' ? '下書き' : '', LABELS[e.visibility] ?? e.visibility].filter(Boolean);
      return `<li>${built ? `<a href="/${esc(e.slug)}/">${esc(e.title)}</a>` : `<span>${esc(e.title)}</span> <span class="muted">（まだページが無い）</span>`}
        ${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(' ')}</li>`;
    })
    .join('');
  return `<h2 style="margin:2rem 0 .75rem">非公開のハンズオン（管理者だけに表示）</h2>
    <p class="muted">トップの一覧には出ないハンズオンです。下書きは管理者だけ、限定のものは閲覧権限か限定公開 URL がある人だけが見られます。</p>
    <ul class="restricted">${rows}</ul>
    <style>.restricted{padding-left:1.2rem;line-height:2}.restricted .tag{margin-left:.25rem}</style>`;
}
