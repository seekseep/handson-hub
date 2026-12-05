export interface Env {
  /** dist/（静的なページ）。wrangler.jsonc の assets.binding */
  ASSETS: Fetcher;
  /** ログイン・権限・限定公開 URL（あとで進捗・メモも）を入れる D1 */
  DB: D1Database;
  /** 公開 URL（例: https://example.com）。ローカルでは .dev.vars で http://localhost:8787 */
  HUB_SITE: string;
  /** 管理アプリの URL（管理画面へのリンク）。手元は .env.development で http://localhost:5174 */
  ADMIN_SITE: string;
  /** 以下はシークレット（wrangler secret put） */
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  /** 管理者のメールアドレス（カンマ区切り）。下書きのハンズオンを見られる人（管理アプリは Cloudflare Access で別に絞る） */
  ADMIN_EMAILS: string;
  /** お問い合わせ（/api/contact）。入っていなければフォームは受け付けない（任意のシークレット） */
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
}
