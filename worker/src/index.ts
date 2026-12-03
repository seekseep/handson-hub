// まとめサイトの前に立つ Worker。
//   - /api/auth/*        Better Auth（Google ログイン）
//   - /login/            ログイン・ログアウト
//   - /s/<token>         限定公開 URL
//   - /admin/            管理画面（権限付与・URL 発行）
//   - /api/me            ログイン中のユーザー（ページ側の表示用）
//   - /api/contact       お問い合わせ（Turnstile → Resend で横山企画へメール。contact.ts）
//   - /api/progress・/api/notes  見たページの記録・メモ（hub/public/_hub/learn.js から）
//   - /me/               マイページ
//   - /<slug>/...        限定のハンズオンは、見られる人にだけ静的なページを返す
//   - それ以外           dist/ の静的なページをそのまま返す（公開のハンズオン・トップページ）
import { copyCookies, createAuth, currentUser, isAdmin } from './auth';
import { entryOf, isPublic } from './catalog';
import { decide, hasGrant } from './access';
import { handleAdmin } from './admin';
import { handleLearnApi, myPage } from './learn';
import { handleContact } from './contact';
import type { Env } from './env';
import { esc, page, redirect, safeNext } from './html';
import { hasShareCookie, openLink } from './share';

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;

    // 公開のハンズオン・トップページは、ログインを確かめずにそのまま返す（速さと SEO は今と同じ）
    const entry = entryOf(path);
    const special = path.startsWith('/api/') || path === '/login' || path.startsWith('/login/') || path.startsWith('/s/') || path === '/logout' || path === '/me' || path.startsWith('/me/') || path === '/admin' || path.startsWith('/admin/');
    if (!special && (!entry || isPublic(entry))) return env.ASSETS.fetch(req);

    // お問い合わせはログインと関係ないので、D1 を読む前に返す
    if (path === '/api/contact') return handleContact(req, env);

    const auth = createAuth(env);
    if (path.startsWith('/api/auth/')) return auth.handler(req);

    const user = await currentUser(auth, req);
    const admin = isAdmin(env, user);

    if (path === '/api/me') {
      return Response.json(
        { user: user && { name: user.name, email: user.email, image: user.image ?? null }, admin },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }

    if (path === '/api/progress' || path === '/api/notes') return handleLearnApi(req, env, url, user);

    if (path === '/me' || path === '/me/') {
      if (!user) return redirect(`/login/?next=${encodeURIComponent('/me/')}`);
      return myPage(env, user, admin);
    }

    if (path === '/login' || path === '/login/') return loginPage(url, user, admin);

    if (path === '/login/google') {
      const res = await auth.api.signInSocial({
        body: { provider: 'google', callbackURL: safeNext(url.searchParams.get('next')), errorCallbackURL: '/login/?error=1' },
        headers: req.headers,
        asResponse: true,
      });
      const data = (await res.json()) as { url?: string };
      if (!data.url) return page('ログインできませんでした', '<h1>ログインできませんでした</h1><p>時間をおいてもう一度お試しください。</p>', 500);
      return copyCookies(res, redirect(data.url));
    }

    if (path === '/logout') {
      if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return redirect('/login/');
      const next = safeNext(String((await req.formData()).get('next') || '/'));
      const res = await auth.api.signOut({ headers: req.headers, asResponse: true });
      return copyCookies(res, redirect(next, 303));
    }

    if (path.startsWith('/s/')) {
      const res = await openLink(env, req, path.slice(3).replace(/\/$/, ''));
      return (
        res ??
        page(
          'この URL は使えません',
          '<h1>この URL は使えません</h1><p>期限が切れたか、取り消された URL です。URL を教えてくれた人に、新しい URL を依頼してください。</p>',
          404,
        )
      );
    }

    if (path === '/admin' || path.startsWith('/admin/')) {
      if (!user) return redirect(`/login/?next=${encodeURIComponent('/admin/')}`);
      if (!admin) return page('管理画面', '<h1>管理画面</h1><p>管理者だけが開けます。</p>', 403);
      return handleAdmin(req, env, url, user);
    }

    if (!entry) return env.ASSETS.fetch(req); // /api/ のほかのパスなど

    // 限定のハンズオン
    const [shared, granted] = await Promise.all([hasShareCookie(env, req, entry.slug), hasGrant(env, user, entry.slug)]);
    const d = decide(entry, { admin, user, shared, granted });
    switch (d.kind) {
      case 'allow': {
        const res = await env.ASSETS.fetch(req);
        const out = new Response(res.body, res);
        out.headers.set('X-Robots-Tag', 'noindex');
        out.headers.set('Cache-Control', 'private, no-store');
        return out;
      }
      case 'login':
        return redirect(`/login/?next=${encodeURIComponent(path + url.search)}`);
      case 'forbidden':
        return page(
          entry.title,
          `<h1>${esc(entry.title)}</h1>
          <p>このハンズオンは限定公開です。見るには閲覧権限が必要です。</p>
          <p class="muted">ログイン中: ${esc(user!.email)}<br>権限をもらったのが別のメールアドレスなら、そのアカウントでログインし直してください。</p>
          ${logoutForm('別のアカウントでログイン', `/login/?next=${encodeURIComponent(path)}`)}`,
          403,
        );
      case 'hidden':
        return env.ASSETS.fetch(new Request(new URL('/__not_found__/', url), req));
    }
  },
} satisfies ExportedHandler<Env>;

function logoutForm(label: string, next = '/') {
  return `<form method="post" action="/logout"><input type="hidden" name="next" value="${esc(next)}"><button class="btn">${esc(label)}</button></form>`;
}

function loginPage(url: URL, user: { name: string; email: string } | null, admin: boolean): Response {
  const next = safeNext(url.searchParams.get('next'));
  if (user) {
    return page(
      'アカウント',
      `<h1>アカウント</h1>
      <div class="card"><p>${esc(user.name)}（${esc(user.email)}）でログインしています。</p>
      <div class="row">${next !== '/' ? `<a class="btn primary" href="${esc(next)}">元のページへ戻る</a>` : ''}<a class="btn" href="/me/">マイページ</a>${admin ? '<a class="btn" href="/admin/">管理画面</a>' : ''}${logoutForm('ログアウト')}</div></div>`,
    );
  }
  return page(
    'ログイン',
    `<h1>ログイン</h1>
    ${url.searchParams.get('error') ? '<p class="notice">ログインできませんでした。もう一度お試しください。</p>' : ''}
    <div class="card">
      <p>Google のアカウントでログインできます。ログインすると、見たページと進み具合が記録され、ページごとにメモを残せます。マイページから続きを開けます。閲覧権限をもらった限定公開のハンズオンも見られます。</p>
      <p><a class="btn primary" href="/login/google?next=${encodeURIComponent(next)}">Google でログイン</a></p>
      <p class="muted">登録はだれでもできます。パスワードは使いません。</p>
    </div>`,
  );
}
