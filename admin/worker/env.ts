export interface Env {
  /** 画面（vite build の dist/）。API 以外はここから返す */
  ASSETS: Fetcher;
  /** 学習者サイトと同じ D1（handsondo） */
  DB: D1Database;
  /** 学習者サイトの URL（限定公開 URL を組み立てる・「サイトを開く」） */
  HUB_SITE: string;
  /** Cloudflare Access のチームのドメイン（例: seekseep.cloudflareaccess.com） */
  ACCESS_TEAM_DOMAIN: string;
  /** Access のアプリ（admin.handsondo.dev）の Application Audience (AUD) Tag */
  ACCESS_AUD: string;
  /** 手元（localhost）だけで使う、管理者として扱うメールアドレス。.env.development に置く */
  ACCESS_DEV_EMAIL?: string;
}
