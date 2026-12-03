#!/usr/bin/env node
/**
 * 本番のシークレットを Cloudflare に入れる。値は dotenvx で暗号化した .env.production から読む。
 *
 *   pnpm run secrets:push   # = dotenvx run -f .env.production -- node scripts/push-secrets.mjs
 *
 * 値は画面に出さず、wrangler secret bulk に標準入力で渡す。名前は wrangler.jsonc の secrets.required と同じ。
 */
import { execFileSync } from 'node:child_process';

const NAMES = ['BETTER_AUTH_SECRET', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'ADMIN_EMAILS'];

const missing = NAMES.filter((n) => !process.env[n]);
if (missing.length) {
  console.error(`[secrets] .env.production に無い: ${missing.join(', ')}（dotenvx set <名前> <値> -f .env.production で足す）`);
  process.exit(1);
}
const body = JSON.stringify(Object.fromEntries(NAMES.map((n) => [n, process.env[n]])));
execFileSync('pnpm', ['exec', 'wrangler', 'secret', 'bulk'], { input: body, stdio: ['pipe', 'inherit', 'inherit'] });
console.log(`[secrets] ${NAMES.length} 個を Cloudflare に入れた: ${NAMES.join(', ')}`);

// お問い合わせフォーム用（任意）。.env.production に入っているものだけ入れる。入っていなければフォームは横山企画のサイトへ案内する
const CONTACT_NAMES = ['TURNSTILE_SECRET_KEY', 'RESEND_API_KEY'].filter((n) => process.env[n]);
if (CONTACT_NAMES.length) {
  const contact = JSON.stringify(Object.fromEntries(CONTACT_NAMES.map((n) => [n, process.env[n]])));
  execFileSync('pnpm', ['exec', 'wrangler', 'secret', 'bulk'], { input: contact, stdio: ['pipe', 'inherit', 'inherit'] });
  console.log(`[secrets] お問い合わせ用に ${CONTACT_NAMES.length} 個入れた: ${CONTACT_NAMES.join(', ')}`);
}
