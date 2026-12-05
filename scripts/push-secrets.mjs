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
// 1Password から鍵を読めないと、dotenvx は暗号化されたままの値（encrypted:...）を渡して先へ進んでしまう。
// そのまま Cloudflare に入れないよう、ここで止める
const sealed = [...NAMES, 'TURNSTILE_SECRET_KEY', 'RESEND_API_KEY'].filter((n) => process.env[n]?.startsWith('encrypted:'));
if (sealed.length) {
  console.error(`[secrets] 復号できていない: ${sealed.join(', ')}。1Password CLI にサインインしているか（op whoami）確かめてから、もう一度実行する。何も入れずに止めた`);
  process.exit(1);
}
const push = (names, args) => {
  const body = JSON.stringify(Object.fromEntries(names.map((n) => [n, process.env[n]])));
  execFileSync('pnpm', ['exec', 'wrangler', 'secret', 'bulk', ...args], { input: body, stdio: ['pipe', 'inherit', 'inherit'] });
};
push(NAMES, []);
console.log(`[secrets] 学習者サイト（handsondo）に ${NAMES.length} 個入れた: ${NAMES.join(', ')}`);

// お問い合わせフォーム用（任意）。.env.production に入っているものだけ入れる。入っていなければフォームは横山企画のサイトへ案内する
const CONTACT_NAMES = ['TURNSTILE_SECRET_KEY', 'RESEND_API_KEY'].filter((n) => process.env[n]);
if (CONTACT_NAMES.length) {
  push(CONTACT_NAMES, []);
  console.log(`[secrets] お問い合わせ用に ${CONTACT_NAMES.length} 個入れた: ${CONTACT_NAMES.join(', ')}`);
}
