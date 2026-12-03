// ログイン（Better Auth）の設定。学習者サイトの Worker（worker/）と管理アプリ（admin/）で共有する。
//   - ユーザー・セッションは同じ D1（handsondo）に入る
//   - ログインの入口は学習者サイト（HUB_SITE の /login/）だけ。管理アプリは cookie を読むだけ
//   - 本番は管理アプリが admin.handsondo.dev なので、cookie を handsondo.dev 全体（サブドメインも）に付ける
import { betterAuth } from 'better-auth';

export interface AuthEnv {
  DB: D1Database;
  /** 学習者サイトの URL（例: https://handsondo.dev、手元は http://localhost:8787） */
  HUB_SITE: string;
  /** 管理アプリの URL（例: https://admin.handsondo.dev、手元は http://localhost:5174） */
  ADMIN_SITE: string;
  BETTER_AUTH_SECRET: string;
  /** 管理アプリでは使わない（ログインの入口は学習者サイトだけ） */
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** 管理者のメールアドレス（カンマ区切り） */
  ADMIN_EMAILS: string;
}

export type Auth = ReturnType<typeof createAuth>;
export interface User { id: string; name: string; email: string; emailVerified: boolean; image?: string | null }

/**
 * 管理アプリが学習者サイトのサブドメインなら、そのドメイン（例: handsondo.dev）。
 * 手元（localhost のポート違い）は cookie がもともと共有されるので null。
 */
export function sharedCookieDomain(env: Pick<AuthEnv, 'HUB_SITE' | 'ADMIN_SITE'>): string | null {
  if (!env.ADMIN_SITE) return null;
  const hub = new URL(env.HUB_SITE).hostname;
  const admin = new URL(env.ADMIN_SITE).hostname;
  return admin !== hub && admin.endsWith(`.${hub}`) ? hub : null;
}

/** ログインは Google だけ。だれでも登録できる（見られる範囲は公開範囲と権限で絞る）。 */
export function createAuth(env: AuthEnv) {
  const domain = sharedCookieDomain(env);
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    // 管理アプリでも学習者サイトの URL にそろえる（cookie の名前・ログインの戻り先の判定が同じになる）
    baseURL: env.HUB_SITE,
    basePath: '/api/auth',
    // ログイン後に管理アプリへ戻れるように
    trustedOrigins: env.ADMIN_SITE ? [env.ADMIN_SITE] : [],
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
    advanced: domain ? { crossSubDomainCookies: { enabled: true, domain } } : {},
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
