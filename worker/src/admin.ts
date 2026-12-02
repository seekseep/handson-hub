// 管理画面（/admin/）。管理者（ADMIN_EMAILS）だけ。
//   - ハンズオンごとに、閲覧権限をメールアドレスに付ける・外す（未登録の人にも先に付けられる）
//   - 限定公開 URL を発行する・取り消す（期限の既定は 30 日）
// 画面は HTML のフォームだけで動かす（JavaScript なし）。
import { catalog, type Entry } from './catalog';
import type { User } from './auth';
import type { Env } from './env';
import { esc, page, redirect } from './html';
import { createLink, DEFAULT_DAYS, isActive, type ShareLink } from './share';

const VIS_LABEL: Record<string, string> = { public: '公開', members: '限定メンバー', unlisted: '限定公開 URL' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function handleAdmin(req: Request, env: Env, url: URL, admin: User): Promise<Response> {
  if (req.method === 'POST') {
    // 別のサイトからのフォーム送信を受け付けない
    if (req.headers.get('Origin') !== url.origin) return new Response('Forbidden', { status: 403 });
    const form = await req.formData();
    const slug = String(form.get('slug') || '');
    const back = `/admin/?done=1#${encodeURIComponent(slug)}`;
    switch (url.pathname) {
      case '/admin/grants': {
        if (!catalog[slug]) return new Response('Bad Request', { status: 400 });
        const emails = String(form.get('emails') || '')
          .split(/[\s,;、]+/)
          .map((e) => e.trim().toLowerCase())
          .filter((e) => EMAIL.test(e));
        if (emails.length) {
          await env.DB.batch(
            emails.map((e) =>
              env.DB.prepare('INSERT OR IGNORE INTO grants (email, slug, granted_by) VALUES (?, ?, ?)').bind(e, slug, admin.email),
            ),
          );
        }
        return redirect(back, 303);
      }
      case '/admin/grants/delete':
        await env.DB.prepare('DELETE FROM grants WHERE email = ? AND slug = ?').bind(String(form.get('email') || ''), slug).run();
        return redirect(back, 303);
      case '/admin/links': {
        if (!catalog[slug]) return new Response('Bad Request', { status: 400 });
        const days = Number(form.get('days') ?? DEFAULT_DAYS);
        await createLink(env, slug, String(form.get('label') || '').slice(0, 100), days > 0 ? days : null, admin.email);
        return redirect(back, 303);
      }
      case '/admin/links/revoke':
        await env.DB.prepare("UPDATE share_links SET revoked_at = datetime('now') WHERE token = ? AND revoked_at IS NULL")
          .bind(String(form.get('token') || ''))
          .run();
        return redirect(back, 303);
    }
    return new Response('Not Found', { status: 404 });
  }

  if (url.pathname !== '/admin/') return redirect('/admin/');

  const [grants, links, users] = await Promise.all([
    env.DB.prepare('SELECT email, slug, created_at FROM grants ORDER BY created_at').all<{ email: string; slug: string; created_at: string }>(),
    env.DB.prepare('SELECT * FROM share_links ORDER BY created_at DESC').all<ShareLink>(),
    env.DB.prepare('SELECT email, name, createdAt FROM "user" ORDER BY createdAt DESC LIMIT 50').all<{ email: string; name: string; createdAt: string }>(),
  ]);
  const userCount = await env.DB.prepare('SELECT COUNT(*) AS n FROM "user"').first<{ n: number }>();
  const registered = new Set(users.results.map((u) => u.email.toLowerCase()));

  // 限定のハンズオンを上に。公開のものは閉じておく
  const entries = Object.values(catalog).sort((a, b) => Number(a.visibility === 'public') - Number(b.visibility === 'public'));
  const section = (e: Entry) => {
    const g = grants.results.filter((x) => x.slug === e.slug);
    const l = links.results.filter((x) => x.slug === e.slug);
    const body = `
      <h3>閲覧権限（${g.length} 人）</h3>
      ${g.length ? `<table><tr><th>メール</th><th>付けた日</th><th></th></tr>${g
        .map(
          (x) => `<tr><td>${esc(x.email)} ${registered.has(x.email) ? '' : '<span class="tag">未登録</span>'}</td><td class="muted">${esc(x.created_at.slice(0, 10))}</td>
          <td><form class="inline" method="post" action="/admin/grants/delete"><input type="hidden" name="slug" value="${esc(e.slug)}"><input type="hidden" name="email" value="${esc(x.email)}"><button class="btn small danger">外す</button></form></td></tr>`,
        )
        .join('')}</table>` : '<p class="muted">まだだれにも付けていません。</p>'}
      <form method="post" action="/admin/grants" class="row">
        <input type="hidden" name="slug" value="${esc(e.slug)}">
        <textarea name="emails" rows="2" cols="40" placeholder="メールアドレス（改行・カンマ区切りで複数）"></textarea>
        <button class="btn">権限を付ける</button>
      </form>
      <h3>限定公開 URL</h3>
      ${l.length ? `<table><tr><th>URL</th><th>メモ</th><th>期限</th><th>開いた回数</th><th></th></tr>${l
        .map((x) => {
          const active = isActive(x);
          const state = x.revoked_at ? '取り消し済み' : !active ? '期限切れ' : x.expires_at ? esc(x.expires_at.slice(0, 10)) + ' まで' : '無期限';
          return `<tr><td><code>${active ? esc(`${url.origin}/s/${x.token}`) : '—'}</code></td><td>${esc(x.label ?? '')}</td><td>${state}</td><td>${x.open_count}</td>
          <td>${active ? `<form class="inline" method="post" action="/admin/links/revoke"><input type="hidden" name="slug" value="${esc(e.slug)}"><input type="hidden" name="token" value="${esc(x.token)}"><button class="btn small danger">取り消す</button></form>` : ''}</td></tr>`;
        })
        .join('')}</table>` : '<p class="muted">発行した URL はありません。</p>'}
      <form method="post" action="/admin/links" class="row">
        <input type="hidden" name="slug" value="${esc(e.slug)}">
        <input name="label" placeholder="メモ（例: 12/10 A 社研修）" size="28">
        <select name="days"><option value="7">7 日</option><option value="30" selected>30 日</option><option value="90">90 日</option><option value="0">無期限</option></select>
        <button class="btn">URL を発行</button>
      </form>`;
    const tags = `<span class="tag">${VIS_LABEL[e.visibility]}</span>${e.status === 'draft' ? ' <span class="tag">下書き</span>' : ''}`;
    const summary = `<h2 style="display:inline">${esc(e.title)}</h2> ${tags} <span class="muted">/${esc(e.slug)}/ · 権限 ${g.length} · URL ${l.filter((x) => isActive(x)).length}</span>`;
    return `<details class="card" id="${esc(e.slug)}" ${e.visibility === 'public' ? '' : 'open'}><summary>${summary}</summary>${body}</details>`;
  };

  return page(
    '管理画面',
    `<h1>管理画面</h1>
    ${url.searchParams.get('done') ? '<p class="notice">保存しました。</p>' : ''}
    <p class="muted">公開範囲は各リポジトリの handson.json の visibility で決めます。「限定メンバー」は権限を付けた人だけ、「限定公開 URL」は URL を開いた人だけが見られます。どちらのハンズオンにも、権限と URL の両方が使えます。</p>
    ${entries.map(section).join('')}
    <details class="card"><summary><h2 style="display:inline">登録しているユーザー（${userCount?.n ?? 0} 人）</h2></summary>
      <table><tr><th>メール</th><th>名前</th><th>登録日</th></tr>${users.results
        .map((u) => `<tr><td>${esc(u.email)}</td><td>${esc(u.name)}</td><td class="muted">${esc(String(u.createdAt).slice(0, 10))}</td></tr>`)
        .join('')}</table><p class="muted">新しい順に 50 人まで。</p></details>`,
  );
}
