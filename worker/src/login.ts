// /login/ の画面。ログインは Google だけで、登録も同じボタン（Better Auth が初回に作る）。
// 見た目は一般的なログイン画面の定番に合わせる: 中央のカード、上にロゴ、Google の公式ボタン、下に同意文。
// Google のボタンは「Google でログイン」のブランドガイドライン（https://developers.google.com/identity/branding-guidelines?hl=ja）
// どおり、白の地・#747775 の 1px の枠・#1F1F1F の文字・標準 4 色の G（暗いテーマは #131314・#8E918F・#E3E3E3）。色をブランドの朱に塗り替えない
import { mark } from './brand';
import { esc, page } from './html';

const GOOGLE_G = `<svg class="g" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

const CHECK = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const STYLE = `<style>
main{display:flex;align-items:center}
.auth{max-width:420px;margin:0 auto;width:100%;word-break:auto-phrase}
.auth .card{padding:36px 32px 28px;text-align:center;box-shadow:0 1px 2px rgb(0 0 0 / .04),0 8px 24px rgb(0 0 0 / .06)}
@media (max-width:480px){.auth .card{padding:28px 20px 22px}}
.auth .logo{display:flex;justify-content:center;margin:0 0 16px}
.auth h1{font-size:1.4rem;font-weight:800;margin:0 0 .4rem}
.auth .lead{color:var(--muted);font-size:.95rem;margin:0 0 24px}
.gbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:44px;padding:0 12px;border-radius:var(--hd-radius-box);
  background:#fff;border:1px solid #747775;color:#1f1f1f;font-family:Roboto,var(--hd-font);font-weight:500;font-size:15px;letter-spacing:.01em;text-decoration:none;cursor:pointer;transition:background-color .15s,box-shadow .15s}
.gbtn:hover{background:#f8f9fa;box-shadow:0 1px 2px rgb(60 64 67 / .3),0 1px 3px 1px rgb(60 64 67 / .15)}
.gbtn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.gbtn .g{flex:none}
.gbtn[aria-disabled=true]{pointer-events:none;opacity:.7}
@media (prefers-color-scheme:dark){.gbtn{background:#131314;border-color:#8e918f;color:#e3e3e3}.gbtn:hover{background:#1f1f20}}
.perks{list-style:none;margin:24px 0 0;padding:20px 0 0;border-top:1px solid var(--line);text-align:left;font-size:.9rem;display:grid;gap:.45rem}
.perks li{display:flex;gap:.5rem;align-items:flex-start}.perks svg{flex:none;margin-top:.2rem;color:var(--accent)}
.legal{margin:20px 0 0;color:var(--muted);font-size:.8rem;line-height:1.7;text-align:left}
.legal a{color:inherit}
.after{text-align:center;color:var(--muted);font-size:.85rem;margin:20px 0 0}
.after a{color:var(--accent-strong);font-weight:700}
.auth .notice{text-align:left;font-size:.9rem}
.who{display:flex;flex-direction:column;align-items:center;gap:.25rem;margin:0 0 20px}
.who img,.who .initial{width:64px;height:64px;border-radius:50%;object-fit:cover;border:1px solid var(--line)}
.who .initial{display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-strong);font-weight:800;font-size:1.6rem}
.who strong{font-size:1.05rem}.who span{color:var(--muted);font-size:.85rem;word-break:break-all}
.stack{display:grid;gap:.6rem}.stack .btn{width:100%;text-align:center;padding:.65rem 1rem}.stack form{margin:0}
</style>`;

// 押したら「移動しています」に変え、二度押しを防ぐ。戻るボタンで戻ってきたら元に戻す
const SCRIPT = `<script>
(() => {
  const b = document.getElementById('google');
  if (!b) return;
  const label = b.querySelector('span').textContent;
  b.addEventListener('click', () => { b.setAttribute('aria-disabled', 'true'); b.querySelector('span').textContent = 'Google に移動しています…'; });
  addEventListener('pageshow', () => { b.removeAttribute('aria-disabled'); b.querySelector('span').textContent = label; });
})();
</script>`;

export function loginPage(url: URL, next: string, user: { name: string; email: string; image?: string | null } | null, logoutForm: (label: string, next?: string) => string): Response {
  if (user) {
    const avatar = user.image
      ? `<img src="${esc(user.image)}" alt="" referrerpolicy="no-referrer">`
      : `<span class="initial" aria-hidden="true">${esc([...(user.name || user.email)][0] ?? '')}</span>`;
    return page(
      'アカウント',
      `${STYLE}<div class="auth"><div class="card">
        <div class="who">${avatar}<strong>${esc(user.name)}</strong><span>${esc(user.email)}</span></div>
        <p class="lead">このアカウントでログインしています。</p>
        <div class="stack">
          ${next !== '/' ? `<a class="btn primary" href="${esc(next)}">元のページへ戻る</a>` : ''}
          <a class="btn${next === '/' ? ' primary' : ''}" href="/me/">マイページ</a>
          ${logoutForm('ログアウト')}
        </div>
      </div></div>`,
    );
  }
  const error = url.searchParams.get('error')
    ? `<p class="notice" role="alert">ログインできませんでした。もう一度お試しください。続くときは<a href="/about/#contact">お問い合わせ</a>からお知らせください。</p>`
    : '';
  return page(
    'ログイン',
    `${STYLE}<div class="auth">
      ${error}
      <div class="card">
        <div class="logo">${mark(88)}</div>
        <h1>ログイン</h1>
        <p class="lead">はじめての方も、このボタンから登録できます。</p>
        <a class="gbtn" id="google" href="/login/google?next=${encodeURIComponent(next)}">${GOOGLE_G}<span>Google でログイン</span></a>
        <ul class="perks">
          <li>${CHECK}<span>見たページと進み具合が残り、続きから開けます</span></li>
          <li>${CHECK}<span>ページごとに自分だけのメモを書けます</span></li>
          <li>${CHECK}<span>権限をもらった限定公開のハンズオンも見られます</span></li>
        </ul>
        <p class="legal">続けると、<a href="/privacy/">プライバシーポリシー</a>に同意したものとみなします。Google から受け取るのは名前・メールアドレス・プロフィール画像だけです。パスワードは使いません。</p>
      </div>
      <p class="after">ログインしなくても、公開中のハンズオンはそのまま読めます。<br><a href="/#handsons">ハンズオン一覧へ</a></p>
    </div>${SCRIPT}`,
  );
}
