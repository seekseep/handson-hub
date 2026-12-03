// Worker が返す画面（ログイン・権限なし・管理画面）の共通の見た目。トップページ（hub）に合わせる。
export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function page(title: string, body: string, status = 200, extra: HeadersInit = {}): Response {
  const html = `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<style>
:root{--bg:#fafaf9;--fg:#1c1917;--muted:#57534e;--line:#e7e5e4;--card:#fff;--accent:#2563eb;--danger:#dc2626;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--bg:#0c0a09;--fg:#f5f5f4;--muted:#a8a29e;--line:#292524;--card:#1c1917;--accent:#60a5fa;--danger:#f87171}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;line-height:1.7}
a{color:var(--accent)}.wrap{max-width:960px;margin:0 auto;padding:0 16px}
header{border-bottom:1px solid var(--line);background:var(--card)}header .wrap{display:flex;align-items:center;justify-content:space-between;height:56px}
header a.brand{color:var(--fg);font-weight:700;text-decoration:none}
main{padding:32px 0 64px}h1{font-size:1.5rem;margin:0 0 1rem}h2{font-size:1.15rem;margin:0}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 20px;margin:0 0 16px}
.muted{color:var(--muted);font-size:.9rem}.btn{display:inline-block;padding:.55rem 1.1rem;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--fg);text-decoration:none;font:inherit;cursor:pointer}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}.btn.small{padding:.2rem .6rem;font-size:.85rem}.btn.danger{color:var(--danger)}
table{width:100%;border-collapse:collapse;font-size:.9rem;margin:.5rem 0}td,th{text-align:left;padding:.35rem .5rem;border-bottom:1px solid var(--line);vertical-align:top}
input,select,textarea{font:inherit;padding:.4rem .5rem;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg)}
form.inline{display:inline}.row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.5rem 0}
.tag{display:inline-block;font-size:.75rem;padding:0 .5rem;border-radius:999px;border:1px solid var(--line);color:var(--muted)}
code{font-size:.85rem;word-break:break-all}.notice{padding:.6rem 1rem;border-radius:8px;background:color-mix(in srgb,var(--accent) 12%,transparent);margin-bottom:16px}
</style></head><body>
<header><div class="wrap"><a class="brand" href="/">ハンズ音頭</a><nav><a href="/me/">マイページ</a></nav></div></header>
<main><div class="wrap">${body}</div></main></body></html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra },
  });
}

export const redirect = (location: string, status = 302) =>
  new Response(null, { status, headers: { Location: location, 'Cache-Control': 'no-store' } });

/** ログイン後に戻る先。同じサイトの中のパスと、管理アプリ（adminSite）の URL だけ許す */
export function safeNext(next: string | null, adminSite?: string): string {
  if (next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\')) return next;
  if (next && adminSite) {
    try {
      if (new URL(next).origin === new URL(adminSite).origin) return next;
    } catch {}
  }
  return '/';
}
