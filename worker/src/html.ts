// Worker が返す画面（ログイン・権限なし・マイページ）の共通の見た目。トップページ（hub/src/layouts/Base.astro）とブランド（brand/）に合わせる。
import { mark, tokensCss } from './brand';

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** 運営者（packages/shared/config.mjs の OPERATOR_NAME・OPERATOR_URL と同じにする） */
const OPERATOR_NAME = '横山企画';
const OPERATOR_URL = 'https://yokoyamakikaku.work';

export function page(title: string, body: string, status = 200, extra: HeadersInit = {}): Response {
  const html = `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)} | ハンズ音頭</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<style>
${tokensCss}
/* 役割の名前に割り当てるだけ（hub/src/layouts/Base.astro と同じ） */
:root{--bg:var(--hd-kinari);--fg:var(--hd-sumi);--muted:var(--hd-sumi-muted);--line:var(--hd-line);--card:var(--hd-paper);--accent:var(--hd-shu);--accent-strong:var(--hd-shu-strong);--accent-soft:var(--hd-shu-soft);--on-accent:#fff;--danger:var(--hd-shu-strong);color-scheme:light dark}
/* ダークの朱に白い文字は 3.1 : 1 で足りないので、朱の地の文字は生成りにする（hub と同じ） */
@media (prefers-color-scheme:dark){:root{--on-accent:var(--hd-kinari)}}
*{box-sizing:border-box}html,body{height:100%}body{margin:0;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);font-family:var(--hd-font);line-height:1.7}
a{color:var(--accent-strong)}.wrap{max-width:1120px;margin:0 auto;padding:0 16px}
.fan,.fan span{display:inline-flex}.fan .dark{display:none}@media (prefers-color-scheme:dark){.fan .light{display:none}.fan .dark{display:inline-flex}}
.site-header{border-bottom:1px solid var(--line);background:var(--card);box-shadow:0 2px 6px rgb(0 0 0 / .05)}
.site-header .wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:1.25rem}
.brand{display:inline-flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.2rem;letter-spacing:.04em;color:var(--fg);text-decoration:none;white-space:nowrap}
.site-header nav,.site-footer nav{display:flex;align-items:center;gap:1rem;font-size:.9rem;flex-wrap:wrap}
.site-header nav a,.site-footer nav a{color:var(--muted);text-decoration:none;white-space:nowrap}
.site-header nav a.btn{border:1px solid var(--accent);color:var(--accent);font-weight:700;padding:.4rem .9rem;border-radius:var(--hd-radius-box)}

main{flex:1;padding:32px 0 64px}h1{font-size:1.5rem;line-height:var(--hd-line-height-heading);margin:0 0 1rem}h2{font-size:1.15rem;margin:0}
.site-footer{border-top:1px solid var(--line);padding:2rem 0;color:var(--muted);font-size:.85rem}.site-footer p{margin:.5rem 0 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--hd-radius-card);padding:16px 20px;margin:0 0 16px}
.muted{color:var(--muted);font-size:.9rem}
.btn{display:inline-block;padding:.55rem 1.1rem;border-radius:var(--hd-radius-box);border:1px solid var(--line);background:var(--card);color:var(--fg);text-decoration:none;font:inherit;font-weight:700;cursor:pointer}
.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.btn.primary:hover{background:var(--accent-strong);border-color:var(--accent-strong)}
.btn.small{padding:.2rem .6rem;font-size:.85rem}.btn.danger{color:var(--danger)}
.btn:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
table{width:100%;border-collapse:collapse;font-size:.9rem;margin:.5rem 0}td,th{text-align:left;padding:.35rem .5rem;border-bottom:1px solid var(--line);vertical-align:top}
input,select,textarea{font:inherit;padding:.4rem .5rem;border:1px solid var(--line);border-radius:var(--hd-radius-box);background:var(--bg);color:var(--fg)}
form.inline{display:inline}.row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.5rem 0}
.tag{display:inline-block;font-size:.75rem;padding:0 .5rem;border-radius:var(--hd-radius-pill);border:1px solid var(--line);color:var(--muted)}
code{font-size:.85rem;word-break:break-all}
/* タヌキのマスコット（brand/mascot/README.md、hub/src/components/Mascot.astro と同じ形）。絵は左（スマホは上）、言葉が主役 */
.mascot-msg{display:flex;gap:28px;align-items:center;margin:8px 0 24px}.mascot-msg>img{width:136px;height:auto;flex:none}
.mascot-msg>div>:first-child{margin-top:0}.mascot-msg>div>:last-child{margin-bottom:0}
.mascot-msg.small{gap:16px;margin:16px 0}.mascot-msg.small>img{width:84px}
@media (max-width:640px){.mascot-msg{flex-direction:column;align-items:flex-start;gap:12px}.mascot-msg>img{width:104px}.mascot-msg.small{flex-direction:row}.mascot-msg.small>img{width:64px}}
.notice{padding:.6rem 1rem;border-radius:var(--hd-radius-box);border:1px solid color-mix(in srgb,var(--accent) 40%,transparent);background:var(--accent-soft);margin-bottom:16px}
</style></head><body>
<header class="site-header"><div class="wrap"><a class="brand" href="/">${mark(46)}ハンズ音頭</a>
<nav><a class="btn" href="/me/">マイページ</a></nav></div></header>
<main><div class="wrap">${body}</div></main>
<footer class="site-footer"><div class="wrap">
<nav><a href="/about/">このサイトについて</a><a href="/about/#contact">お問い合わせ</a><a href="/privacy/">プライバシーポリシー</a><a href="${OPERATOR_URL}" rel="noopener">${OPERATOR_NAME}</a></nav>
<p>© ${new Date().getFullYear()} ${OPERATOR_NAME}</p></div></footer>
</body></html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra },
  });
}

/**
 * タヌキのマスコットを言葉の横に添える。意味のある場面（エラー・空の状態・完了）だけに使い、1 画面 1 匹まで。
 * id は brand/mascot/manifest.json の poses[].id。絵は飾りなので alt は空（意味は inner の言葉で伝える）
 */
export function mascot(id: string, inner: string, opts: { small?: boolean } = {}): string {
  const src = opts.small ? `/mascot/${id}-192.webp` : `/mascot/${id}.webp`;
  return `<div class="mascot-msg${opts.small ? ' small' : ''}"><img src="${src}" alt="" width="${opts.small ? 84 : 136}" decoding="async"><div>${inner}</div></div>`;
}

export const redirect = (location: string, status = 302) =>
  new Response(null, { status, headers: { Location: location, 'Cache-Control': 'no-store' } });

/** ログイン後に戻る先。同じサイトの中のパスだけ許す */
export function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/';
}
