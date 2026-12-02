import { betterAuth } from 'better-auth';
import type { Env } from './env';

export type Auth = ReturnType<typeof createAuth>;
export interface User { id: string; name: string; email: string; emailVerified: boolean; image?: string | null }

/** ログインは Google だけ。だれでも登録できる（見られる範囲は公開範囲と権限で絞る）。 */
export function createAuth(env: Env) {
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.HUB_SITE,
    basePath: '/api/auth',
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        prompt: 'select_account',
      },
    },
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

export function isAdmin(env: Env, user: User | null): boolean {
  if (!user?.emailVerified) return false;
  const admins = (env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return admins.includes(user.email.toLowerCase());
}

/** Better Auth の Response の Set-Cookie を、こちらで作る Response に写す */
export function copyCookies(from: Response, to: Response): Response {
  for (const c of (from.headers as unknown as { getSetCookie(): string[] }).getSetCookie()) to.headers.append('Set-Cookie', c);
  return to;
}
