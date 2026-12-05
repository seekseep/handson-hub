// ログイン（Better Auth）の設定。学習者サイトの Worker（worker/）が使う。
// 管理アプリ（admin/）は Cloudflare Access で入る人を絞るので、このログインは使わない。
import { betterAuth } from 'better-auth';

export interface AuthEnv {
  DB: D1Database;
  /** 学習者サイトの URL（例: https://handsondo.dev、手元は http://localhost:8787） */
  HUB_SITE: string;
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** 管理者のメールアドレス（カンマ区切り） */
  ADMIN_EMAILS: string;
}

export type Auth = ReturnType<typeof createAuth>;
export interface User { id: string; name: string; email: string; emailVerified: boolean; image?: string | null }

/** ログインは Google だけ。だれでも登録できる（見られる範囲は公開範囲と権限で絞る）。 */
export function createAuth(env: AuthEnv) {
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.HUB_SITE,
    basePath: '/api/auth',
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
              prompt: 'select_account',
            },
          }
        : {},
    session: {
      expiresIn: 60 * 60 * 24 * 60, // 60 日
      // ページを開くたびに D1 を読まないよう、5 分は cookie の中のセッションを使う
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    telemetry: { enabled: false },
  });
}

export async function currentUser(auth: Auth, req: Request): Promise<User | null> {
  const s = await auth.api.getSession({ headers: req.headers });
  return (s?.user as User | undefined) ?? null;
}

export function isAdmin(env: Pick<AuthEnv, 'ADMIN_EMAILS'>, user: User | null): boolean {
  if (!user?.emailVerified) return false;
  const admins = (env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return admins.includes(user.email.toLowerCase());
}

/** Better Auth の Response の Set-Cookie を、こちらで作る Response に写す */
export function copyCookies(from: Response, to: Response): Response {
  for (const c of (from.headers as unknown as { getSetCookie(): string[] }).getSetCookie()) to.headers.append('Set-Cookie', c);
  return to;
}

/**
 * 前に「handsondo.dev とサブドメイン全体」向け（Domain=handsondo.dev）で付けていたログインの cookie を消す Set-Cookie。
 * いまは handsondo.dev だけ向けに付けているので、古いほうが同じ名前で残ると、ブラウザが両方送り、
 * Better Auth が先に来た古いほうを読んでログインしていない扱いになる。ログインの始めとログアウトで消す。
 * 手元（localhost）は Domain を付けていなかったので何もしない。
 */
export function clearOldDomainCookies(env: Pick<AuthEnv, 'HUB_SITE'>, to: Response): Response {
  const url = new URL(env.HUB_SITE);
  if (url.hostname === 'localhost' || !url.hostname.includes('.')) return to;
  const secure = url.protocol === 'https:';
  const prefix = secure ? '__Secure-' : '';
  for (const name of ['better-auth.session_token', 'better-auth.session_data', 'better-auth.dont_remember']) {
    to.headers.append(
      'Set-Cookie',
      `${prefix}${name}=; Domain=${url.hostname}; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`,
    );
  }
  return to;
}
