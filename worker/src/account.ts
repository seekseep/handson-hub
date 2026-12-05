// アカウントの削除（本人がマイページから行う）。
//   GET  /me/delete/  確認の画面（消えるもの・残るものと件数を見せ、チェックを入れてから押す）
//   POST /me/delete/  削除して、ログインの cookie を消し、「削除しました」を返す
//
// 消すもの: ユーザー本人（user）・ログインの状態（session）・Google との連携（account）・見たページ（page_views）・
//           進み具合（enrollments）・メモ（notes）。どれも user の id にひもづく本人のデータ。
// 残すもの: 管理者がメールアドレスに先に付けた閲覧権限（grants）。権限は管理者が研修などのために付けたもので、
//           アカウントがなくても付けられる（まだ登録していない人にも付ける）設計なので、本人の削除では消さない。
//           同じメールアドレスで登録し直すと、また見られる。消したい場合は管理者（お問い合わせ）が管理画面から外す。
import { clearOldDomainCookies, copyCookies, type Auth, type User } from './auth';
import type { Env } from './env';
import { esc, page, redirect } from './html';

const STYLE = `<style>
.danger-zone{border-color:color-mix(in srgb,var(--danger) 45%,var(--line))}
.danger-zone h2{color:var(--danger)}
.list{margin:.4rem 0 1rem;padding-left:1.3rem}.list li{margin:.15rem 0}
.check{display:flex;gap:.6rem;align-items:flex-start;margin:1rem 0;font-weight:700}
.check input{width:1.15rem;height:1.15rem;margin-top:.3rem;accent-color:var(--danger)}
.btn.delete{background:var(--danger);border-color:var(--danger);color:var(--on-accent)}
.btn.delete:hover{filter:brightness(.92)}
.narrow{max-width:640px}
</style>`;

/** 本人のデータの件数（確認の画面に出す） */
async function countsOf(env: Env, user: User) {
  const [enr, notes] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS n FROM enrollments WHERE user_id = ?').bind(user.id).first<{ n: number }>(),
    env.DB.prepare('SELECT COUNT(*) AS n FROM notes WHERE user_id = ?').bind(user.id).first<{ n: number }>(),
  ]);
  return { handsons: enr?.n ?? 0, notes: notes?.n ?? 0 };
}

/** マイページの下に置く、削除への入口 */
export function deleteSection(): string {
  return `${STYLE}<div class="card danger-zone" style="margin-top:2.5rem">
    <h2>アカウントの削除</h2>
    <p class="muted" style="margin:.4rem 0 .8rem">アカウントと、進み具合・メモなどの学習の記録をすべて削除します。削除したデータは元に戻せません。</p>
    <a class="btn danger" href="/me/delete/">アカウントを削除する…</a>
  </div>`;
}

export async function deletePage(env: Env, user: User, error = false): Promise<Response> {
  const c = await countsOf(env, user);
  return page(
    'アカウントの削除',
    `${STYLE}<div class="narrow">
    <p class="muted"><a href="/me/">マイページ</a> › アカウントの削除</p>
    <h1>アカウントを削除しますか？</h1>
    ${error ? '<div class="notice">確認のチェックを入れてから、もう一度押してください。</div>' : ''}
    <div class="card danger-zone">
      <p style="margin:0">${esc(user.name)}（${esc(user.email)}）のアカウントを削除します。<strong>削除すると元に戻せません。</strong></p>
      <h2 style="margin:1rem 0 0;font-size:1rem">削除されるもの</h2>
      <ul class="list">
        <li>アカウント（お名前・メールアドレス・プロフィール画像・Google との連携）</li>
        <li>学習中のハンズオンの進み具合と「続きから」（${c.handsons} 件）・見たページの記録</li>
        <li>ページごとのメモ（${c.notes} 件）</li>
        <li>ログインの状態（ほかの端末でもログアウトされます）</li>
      </ul>
      <h2 style="margin:1rem 0 0;font-size:1rem">残るもの</h2>
      <ul class="list">
        <li>管理者があなたのメールアドレスに付けた、限定公開のハンズオンの閲覧権限。同じメールアドレスで登録し直すと、また見られます。外したい場合は<a href="/about/#contact">お問い合わせ</a>からご連絡ください。</li>
      </ul>
      <p class="muted">Google アカウントそのものは削除されません。また、あとで同じ Google アカウントでログインすると、新しいアカウントとして最初から始まります。</p>
      <form method="post" action="/me/delete/">
        <label class="check"><input type="checkbox" name="confirm" value="yes" required>削除すると元に戻せないことを理解しました</label>
        <div class="row"><button class="btn delete">アカウントを削除する</button><a class="btn" href="/me/">やめる</a></div>
      </form>
    </div></div>`,
  );
}

/** POST /me/delete/: 本人のデータを消し、ログインの cookie も消す */
export async function deleteAccount(req: Request, env: Env, url: URL, auth: Auth, user: User): Promise<Response> {
  if (req.headers.get('Origin') !== url.origin) return redirect('/me/delete/');
  const form = await req.formData();
  if (form.get('confirm') !== 'yes') return deletePage(env, user, true);

  // 先にログアウト（今のセッションを消し、ログインの cookie と 5 分のキャッシュの cookie を消す Set-Cookie をもらう）
  const out = await auth.api.signOut({ headers: req.headers, asResponse: true });

  // 本人のデータをまとめて消す（D1 の batch は 1 つのトランザクション）。外部キーの ON DELETE CASCADE に頼らず、明示して消す
  await env.DB.batch([
    env.DB.prepare('DELETE FROM notes WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM enrollments WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM page_views WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM "session" WHERE "userId" = ?').bind(user.id),
    env.DB.prepare('DELETE FROM "account" WHERE "userId" = ?').bind(user.id),
    env.DB.prepare('DELETE FROM "user" WHERE "id" = ?').bind(user.id),
  ]);

  const res = page(
    'アカウントを削除しました',
    `<div class="narrow" style="max-width:640px">
    <h1>アカウントを削除しました</h1>
    <div class="card">
      <p style="margin:0">アカウントと学習の記録を削除し、ログアウトしました。ご利用ありがとうございました。</p>
      <p class="muted">ハンズオンはログインしなくても読めます。また使うときは、もう一度ログインしてください（新しいアカウントになります）。</p>
      <div class="row"><a class="btn primary" href="/">トップページへ</a></div>
    </div></div>
    <script>
    // ページを開いたときにちらつかないよう覚えている進み具合（hub/public/_hub/learn.js）を、この端末からも消す
    try{for(const k of Object.keys(localStorage))if(k.startsWith('handsondo-learn:'))localStorage.removeItem(k)}catch(e){}
    </script>`,
  );
  return clearOldDomainCookies(env, copyCookies(out, res));
}
